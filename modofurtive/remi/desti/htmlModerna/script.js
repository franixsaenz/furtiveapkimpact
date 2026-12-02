function agregarNuevaEntrada(monto, nombre, fecha, imagen, numeroEntrada) {
    var nuevaEntrada = document.createElement("div");
    nuevaEntrada.setAttribute("style", "display: flex; justify-content: space-between;align-items: center;margin-bottom: 8%;");
    nuevaEntrada.setAttribute("data-id", numeroEntrada);

    const palabras = nombre.split(' ');
    let iniciales = '';

    if (palabras.length > 0) {
        iniciales += palabras[0][0].toUpperCase();
    }

    if (palabras.length > 1) {
        iniciales += palabras[palabras.length - 1][0].toUpperCase();
    }

    var inicial = iniciales.slice(0, 2);

    if (inicial.endsWith('.')) {
        inicial = " " + inicial.slice(0, -1) + '. ';
    }

    var partes = fecha.split(" - ");
    var fechaCorta = partes[0];

    var contenidoNuevo = `
    <div id="izq" onclick="irAcomprob()">
    ${imagen !== "no" ? `<img src="${imagen}" alt="" width="44" height="44" style="border-radius: 50%; margin-left: 15px; margin-right: 10px;">` : `
    <span id="ico"><b>${inicial}</b></span>`}
    <div id="izqText">
    <span style="display: block ruby;">Transferencia enviada</span>
    <span style="font-size:13px; color:gray">a ${nombre}</span>
    </div>
    </div>
    <div id="der" style="text-align: right;">
    <div id="izqText">
    <span style="color: #424040;">-$${monto},00</span> 
    <span style="font-size:13px; color:gray;text-align: right;">${fechaCorta}</span>
    </div>
    </div>
    `;

    nuevaEntrada.innerHTML = contenidoNuevo;

    var contenedorEntradas = document.getElementById("transferencias");
    contenedorEntradas.insertBefore(nuevaEntrada, contenedorEntradas.firstChild);

    nuevaEntrada.addEventListener("click", function () {
        var numeroEntrada = nuevaEntrada.getAttribute("data-id");
        var entradaJSON = localStorage.getItem("entrada_" + numeroEntrada);

        if (entradaJSON) {
            var entrada = JSON.parse(entradaJSON);

            console.log("Número de entrada: " + numeroEntrada);
            console.log("Nombre: " + entrada.nombre);
            console.log("Monto: " + entrada.monto);

            window.open(
                'movimientos/comprob/comprob.html?titular=' + titular +
                '&micuit=' + micuit +
                '&cbu=' + cbu +
                '&nombre=' + entrada.nombre +
                '&dni=' + entrada.cuit +
                '&wallet=' + entrada.billetera +
                '&tipo=' + tipo +
                '&saldo=' + saldo +
                '&motivo=' + motivo +
                '&monto=' + entrada.monto +
                "&fecha=" + entrada.fecha +
                "&codT=" + entrada.codigo +
                "&urlImg=" + imagen +
                "&TresCod=" + TresCod,
                '_self'
            );
        }
    });
}

var maxEntradas = localStorage.length;

for (var i = 1; i <= maxEntradas; i++) {
    var entradaJSON = localStorage.getItem("entrada_" + i);

    if (entradaJSON) {
        var entrada = JSON.parse(entradaJSON);
        agregarNuevaEntrada(entrada.monto, entrada.nombre, entrada.fecha, entrada.urlimg, i);
    }
}

function irAcomprob() {
    window.open(
        "movimientos/movimientos.html?RemiNombre=" + RemiNombre +
        "&RemiCuit=" + RemiCuit +
        "&RemiCbu=" + RemiCbu +
        "&RemiSaldo=" + RemiSaldo +
        "&RemiMotivo=" + RemiMotivo +
        "&DestiNombre1=" + DestiNombre1 +
        "&DestiNombre2=" + DestiNombre2 +
        "&DestiAlias=" + DestiAlias +
        "&DestiCbuDest=" + DestiCbuDest +
        "&DestiCuit=" + DestiCuit +
        "&DestiCuenta=" + DestiCuenta +
        "&DestiTipo=" + DestiTipo +
        "&DestiImagen=" + DestiImagen +
        "&monto=0" +
        "&hora=" + hora +
        "&TresCod=" + TresCod,
        '_self'
    );
}

function agregarActividades() {
    var newDiv = document.createElement('div');

    newDiv.innerHTML = `
    <div style="display: flex; justify-content: space-between;align-items: center;margin-bottom: 8%;">
    <div id="izq">
    <span id="ico"><b>ML</b></span>
    <div id="izqText">
    <span style="display: block ruby;">Transferencia enviada</span>
    <span style="font-size:13px; color:gray">a Macos Javier Lopez</span>
    </div>
    </div>

    <div id="der">
    <div id="izqText">
    <span>-$25.500,00</span> 
    <span style="font-size:13px; color:gray;text-align: right;">Ayer</span>
    </div>
    </div>
    </div>  

    <div style="display: flex; justify-content: space-between;align-items: center;margin-bottom: 8%;">  
    <div id="izq">
    <span id="ico"><b>SV</b></span>
    <div id="izqText">
    <span style="display: block ruby;">Transferencia recibida</span>
    <span style="font-size:13px; color:gray">a Sofia Antonella Vergara</span>
    </div>
    </div>

    <div id="der">
    <div id="izqText">
    <span style="color: green;">+$4.500,00</span> 
    <span style="font-size:13px; color:gray;text-align: right;">Miércoles</span>
    </div>
    </div>
    </div>

    <div style="display: flex; justify-content: space-between;align-items: center;margin-bottom: 8%;">
    <div id="izq">
    <img id="icoIMG" src="logos/ypf.png"></img>
    <div id="izqText">
    <span style="display: block ruby;">Pago con QR          </span>
    <span style="font-size:13px; color:gray">YPF</span>
    </div>
    </div>

    <div id="der">
    <div id="izqText" style="text-align: right;">
    <span style="color: black;">-$2.000,05</span> 
    <span data-dias="2" style="font-size:13px; color:gray;text-align: right;">Miércoles</span>
    </div>
    </div>
    </div>
    `;

    var parentElement = document.getElementById('transferencias');
    parentElement.appendChild(newDiv);
}

async function obtenerTasa() {
    try {
        const response = await fetch("https://furtiveapkimpact.vercel.app/api/get-tasa/get-tasa");

        if (!response.ok) {
            throw new Error("Error al obtener la tasa");
        }

        const data = await response.json();
        const tasaElement = document.getElementById("tasa");

        if (tasaElement && data && data.tasa !== undefined) {
            tasaElement.textContent = data.tasa;
        }
    } catch (error) {
        console.error("Error al obtener la tasa:", error);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    obtenerTasa();
    setInterval(obtenerTasa, 15000);
});
