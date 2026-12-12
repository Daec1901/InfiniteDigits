// Navegación entre pantallas (hash), botones de volver y pétalos de fondo
var inApp=false;
function route(){
  var g=(location.hash||'').replace('#','');
  if(['pz','mm','sn','nj','sp','ms','pm','fl','gt','c4','nv'].indexOf(g)<0||(g==='sp'&&!unlocked)){show('home');return}
  show('v-'+g);
  if(g==='sp'&&!spOn){spOn=true;$('spf').srcdoc=SP_HTML}
  if(g==='pz'&&!pzInit)pzStart();
  if(g==='mm'&&!mmInit)mmStart();
  if(g==='sn')snReset();
  if(g==='nj')njReset();
  if(g==='ms')msReset();
  if(g==='pm')pmReset();
  if(g==='fl')flReset();
  if(g==='gt')gtReset();
  if(g==='c4')c4Reset();
  if(g==='nv')nvReset();
}
window.addEventListener('hashchange',route);
document.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){inApp=true;location.hash=b.dataset.g}});
document.querySelectorAll('[data-back]').forEach(function(b){b.onclick=function(){if(inApp){inApp=false;history.back()}else{location.hash=''}}});

// ---- pétalos de fondo
var pet=['🌸','🌷','🌺','💮','🌼','💗'];
setInterval(function(){
  if(document.hidden)return;
  var p=document.createElement('div');p.className='p';
  p.textContent=pet[Math.floor(Math.random()*pet.length)];
  p.style.left=rnd(0,window.innerWidth)+'px';p.style.fontSize=rnd(16,30)+'px';
  p.style.animationDuration=rnd(8,13)+'s';
  document.body.appendChild(p);setTimeout(function(){p.remove()},13500);
},900);
