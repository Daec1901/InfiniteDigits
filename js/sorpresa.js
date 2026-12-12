// Sorpresa: candado con código
var CODE='1005'; // <-- cambia aquí el código de la sorpresa
var unlocked=false,spOn=false;
function openLock(){$('lkm').textContent='';$('code').value='';$('lk').classList.add('show');setTimeout(function(){$('code').focus()},50)}
function tryCode(){
  var v=$('code').value.trim().toLowerCase();
  if(v===CODE.toLowerCase()){
    unlocked=true;$('spe').textContent='🔓';$('lk').classList.remove('show');
    inApp=true;location.hash='sp';
  }else{
    $('lkm').textContent='Código incorrecto 🔒';
    var b=$('lkb');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');
    try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}
    $('code').value='';
  }
}
$('sptile').onclick=function(){if(unlocked){inApp=true;location.hash='sp'}else openLock()};
$('lko').onclick=tryCode;
$('lkc').onclick=function(){$('lk').classList.remove('show')};
$('code').addEventListener('keydown',function(e){if(e.key==='Enter')tryCode()});
