if (hora == "Actual") {
    hora = fechaActual.toLocaleString('es-AR', options);
}

function extraerHora(fechaTexto) {
    const fecha = new Date(fechaTexto);
    const horas = String(fecha.getHours()).padStart(2, '0'); // Asegura que tenga 2 dígitos
    const minutos = String(fecha.getMinutes()).padStart(2, '0'); // Asegura que tenga 2 dígitos
    return `${horas}:${minutos}`;
}

function obtenerHoraActual() {
    const fecha = new Date();  // Obtiene la fecha y hora actual
    let horas = fecha.getHours();  // Obtiene las horas
    let minutos = fecha.getMinutes();  // Obtiene los minutos

    // Asegura que las horas y minutos siempre tengan dos dígitos
    horas = horas.toString().padStart(2, '0');
    minutos = minutos.toString().padStart(2, '0');

    // Devuelve la hora en formato HH:mm
    return `${horas}:${minutos}`;
}
CrearEntrada();



function CrearEntrada() {
    var contadorEntradas = parseInt(localStorage.getItem("contadorEntradas")) || 0;

    // Incrementar el contador para la próxima entrada
    contadorEntradas++;

    var nuevaEntrada = {
        nombre: DestiNombre1,
        nombreComp: DestiNombre2,
        codigo: codT,
        monto: monto,
        fecha: fechaFormateada + " - " + hora + " hs",
        cbu: DestiCbuDest,
        cuit: DestiCuit,
        motivo: RemiMotivo,
        tipo: DestiTipo,
        billetera: DestiCuenta,
        urlimg: DestiImagen,
        Rnombre: RemiNombre,
        Rcuit: RemiCuit,
        Rcbu: RemiCbu
    };

    // Guardar en localStorage
    localStorage.setItem("entrada_" + contadorEntradas, JSON.stringify(nuevaEntrada));
    localStorage.setItem("contadorEntradas", contadorEntradas.toString());

    // Opcional: Puedes agregar un console.log para verificar
    console.log('Entrada guardada en localStorage:', nuevaEntrada);
}

function normalizarNumero(numeroStr) { 
    return parseFloat(numeroStr.replace(/\./g, '').replace(',', '.'));
}
 
function realizarResta(num1, num2) { 
    const n1 = normalizarNumero(num1);
    const n2 = normalizarNumero(num2); 
    const resultado = n1 - n2; 
    return resultado;
}
 
const resultado = realizarResta(RemiSaldo, monto);

