// ==============================
// BOTONES DE RETROCESO
// ==============================


// Manejador del botón de retroceso superior
var backButton = document.getElementById("img1");
if (backButton) {
    backButton.addEventListener("click", function () {
        window.history.back();
    });
}


// Evento personalizado para volver atrás
window.addEventListener("goBack", function () {
    window.history.back();
});


// Manejador del botón de retroceso inferior
var backButton2 = document.getElementById("img2");
if (backButton2) {
    backButton2.addEventListener("click", function () {
        window.history.back();
    });
}


// ==============================
// VARIABLES GLOBALES
// ==============================


// Variable global para almacenar todas las transacciones
let todasLasTransacciones = [];


// Variable global para email
let email = "";


// ==============================
// FUNCIONES UTILITARIAS
// ==============================


// Función para normalizar montos escritos con formato argentino
function normalizarMonto(numero) {
    // Si no hay valor, devolvemos 0
    if (numero === null || numero === undefined || numero === "") {
        return 0;
    }

    // Convertimos a texto y quitamos espacios
    let valor = numero.toString().trim();

    // Si viene en formato argentino completo, quitamos miles y convertimos coma decimal a punto
    if (valor.includes(".") && valor.includes(",")) {
        valor = valor.replace(/\./g, "").replace(",", ".");
    }
    // Si viene solo con puntos de miles, quitamos todos los puntos
    else if (valor.includes(".") && !valor.includes(",")) {
        valor = valor.replace(/\./g, "");
    }
    // Si viene con coma decimal, la convertimos a punto
    else if (!valor.includes(".") && valor.includes(",")) {
        valor = valor.replace(",", ".");
    }

    // Limpiamos cualquier caracter no numérico sobrante
    valor = valor.replace(/[^\d.-]/g, "");

    // Convertimos a número
    return parseFloat(valor) || 0;
}


// Función para formatear números al estilo argentino
function formatearNumeroArgentino(numero) {
    // Si no hay número, devolvemos cero formateado
    if (!numero) return "0,00";

    // Si ya viene tipo "239.698" lo preservamos como miles argentinos
    if (typeof numero === "string" && numero.includes(".") && !numero.includes(",")) {
        const partes = numero.split(".");
        if (partes.length === 2 && partes[1].length === 3) {
            return numero + ",00";
        }
    }

    // Limpiamos el valor para convertirlo a número
    const num = normalizarMonto(numero);

    // Si no es número válido, devolvemos 0,00
    if (isNaN(num)) return "0,00";

    // Separamos entero y decimales
    const partes = Math.abs(num).toFixed(2).split(".");
    const entero = partes[0];
    const decimales = partes[1];

    // Insertamos puntos de miles
    const enteroFormateado = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    // Devolvemos con signo si corresponde
    return (num < 0 ? "-" : "") + enteroFormateado + "," + decimales;
}


// Función para obtener iniciales del nombre
function obtenerIniciales(nombre) {
    // Validamos nombre
    if (!nombre) return "";

    // Separamos palabras
    const palabras = nombre.split(" ");
    let iniciales = "";

    // Tomamos primera inicial
    if (palabras.length > 0 && palabras[0]) {
        iniciales += palabras[0][0].toUpperCase();
    }

    // Tomamos última inicial
    if (palabras.length > 1 && palabras[palabras.length - 1]) {
        iniciales += palabras[palabras.length - 1][0].toUpperCase();
    }

    // Dejamos máximo 2 caracteres
    let inicial = iniciales.slice(0, 2);

    // Ajuste raro por si termina en punto
    if (inicial.endsWith(".")) {
        inicial = " " + inicial.slice(0, -1) + ". ";
    }

    return inicial;
}


// Función para convertir fecha string a objeto Date comparable
function obtenerFechaComparable(fechaString) {
    // Si no hay fecha, devolvemos fecha actual
    if (!fechaString) return new Date();

    // Extraemos la parte de fecha antes del " - "
    const soloFecha = fechaString.split(" - ")[0];

    // Mapeo de meses
    const meses = {
        enero: 0,
        febrero: 1,
        marzo: 2,
        abril: 3,
        mayo: 4,
        junio: 5,
        julio: 6,
        agosto: 7,
        septiembre: 8,
        octubre: 9,
        noviembre: 10,
        diciembre: 11
    };

    // Esperamos un formato como "21 de mayo"
    const partes = soloFecha.split(" de ");
    if (partes.length === 2) {
        const dia = parseInt(partes[0], 10);
        const mes = meses[partes[1].toLowerCase()];
        const anio = new Date().getFullYear();

        if (!isNaN(dia) && mes !== undefined) {
            return new Date(anio, mes, dia);
        }
    }

    // Fallback
    return new Date();
}


// Función para convertir fecha string con hora a objeto Date completo comparable
function obtenerFechaHoraComparable(fechaString) {
    // Si no hay fecha, devolvemos ahora
    if (!fechaString) return new Date();

    // Separamos fecha y hora
    const partes = fechaString.split(" - ");
    const soloFecha = (partes[0] || "").trim();
    const soloHora = (partes[1] || "00:00").trim().toLowerCase();

    // Mapeo de meses
    const meses = {
        enero: 0,
        febrero: 1,
        marzo: 2,
        abril: 3,
        mayo: 4,
        junio: 5,
        julio: 6,
        agosto: 7,
        septiembre: 8,
        octubre: 9,
        noviembre: 10,
        diciembre: 11
    };

    // Parseo de fecha tipo "14 de abril"
    const partesFecha = soloFecha.split(" de ");
    let dia = new Date().getDate();
    let mes = new Date().getMonth();
    let anio = new Date().getFullYear();

    if (partesFecha.length === 2) {
        const diaParseado = parseInt(partesFecha[0], 10);
        const mesParseado = meses[partesFecha[1].toLowerCase()];

        if (!isNaN(diaParseado) && mesParseado !== undefined) {
            dia = diaParseado;
            mes = mesParseado;
        }
    }

    // Parseo de hora
    let horas = 0;
    let minutos = 0;

    const horaLimpia = soloHora
        .replace(/hs/gi, "")
        .replace(/\./g, "")
        .replace(/\s+/g, " ")
        .trim();

    const match = horaLimpia.match(/^(\d{1,2}):(\d{2})(?:\s*(a m|p m|am|pm))?$/i);

    if (match) {
        horas = parseInt(match[1], 10);
        minutos = parseInt(match[2], 10);
        const periodo = (match[3] || "").toLowerCase();

        if ((periodo === "p m" || periodo === "pm") && horas < 12) {
            horas += 12;
        }
        if ((periodo === "a m" || periodo === "am") && horas === 12) {
            horas = 0;
        }
    }

    return new Date(anio, mes, dia, horas, minutos, 0, 0);
}


// Función para mostrar fecha amigable en grupos
function formatearFechaGrupo(fecha) {
    const hoy = new Date();
    const ayer = new Date();
    ayer.setDate(hoy.getDate() - 1);

    if (fecha.toDateString() === hoy.toDateString()) {
        return "Hoy";
    } else if (fecha.toDateString() === ayer.toDateString()) {
        return "Ayer";
    } else {
        const dia = fecha.getDate();
        const meses = [
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        ];
        const mes = meses[fecha.getMonth()];
        return `${dia} de ${mes}`;
    }
}


// Función para calcular el saldo histórico por fecha
function calcularSaldoParaFecha(fechaObjetivo, saldoActual, todasTransacciones) {
    // Ordenamos por fecha descendente
    const transaccionesOrdenadas = [...todasTransacciones].sort((a, b) => {
        const fechaA = obtenerFechaHoraComparable(a.fecha);
        const fechaB = obtenerFechaHoraComparable(b.fecha);
        return fechaB - fechaA;
    });

    // Obtenemos fecha más reciente
    const fechaMasReciente = transaccionesOrdenadas.length > 0
        ? obtenerFechaHoraComparable(transaccionesOrdenadas[0].fecha)
        : null;

    // Si es la fecha más reciente, devolvemos saldo actual
    if (fechaMasReciente && fechaObjetivo.toDateString() === fechaMasReciente.toDateString()) {
        return saldoActual;
    }

    // Calculamos saldo para esa fecha
    let saldoCalculado = saldoActual;

    for (const transaccion of transaccionesOrdenadas) {
        const fechaTransaccion = obtenerFechaHoraComparable(transaccion.fecha);

        if (fechaTransaccion > fechaObjetivo) {
            saldoCalculado += parseFloat(transaccion.monto || 0);
        }
    }

    return saldoCalculado;
}


// ==============================
// UI: SALDO Y BUSCADOR
// ==============================


// Función para mostrar el saldo disponible
function mostrarSaldoDisponible() {
    // Leemos parámetros de URL
    const urlParams = new URLSearchParams(window.location.search);
    const saldo = urlParams.get("RemiSaldo");

    // Si no hay saldo, no mostramos nada
    if (!saldo) return;

    console.log("Saldo recibido por parámetro:", saldo);

    // Formateamos el saldo
    let saldoFormateado;
    if (saldo.includes(".") && !saldo.includes(",")) {
        saldoFormateado = saldo + ",00";
    } else {
        saldoFormateado = formatearNumeroArgentino(saldo);
    }

    console.log("Saldo formateado:", saldoFormateado);

    // Creamos el bloque visual
    const saldoElement = document.createElement("div");
    saldoElement.id = "saldo-disponible";
    saldoElement.setAttribute(
        "style",
        "padding: 15px; display: flex; justify-content: space-between; align-items: center; background-color: #f8f9fa; margin-bottom: 10px; border-radius: 8px; text-align: right;"
    );
    saldoElement.innerHTML = `
        <span style="color: gray; font-size: 14px;">Disponible</span>
        <span style="font-weight: bold; font-size: 16px;">$ ${saldoFormateado}</span>
    `;

    // Insertamos antes del contenedor de transferencias
    const contenedorTransferencias = document.getElementById("transferencias");
    if (contenedorTransferencias && contenedorTransferencias.parentNode) {
        contenedorTransferencias.parentNode.insertBefore(saldoElement, contenedorTransferencias);
    }
}


// Función para crear el buscador
function crearBuscador() {
    // Plantilla HTML del buscador
    const buscadorHTML = `
        <div style="margin-top: 22%; padding: 15px; background-color: #f8f9fa; margin-bottom: 10px;">
            <div style="position: relative;">
                <input 
                    type="text" 
                    id="buscador-transferencias" 
                    placeholder="Buscar"
                    style="width: 58%; padding: 12px 40px 12px 40px; border: 1px solid #ddd; border-radius: 25px; font-size: 16px; background-color: white;"
                >
                <i class="fas fa-search" style="position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: #999;"></i>
                <i class="fas fa-sliders-h" style="position: absolute; right: 45px; top: 50%; transform: translateY(-50%); color: #999;"></i>
                <i class="fas fa-ellipsis-v" style="position: absolute; right: 15px; top: 50%; transform: translateY(-50%); color: #999;"></i>
            </div>
        </div>
    `;

    // Insertamos antes de transferencias
    const contenedorTransferencias = document.getElementById("transferencias");
    if (!contenedorTransferencias) return;

    contenedorTransferencias.insertAdjacentHTML("beforebegin", buscadorHTML);

    // Activamos el filtrado en tiempo real
    const inputBuscador = document.getElementById("buscador-transferencias");
    if (inputBuscador) {
        inputBuscador.addEventListener("input", function () {
            const termino = this.value.toLowerCase().trim();
            filtrarTransacciones(termino);
        });
    }
}


// Función para filtrar transacciones
function filtrarTransacciones(termino) {
    // Si no hay término, mostramos todo
    if (termino === "") {
        mostrarTransaccionesAgrupadas(todasLasTransacciones);
        return;
    }

    // Filtramos por nombre, monto o fecha
    const transaccionesFiltradas = todasLasTransacciones.filter(transaccion => {
        return (
            (transaccion.nombre || "").toLowerCase().includes(termino) ||
            (transaccion.monto || "").toString().includes(termino) ||
            ((transaccion.fecha || "").toLowerCase().includes(termino))
        );
    });

    // Renderizamos filtradas
    mostrarTransaccionesAgrupadas(transaccionesFiltradas);
}


// ==============================
// UI: RENDER DE TRANSACCIONES
// ==============================


// Función para mostrar transacciones agrupadas por fecha
function mostrarTransaccionesAgrupadas(transacciones) {
    const contenedorTransferencias = document.getElementById("transferencias");
    if (!contenedorTransferencias) return;

    // Limpiamos contenido previo
    contenedorTransferencias.innerHTML = "";

    // Si no hay resultados, mostramos mensaje
    if (transacciones.length === 0) {
        contenedorTransferencias.innerHTML =
            '<div style="text-align: center; padding: 20px; color: gray;">No hay transacciones que coincidan con la búsqueda</div>';
        return;
    }

    // Leemos saldo de URL
    const urlParams = new URLSearchParams(window.location.search);
    const saldoParam = urlParams.get("RemiSaldo");

    // Convertimos el saldo a número
    let saldoInicial;
    if (saldoParam && saldoParam.includes(".") && !saldoParam.includes(",")) {
        saldoInicial = parseFloat(saldoParam.replace(".", ""));
    } else {
        saldoInicial = parseFloat((saldoParam || "0").replace(/[^\d.-]/g, "")) || 0;
    }

    // Agrupamos por fecha
    const transaccionesAgrupadas = {};

    transacciones.forEach(transaccion => {
        const fechaObj = obtenerFechaComparable(transaccion.fecha);
        const fechaKey = fechaObj.toDateString();

        if (!transaccionesAgrupadas[fechaKey]) {
            transaccionesAgrupadas[fechaKey] = {
                fecha: fechaObj,
                transacciones: []
            };
        }

        transaccionesAgrupadas[fechaKey].transacciones.push(transaccion);
    });

    // Ordenamos grupos por fecha descendente
    const gruposOrdenados = Object.values(transaccionesAgrupadas).sort((a, b) => b.fecha - a.fecha);

    // Dibujamos cada grupo
    gruposOrdenados.forEach(grupo => {
        const saldoEnFecha = calcularSaldoParaFecha(grupo.fecha, saldoInicial, todasLasTransacciones);
        const saldoFormateado = formatearNumeroArgentino(saldoEnFecha);

        // Header visual por fecha
        const headerFecha = document.createElement("div");
        headerFecha.setAttribute(
            "style",
            "display: flex; justify-content: space-between; align-items: center; padding: 15px; background-color: #f8f9fa; font-weight: bold; color: #666; font-size: 14px; margin-bottom: 5px;"
        );
        headerFecha.innerHTML = `
            <span style="font-size: 14px;">${formatearFechaGrupo(grupo.fecha)}</span>
            <span style="color: gray; font-size: 14px;">Saldo del día $ ${saldoFormateado}</span>
        `;
        contenedorTransferencias.appendChild(headerFecha);

        // Ordenamos por hora dentro del mismo grupo
        grupo.transacciones.sort((a, b) => {
            const fechaA = obtenerFechaHoraComparable(a.fecha);
            const fechaB = obtenerFechaHoraComparable(b.fecha);
            return fechaB - fechaA;
        });

        // Dibujamos entradas del grupo
        grupo.transacciones.forEach(transaccion => {
            agregarEntradaTransferencia(transaccion);
        });
    });
}


// Función para agregar una entrada visual individual
function agregarEntradaTransferencia(datos) {
    // Si no tiene nombre, no renderizamos
    if (!datos.nombre) return;

    // Creamos contenedor principal
    const nuevaEntrada = document.createElement("div");
    nuevaEntrada.setAttribute(
        "style",
        "display: flex; justify-content: space-between; align-items: center; margin-bottom: 8%; background-color: white; padding: 10px 15px; border-bottom: 1px solid #f0f0f0;"
    );

    // Iniciales o imagen
    const inicial = obtenerIniciales(datos.nombre);

    // Fecha corta visual
    let fechaCorta = datos.fecha ? (datos.fecha.split(" - ")[1] || datos.fecha.split(" - ")[0]) : "";
    if (!fechaCorta.includes(":")) {
        fechaCorta = datos.fecha ? datos.fecha.split(" - ")[0] : "";
    }

    // Formateamos monto
    const montoFormateado = formatearNumeroArgentino(datos.monto);

    // Tipo visual base
    const tipoTexto = datos.tipoVisual || "Transferencia enviada";
    const subtitulo = datos.subtituloVisual || `a ${datos.nombre}`;
    const signoMonto = datos.signoVisual || "-";
    const colorMonto = datos.colorMontoVisual || "#424040";

    // HTML visual
    const contenidoNuevo = `
        <div id="izq" style="display: flex; align-items: center;">
            ${datos.imagen && datos.imagen !== "no"
                ? `<img src="${datos.imagen}" alt="" width="44" height="44" style="border-radius: 50%; margin-right: 10px;">`
                : `<span id="ico" style="display: flex; align-items: center; justify-content: center; border-radius: 50%; background-color: #e0e0e0; margin-right: 10px; font-weight: bold; color: #666; width: 44px; height: 44px;"><b>${inicial}</b></span>`
            }
            <div id="izqText">
                <span style="display: block; font-weight: 500;">${tipoTexto}</span>
                <span style="font-size:13px; color:gray">${subtitulo}</span>
            </div>
        </div>
        <div id="der" style="text-align: right;">
            <div id="derText">
                <span style="color: ${colorMonto}; font-weight: 500;">${signoMonto}$${montoFormateado}</span>
                <span style="font-size:13px; color:gray; display: block;">${fechaCorta}</span>
            </div>
        </div>
    `;

    // Insertamos contenido
    nuevaEntrada.innerHTML = contenidoNuevo;

    // Lo agregamos al DOM
    const contenedorEntradas = document.getElementById("transferencias");
    if (contenedorEntradas) {
        contenedorEntradas.appendChild(nuevaEntrada);
    }

    // Click al comprobante
    nuevaEntrada.addEventListener("click", function () {
        const comprobanteURL = new URLSearchParams({
            RemiNombre: datos.remitenteNombre || "",
            RemiCuit: datos.remitenteCuit || "",
            RemiCbu: datos.remitenteCbu || "",
            DestiCbuDest: datos.destiCbuDest || "",
            DestiNombre1: datos.nombre || "",
            DestiNombre2: datos.destiNombre2 || "",
            DestiAlias: "",
            DestiCuit: datos.destiCuit || "",
            DestiCuenta: datos.destiCuenta || "",
            DestiTipo: datos.destiTipo || "",
            monto: datos.monto || "",
            hora: datos.fecha || "",
            codT: datos.codT || "",
            DestiImagen: datos.imagen || ""
        }).toString();

        window.open("comprob/comprob.html?" + comprobanteURL + "&email=" + email, "_self");
    });
}


// ==============================
// LOCAL STORAGE
// ==============================


// Función para obtener todas las transacciones desde localStorage
function obtenerTransaccionesDesdeLocalStorage() {
    // Array resultado
    const resultado = [];

    // Recorremos todas las claves del localStorage
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        // Solo tomamos entradas tipo entrada_1, entrada_2, etc.
        if (key && key.startsWith("entrada_")) {
            try {
                const entradaJSON = localStorage.getItem(key);
                if (!entradaJSON) continue;

                const entrada = JSON.parse(entradaJSON);

                // Detectamos tipo visual según signo o texto
                const esRecibida =
                    (entrada.tipoMovimiento && entrada.tipoMovimiento.toLowerCase().includes("recib")) ||
                    (entrada.subtipo && entrada.subtipo.toLowerCase().includes("recib")) ||
                    (entrada.descripcion && entrada.descripcion.toLowerCase().includes("recib"));

                // Armamos objeto compatible con tu renderer visual
                resultado.push({
                    monto: entrada.monto || "0",
                    nombre: entrada.nombre || "",
                    fecha: entrada.fecha || "",
                    imagen: entrada.urlimg || "no",
                    remitenteNombre: entrada.Rnombre || "",
                    remitenteCuit: entrada.Rcuit || "",
                    remitenteCbu: entrada.Rcbu || "",
                    destiCbuDest: entrada.cbu || "",
                    destiNombre2: entrada.nombreComp || "",
                    destiCuit: entrada.cuit || "",
                    destiCuenta: entrada.billetera || "",
                    destiTipo: entrada.tipo || "",
                    codT: entrada.codigo || "",
                    motivo: entrada.motivo || "",

                    // Campos visuales opcionales
                    tipoVisual: esRecibida ? "Transferencia recibida" : "Transferencia enviada",
                    subtituloVisual: esRecibida ? `de ${entrada.nombre || ""}` : `a ${entrada.nombre || ""}`,
                    signoVisual: esRecibida ? "+" : "-",
                    colorMontoVisual: esRecibida ? "green" : "#424040"
                });
            } catch (error) {
                console.error("Error al parsear transacción local:", key, error);
            }
        }
    }

    // Ordenamos por fecha descendente con hora
    resultado.sort((a, b) => {
        const fechaA = obtenerFechaHoraComparable(a.fecha);
        const fechaB = obtenerFechaHoraComparable(b.fecha);
        return fechaB - fechaA;
    });

    return resultado;
}


// Función principal para cargar y mostrar transacciones desde localStorage
function obtenerYMostrarTransacciones(email) {
    try {
        // Leemos desde localStorage
        todasLasTransacciones = obtenerTransaccionesDesdeLocalStorage();

        // Si no hay movimientos, mostramos mensaje
        const contenedorTransferencias = document.getElementById("transferencias");
        if (todasLasTransacciones.length === 0) {
            if (contenedorTransferencias) {
                contenedorTransferencias.innerHTML =
                    '<div style="text-align: center; padding: 20px; color: gray;">No hay transacciones guardadas</div>';
            }
            return;
        }

        // Renderizamos agrupadas
        mostrarTransaccionesAgrupadas(todasLasTransacciones);
    } catch (error) {
        console.error("Error al obtener transacciones:", error);
        const contenedorTransferencias = document.getElementById("transferencias");
        if (contenedorTransferencias) {
            contenedorTransferencias.innerHTML =
                '<div style="text-align: center; padding: 20px; color: red;">Error al cargar las transacciones</div>';
        }
    }
}


// ==============================
// GUARDADO OPCIONAL LOCAL
// ==============================


// Función opcional para guardar una nueva transacción en localStorage
function guardarNuevaTransaccionLocal(datos) {
    // Buscamos el mayor índice actual
    let maxId = 0;

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (key && key.startsWith("entrada_")) {
            const numero = parseInt(key.replace("entrada_", ""), 10);
            if (!isNaN(numero) && numero > maxId) {
                maxId = numero;
            }
        }
    }

    // Nueva clave incremental
    const nuevaKey = `entrada_${maxId + 1}`;

    // Guardamos serializado
    localStorage.setItem(nuevaKey, JSON.stringify(datos));

    return nuevaKey;
}


// ==============================
// INICIALIZACIÓN
// ==============================


// Inicialización principal
document.addEventListener("DOMContentLoaded", function () {
    // Leemos parámetros URL
    const urlParams = new URLSearchParams(window.location.search);
    email = urlParams.get("email") || "";

    // Creamos buscador
    crearBuscador();

    // Mostramos saldo visual
    // mostrarSaldoDisponible();  -- SE COMENTA PORQUE YA SE MUESTRA DESDE EL PARÁMETRO --

    // Cargamos transacciones SOLO desde localStorage
    obtenerYMostrarTransacciones(email);

    // Control de loader
    var loader = document.getElementById("loader");
    var content = document.getElementById("content");

    if (loader && content) {
        loader.style.display = "none";
        content.style.display = "block";
    }
});


// ==============================
// DESHABILITAR ZOOM TÁCTIL
// ==============================


// Bloqueo de gestos multitáctiles
document.addEventListener("touchstart", function (event) {
    if (event.touches.length > 1) {
        event.preventDefault();
    }
}, { passive: false });


// Bloqueo de movimiento multitáctil
document.addEventListener("touchmove", function (event) {
    if (event.touches.length > 1) {
        event.preventDefault();
    }
}, { passive: false });