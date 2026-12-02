/*  ==========================
     INFORMACIÓN DEL SISTEMA
     ==========================
     Proyecto     : DNI Impact FAI - Franix Saenz
     Versión      : v5.0.0
     Fecha        : 06-01-2026
     Hora         : 18:41
     Desarrollador: Ariel Santiago Moretti
     Estado       : Activo
     API          : DNI Impact FAI
     Proxy        : Codetabs (https://codetabs.com/proxy)
     ========================== */

/*  ==========================
      FORMACION DE URL PARA BUSQUEDA
     ==========================
     https://tu-proyecto.vercel.app/api/get-tasa/get-tasa.js?dni=12345678
     https://tu-proyecto.vercel.app/api/get-tasa/get-tasa?dni=12345678
     ========================== */

export default async function handler(req, res) {
  /* ==========================
     INTERRUPTORES
     1 = activo
     0 = apagado
     ========================== */
  const USAR_CREDICUOTAS = 1;
  const USAR_CUITONLINE  = 0;
  const USAR_PROXY       = 0;
  const USAR_CODETABS    = 0; // 1 = usar proxy codetabs.com, 0 = desactivado

  /* ==========================
     CONFIG PROXY
     (no soportado en funciones serverless de Vercel de la misma forma
     que CURLOPT_PROXY; se deja documentado por compatibilidad, USAR_PROXY=0)
     ========================== */
  const PROXY_URL = ''; // ejemplo http://ip:puerto (si no usa proxy, dejar vacío)
  const PROXY_USERPWD = ''; // ejemplo: usuario:clave (si no usa auth, dejar vacío)

  /* ==========================
     User agents rotativos
     ========================== */
  const userAgents = [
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

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  /* ==========================
     Función genérica de request
     ========================== */
  async function httpGetRandomUA(url, usarCodetabs = 0) {
    const ua = userAgents[Math.floor(Math.random() * userAgents.length)];
    await sleep(800 + Math.random() * 1000);

    let finalUrl = url;
    if (usarCodetabs === 1) {
      finalUrl = 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url);
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);

      const resp = await fetch(finalUrl, {
        headers: {
          'User-Agent': ua,
          'Accept-Language': 'es-ES,es;q=0.9',
          'Accept': 'text/html,application/json;q=0.9,*/*;q=0.8'
        },
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!resp.ok) return null;
      return await resp.text();
    } catch (e) {
      return null;
    }
  }

  /* ==========================
     1) Primer intento: API credicuotas
     ========================== */
  async function buscarEnCredicuotas(dni) {
    const apiUrl = "https://clientes.credicuotas.com.ar/v1/onboarding/resolvecustomers/" + encodeURIComponent(dni);
    const body = await httpGetRandomUA(apiUrl, USAR_CODETABS);

    if (!body) return null;

    let data;
    try {
      data = JSON.parse(body);
    } catch (e) {
      return null;
    }

    if (!Array.isArray(data) || data.length === 0) return null;

    const cli = data[0];

    return {
      origen: 'credicuotas',
      dni: dni,
      tipo: 'persona',
      nombre: cli.nombrecompleto ?? null,
      cuit: cli.cuit ?? null,
      cuil: cli.cuit ?? null,
    };
  }

  /* ==========================
     2) Fallback: cuitonline
     ========================== */
  async function buscarEnCuitOnline(dni) {
    const url = "https://www.cuitonline.com/search.php?q=" + encodeURIComponent(dni);
    const html = await httpGetRandomUA(url, USAR_CODETABS);

    if (!html) return null;

    let denominacion = null;
    const denomMatch = html.match(/<div[^>]*class="[^"]*denominacion[^"]*"[^>]*>[\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>/i);
    if (denomMatch) {
      denominacion = denomMatch[1].replace(/<[^>]+>/g, '').trim();
    }

    let numero = null;
    const numMatch = html.match(/\b\d{2}-\d{8}-\d\b/);
    if (numMatch) numero = numMatch[0];

    if (!numero && !denominacion) return null;

    let tipo = null;
    if (numero) {
      const pref = numero.substring(0, 2);
      if (['20', '23', '24', '27'].includes(pref)) tipo = 'persona';
      else if (['30', '33', '34'].includes(pref)) tipo = 'empresa';
      else tipo = 'desconocido';
    }

    const resp = {
      origen: 'cuitonline',
      dni: dni,
      tipo: tipo,
      nombre: null,
      cuit: null,
      cuil: null,
    };

    if (tipo === 'persona') {
      resp.nombre = denominacion || null;
      resp.cuil = numero;
    } else {
      resp.nombre = denominacion || null;
      resp.cuit = numero;
    }

    return resp;
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const dni = req.query.dni;

  if (!dni || !/^\d{7,8}$/.test(dni)) {
    return res.status(200).json({ error: 'DNI inválido' });
  }

  /* ==========================
     Lógica principal
     ========================== */
  let resultado = null;

  /* Intentar credicuotas hasta 2 veces */
  if (USAR_CREDICUOTAS === 1) {
    for (let i = 0; i < 2 && !resultado; i++) {
      resultado = await buscarEnCredicuotas(dni);
    }
  }

  /* Si no hay resultado, intentar cuitonline hasta 2 veces */
  if (!resultado && USAR_CUITONLINE === 1) {
    for (let i = 0; i < 2 && !resultado; i++) {
      resultado = await buscarEnCuitOnline(dni);
    }
  }

  if (!resultado) {
    return res.status(200).json({
      error: 'Sin datos para ese DNI',
      flags: {
        credicuotas: USAR_CREDICUOTAS,
        cuitonline: USAR_CUITONLINE,
        proxy: USAR_PROXY,
        codetabs: USAR_CODETABS
      }
    });
  }

  return res.status(200).json(resultado);
}
