var backButton = document.getElementById("div1");
var notificacion = "no";
var audio = null;

backButton.addEventListener("click", function() {	
    window.history.back();
});

function VolverFisico(){
    window.history.back();				
}

// Listener PRECISO para notify() - captura event SIEMPRE
document.addEventListener('DOMContentLoaded', function() {
    var btn = document.getElementById('btn');
    btn.addEventListener('click', function(event) {
        notify(event); // Pasa event explícitamente → 100% consistente
        animateButtonClick();
    });
});

function notify(event) {
    var btn = document.getElementById("btn");
    var rect = btn.getBoundingClientRect();
    var x = (event.clientX || event.changedTouches?.[0]?.clientX || rect.left + rect.width / 2) - rect.left;
    var buttonWidth = btn.offsetWidth;
    
    if (x < buttonWidth / 2) {
        notificacion = "no";
        console.log("✅ Lado IZQUIERDO: notificacion=no (x:", Math.round(x), "/", buttonWidth, ")");
    } else {
        notificacion = "si";
        console.log("✅ Lado DERECHO: notificacion=si (x:", Math.round(x), "/", buttonWidth, ")");
    }
}

function animateButtonClick() {
    console.log("🎬 Iniciando animación - notificacion:", notificacion);
    
    var button = document.getElementById("btn");
    button.disabled = true;
    button.classList.add("clicked");
    
    var iconElement = document.createElement("i");
    iconElement.classList.add("fa", "fa-solid", "fa-check");
    iconElement.style.cssText = 'color:#ffffff;position:relative;font-size:24px;top:-3px;left:-1px;display:none;';
    document.body.appendChild(iconElement);
    
    requestAnimationFrame(function () {
        iconElement.classList.add("animate-icon");
        iconElement.style.display = 'block';
    });
    
    setTimeout(function () {
        button.textContent = "Transfiriendo...";
    }, 800);
    
    setTimeout(function () {
        $("#btn").animate({
            width: "40px",
            height: "40px",
            borderRadius: "60%",
            fontSize: "23px"
        }, 250);
        $("#btn").css({
            "z-index": 9999,
            "background-image": "none",
            "background-color": "#00A34D"
        });
        $("#btn").text("");
        button.appendChild(iconElement);
    }, 2000);
    
    // AUDIO + REDIRECCIÓN INDEPENDIENTES (no espera audio)
    setTimeout(function () {
        playSound();
        setTimeout(function() {
            redirectToFinal();
        }, 800); // Redirige ~0.8s después de sonido
    }, 3500);
    
    setTimeout(function () {
        $("#btn").css("position", "absolute");
        $("#btn").animate({
            width: "500vw",
            height: "300vh",
            borderRadius: "100%",
            left: "-220vw",
            top: "-150vh"
        }, 500);
        $("#btn").text("");
    }, 3800);
    
    // Cambio verde FINAL (después de todo)
    setTimeout(function () {
        $("#content").fadeOut(500);
        $("#div3, #div4, html").css("background-color", "#00A34D");
    }, 5500);
}

// Sonido ROBUSTO (MP3)
function playSound() {
    if (!audio) {
        audio = new Audio('activation_congrats_success.mp3');
        audio.volume = 0.7;
    }
    // Reinicia la reproducción para evitar sonidos dobles
    audio.pause();
    audio.currentTime = 0;
    audio.play().then(function() {
        console.log("🔊 MP3 reproduciéndose");
        setTimeout(() => {
            audio.pause();
            audio.currentTime = 0;
        }, 1000);
    }).catch(function(e) {
        console.error("Error al reproducir el audio:", e);
        // ❌ BORRADO: playBeep();
    });
}

function playBeep() {
    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.connect(ctx.destination);
        osc.start();
        setTimeout(() => osc.stop(), 300);
        // osc.stop(ctx.currentTime + 1); // 1s beep
    } catch(e) {
        console.log("🔇 Audio bloqueado por policy");
        // console.log("🔇 Audio bloqueado");
    }
}

// Redirección SEGURA con fallback URL params
function redirectToFinal() {
    var url = "final/final.html?";
    
    // Función helper para params seguros
    function getParam(name) {
        if (typeof window[name] !== 'undefined') return window[name];
        return urlParams.get(name) || '';
    }
    
    url += "RemiNombre=" + encodeURIComponent(getParam('RemiNombre')) + "&";
    url += "RemiCuit=" + encodeURIComponent(getParam('RemiCuit')) + "&";
    url += "RemiCbu=" + encodeURIComponent(getParam('RemiCbu')) + "&";
    url += "RemiSaldo=" + encodeURIComponent(getParam('RemiSaldo')) + "&";
    url += "RemiMotivo=" + encodeURIComponent(getParam('RemiMotivo')) + "&";
    url += "DestiNombre1=" + encodeURIComponent(getParam('DestiNombre1')) + "&";
    url += "DestiNombre2=" + encodeURIComponent(getParam('DestiNombre2')) + "&";
    url += "DestiAlias=" + encodeURIComponent(getParam('DestiAlias')) + "&";
    url += "DestiCbuDest=" + encodeURIComponent(getParam('DestiCbuDest')) + "&";
    url += "DestiCuit=" + encodeURIComponent(getParam('DestiCuit')) + "&";
    url += "DestiCuenta=" + encodeURIComponent(getParam('DestiCuenta')) + "&";
    url += "DestiTipo=" + encodeURIComponent(getParam('DestiTipo')) + "&";
    url += "DestiImagen=" + encodeURIComponent(getParam('DestiImagen')) + "&";
    url += "monto=" + encodeURIComponent(getParam('monto')) + "&";
    url += "hora=" + encodeURIComponent(getParam('hora')) + "&";
    url += "TresCod=" + encodeURIComponent(getParam('TresCod')) + "&";
    url += "notificacion=" + notificacion;
    
    console.log("🚀 Redirigiendo a:", url);
    window.location.href = url; // _self por default
}
