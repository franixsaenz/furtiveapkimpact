/*  ==========================
     INFORMACIÓN DEL SISTEMA
     ==========================
     Proyecto     : Get Tasa FAI - Franix Saenz
     Versión      : v2.0.0
     Fecha        : 22-06-2026
     Hora         : 18:41
     Desarrollador: Ariel Santiago Moretti
     Estado       : Activo
     API          : Tasas AR - Mercado Pago TNA
     ========================== */

// ==========================
// Fuentes de tasas de inversión en Argentina
// ==========================
/*
 * [APIS ACTIVAS]
 * https://space.tasas.ar/api/bancos-digitales?include_uri=1        ← pesos
 * https://space.tasas.ar/api/bancos-digitales/dolares?include_uri=1 ← dólares
 * https://api.argentinadatos.com/v1/finanzas/fci/otros/ultimo       ← FCI
 *
 * [SITIOS DE REFERENCIA]
 * https://tasas.ar/
 * https://comparatasas.ar/
 * https://rendimientohoy.vercel.app/
 * https://argentinadatos.com/
 *
 * [OTROS]
 * https://calcularsueldo.com.ar/inversiones/simulador-mercado-pago
 * https://www.iprofesional.com/finanzas/453614-ranking-de-billeteras-virtuales-...
 */

// ==========================
// Nota sobre cache en Vercel
// ==========================
/*
 * Las funciones serverless de Vercel no tienen sistema de archivos persistente
 * (file_put_contents / file_get_contents no aplican).
 * El cache se implementa con headers HTTP Cache-Control para que Vercel
 * y el navegador cacheen la respuesta según el modo elegido.
 *
 * MODO:
 * 0 = consultar siempre (sin cache)
 * 1 = cachear durante el día hasta la hora definida (Cache-Control: max-age)
 * 2 = no consultar nunca → devuelve tasa hardcodeada en TASA_FALLBACK
 */

// ==========================
// Configuración de modo de consulta
// ==========================
const MODO_CONSULTA      = 0;
const HORA_ACTUALIZACION = 13;
const TASA_FALLBACK      = "0,0"; // usado en modo 2 o si la API falla sin cache

// ==========================
// Configuración de formato de tasa
// ==========================
/*
FORMATO:
0 = dos decimales  → 18,20
1 = un decimal     → 18,2
*/
const FORMATO_TASA = 1;

// ==========================
// User agents rotativos
// ==========================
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

// ==========================
// Función: formatear tasa según config
// ==========================
function formatearTasa(tasa, formato) {
  // Soporta tanto "18.20" como "18,20"
  const valor = parseFloat(String(tasa).replace(",", "."));
  if (isNaN(valor)) return TASA_FALLBACK;

  if (formato === 1) {
    return valor.toFixed(1).replace(".", ","); // → 18,2
  }

  return valor.toFixed(2).replace(".", ",");   // → 18,20
}

// ==========================
// Función: calcular segundos restantes hasta próxima actualización
// (para Cache-Control en modo 1)
// ==========================
function segundosHastaActualizacion(horaActualizacion) {
  const ahora   = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
  const objetivo = new Date(ahora);
  objetivo.setHours(horaActualizacion, 0, 0, 0);

  if (ahora >= objetivo) {
    // Ya pasó la hora → próximo día
    objetivo.setDate(objetivo.getDate() + 1);
  }

  return Math.floor((objetivo - ahora) / 1000);
}

// ==========================
// Función: extraer TNA de Mercado Pago desde tasas.ar
// https://space.tasas.ar/api/bancos-digitales?include_uri=1
// ==========================
async function obtenerTasaTasasAr() {
  const ua = userAgents[Math.floor(Math.random() * userAgents.length)];

  try {
    const controller = new AbortController();
    const timeout    = setTimeout(() => controller.abort(), 10000);

    const resp = await fetch("https://space.tasas.ar/api/bancos-digitales?include_uri=1", {
      headers: { "User-Agent": ua },
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!resp.ok) return null;

    const data = await resp.json();

    if (!data?.data || !Array.isArray(data.data)) return null;

    for (const app of data.data) {
      if (app.name?.toLowerCase() === "mercado pago" && app.tna != null) {
        return app.tna; // → crudo, formatearTasa() lo procesa
      }
    }

    return null;
  } catch (e) {
    return null;
  }
}

// ==========================
// Handler principal
// ==========================
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const ahoraAR   = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
  const horaActual = ahoraAR.getHours();

  // ==========================
  // MODO 2: solo fallback, nunca consultar
  // ==========================
  if (MODO_CONSULTA === 2) {
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).json({ tasa: TASA_FALLBACK });
  }

  // ==========================
  // MODO 1: cachear hasta la hora definida
  // ==========================
  if (MODO_CONSULTA === 1) {
    const segundos = segundosHastaActualizacion(HORA_ACTUALIZACION);
    res.setHeader("Cache-Control", `public, max-age=${segundos}, s-maxage=${segundos}`);
  }

  // ==========================
  // MODO 0: sin cache
  // ==========================
  if (MODO_CONSULTA === 0) {
    res.setHeader("Cache-Control", "no-store");
  }

  // ==========================
  // MODO 0 / MODO 1: consultar API
  // ==========================
  const tasaCruda = await obtenerTasaTasasAr();

  if (tasaCruda != null) {
    const tasa = formatearTasa(tasaCruda, FORMATO_TASA);
    return res.status(200).json({ tasa });
  }

  // API falló → fallback
  return res.status(200).json({ tasa: TASA_FALLBACK });
}
