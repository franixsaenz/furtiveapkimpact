<?php
header('Content-Type: application/json; charset=utf-8');

/*  ==========================
     INFORMACIÓN DEL SISTEMA
     ==========================
     Proyecto     : DNI Impact FAI - Franix Saenz
     Versión      : v2.0.0
     Fecha        : 22-06-2026
     Hora         : 18:41
     Desarrollador: Ariel Santiago Moretti
     Estado       : Activo
     API          : DNI Impact MPT
     Proxy        : Codetabs (https://codetabs.com/proxy)
     ========================== */

if (!isset($_GET['dni']) || !preg_match('/^\d{7,8}$/', $_GET['dni'])) {
    echo json_encode(['error' => 'DNI inválido'], JSON_UNESCAPED_UNICODE);
    exit;
}

$dni = $_GET['dni'];

/* ==========================
   User agents rotativos
   ========================== */
$userAgents = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36 Edg/122.0.0.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:122.0) Gecko/20100101 Firefox/122.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 13_6_1) AppleWebKit/605.1.15 Version/17.2 Safari/605.1.15",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 13_6_1) AppleWebKit/537.36 Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 Version/17.2 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Android 13; Mobile; rv:123.0) Gecko/123.0 Firefox/123.0",
    "Mozilla/5.0 (Linux; Android 12; SM-T970) AppleWebKit/537.36 Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36 EdgA/120.0.0.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0"
];

/* ==========================
   Función genérica de request
   ========================== */
function httpGetRandomUA($url, $userAgents) {
    $ua = $userAgents[array_rand($userAgents)];
    usleep(rand(800000, 1800000)); // 0.8s a 1.8s

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_USERAGENT => $ua,
        CURLOPT_HTTPHEADER => [
            "Accept-Language: es-ES,es;q=0.9",
            "Accept: text/html,application/json;q=0.9,*/*;q=0.8"
        ],
        CURLOPT_TIMEOUT => 12,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);

    $body = curl_exec($ch);
    $err  = curl_error($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($err || $code >= 400 || !$body) {
        return null;
    }

    return $body;
}

/* ==========================
   1) Primer intento: credicuotas
   ========================== */
function buscarEnCredicuotas($dni, $userAgents) {
    $apiUrl = "https://clientes.credicuotas.com.ar/v1/onboarding/resolvecustomers/" . urlencode($dni);
    $body   = httpGetRandomUA($apiUrl, $userAgents);

    if (!$body) {
        return null;
    }

    $data = json_decode($body, true);
    if (!is_array($data) || empty($data) || !isset($data[0]) || !is_array($data[0])) {
        return null;
    }

    $cli = $data[0];

    return [
        'origen' => 'credicuotas',
        'dni'    => $dni,
        'tipo'   => 'persona',
        'nombre' => isset($cli['nombrecompleto']) ? $cli['nombrecompleto'] : null,
        'cuit'   => isset($cli['cuit']) ? $cli['cuit'] : null,
        'cuil'   => isset($cli['cuit']) ? $cli['cuit'] : null,
    ];
}

/* ==========================
   2) Fallback: cuitonline
   ========================== */
function buscarEnCuitOnline($dni, $userAgents) {
    $url  = "https://www.cuitonline.com/search.php?q=" . urlencode($dni);
    $html = httpGetRandomUA($url, $userAgents);

    if (!$html) {
        return null;
    }

    libxml_use_internal_errors(true);
    $dom = new DOMDocument();
    $dom->loadHTML($html);
    $xpath = new DOMXPath($dom);
    libxml_clear_errors();

    $denominacion = trim($xpath->evaluate("string(//div[contains(@class,'denominacion')]//h2)"));

    $numero = null;
    if (preg_match('/\b\d{2}-\d{8}-\d\b/', $html, $m)) {
        $numero = $m[0];
    }

    if (!$numero && !$denominacion) {
        return null;
    }

    $tipo = null;
    if ($numero) {
        $pref = substr($numero, 0, 2);
        if (in_array($pref, ['20', '23', '27'])) {
            $tipo = 'persona';
        } elseif (in_array($pref, ['30', '33', '34'])) {
            $tipo = 'empresa';
        } else {
            $tipo = 'desconocido';
        }
    }

    $resp = [
        'origen' => 'cuitonline',
        'dni'    => $dni,
        'tipo'   => $tipo,
        'nombre' => null,
        'cuit'   => null,
        'cuil'   => null,
    ];

    if ($tipo === 'persona') {
        $resp['nombre'] = $denominacion ?: null;
        $resp['cuil']   = $numero;
    } else {
        $resp['nombre'] = $denominacion ?: null;
        $resp['cuit']   = $numero;
    }

    return $resp;
}

/* ==========================
   Lógica de integración
   ========================== */

$resultado = null;

// Intentar credicuotas hasta 2 veces
for ($i = 0; $i < 2 && !$resultado; $i++) {
    $resultado = buscarEnCredicuotas($dni, $userAgents);
}

// Si no hay resultado, intentar cuitonline hasta 2 veces
if (!$resultado) {
    for ($i = 0; $i < 2 && !$resultado; $i++) {
        $resultado = buscarEnCuitOnline($dni, $userAgents);
    }
}

if (!$resultado) {
    echo json_encode(['error' => 'Sin datos para ese DNI'], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode($resultado, JSON_UNESCAPED_UNICODE);
