

document.getElementById("name").innerHTML = DestiNombre1;		
document.getElementById("cuil").innerHTML = DestiCuit;	 
 

//se trunca si el nombre de billetera es muy largo
var cadena = DestiCuenta;

if (cadena.length <= 29) {
	document.getElementById("billetera").innerHTML = cadena;
	} else {
	
	document.getElementById("billetera").innerHTML = cadena.slice(0, 29) + '...';;
	
}






// Normaliza y asigna logo
function getLogoBanco(banco) {
  if (!banco) return "logosWallet/otro.jpg";
  
  const normalized = banco.toLowerCase().replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôö]/g, 'o').replace(/[úùûü]/g, 'u');
  
  if (normalized.includes('mercado pago')) return "logosWallet/mp.jpg";
  if (normalized.includes('uala') || normalized.includes('ualá')) return "logosWallet/ual.jpg";
  if (normalized.includes('lemon')) return "logosWallet/lem.jpg";
  if (normalized.includes('prex')) return "logosWallet/pre.jpg";
  if (normalized.includes('brubank')) return "logosWallet/bru.jpg";
  if (normalized.includes('reba')) return "logosWallet/re.png";
  if (normalized.includes('naranja')) return "logosWallet/nar.png";
  if (normalized.includes('santander')) return "logosWallet/santander.jpg";
  if (normalized.includes('personal')) return "logosWallet/personal.jpg";
  
  return "logosWallet/otro.jpg";
}

// Usa la función
document.getElementById("imagenLogo").src = getLogoBanco(DestiCuenta);  


 






//zzyzx.html?titular=Roberto Loco&micuit=27328984542&cbu=000034&nombre=Maria Elena GOnzalez&dni=2816908782&wallet=Mercado Pago&tipo=Cuenta digital&saldo=12563&motivo=varios&monto=0&hora=Actual&urlImg=https://i.ibb.co/Syh2mxj/user2.jpg






document.getElementById("btn-confirmar").addEventListener("click", function () {
const aliasPantalla = document.getElementById('content');
const montoPantalla = document.getElementById('content2');
if (aliasPantalla.style.display === 'block') {
// Si está visible, ocúltala
aliasPantalla.style.display = 'none';
// Muestra la pantalla de Monto
montoPantalla.style.display = 'block';
 
} else {
// Si no está visible, oculta la pantalla de Monto
montoPantalla.style.display = 'none';
// Muestra la pantalla de Alias
aliasPantalla.style.display = 'block';
}

document.getElementById("numberInput").focus();
resetInput();
animateBounce(visor, 300, 1.5);  
});

