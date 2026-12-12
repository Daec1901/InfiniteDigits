// Buscaminas
// ================= BUSCAMINAS =================
var MSM=[
  {id:'f',e:'🌱',t:'Fácil',s:'8×8 · 8 bombas',r:8,c:8,m:8},
  {id:'c',e:'🌷',t:'Clásico',s:'9×9 · 12 bombas',r:9,c:9,m:12},
  {id:'r',e:'🌻',t:'Retador',s:'10×12 · 22 bombas',r:12,c:10,m:22},
  {id:'x',e:'🔥',t:'Experta',s:'10×14 · 32 bombas',r:14,c:10,m:32}
];
var ms={mode:'f',r:8,c:8,m:8,cells:[],started:false,over:false,flags:0,opened:0,t0:0,sec:0,timer:null,flagMode:false,press:null,gen:0,hit:-1};
function msKey(id){return 'ms_best_'+id}
function msNb(r,c,fn){
  for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){
    if(!dr&&!dc)continue;
    var nr=r+dr,nc=c+dc;
    if(nr>=0&&nr<ms.r&&nc>=0&&nc<ms.c)fn(nr,nc);
  }
}
function msCell(r,c){return ms.cells[r*ms.c+c]}
function buildMsModes(){
  var box=$('msmodes');box.textContent='';
  MSM.forEach(function(m){
    var b=document.createElement('button');b.className='tile';
    var best=st(msKey(m.id));
    b.innerHTML='<span class="e"></span><b></b><small></small>';
    b.querySelector('.e').textContent=m.e;
    b.querySelector('b').textContent=m.t;
    b.querySelector('small').textContent=m.s+(best?' · Mejor: '+best+'s':'');
    b.onclick=function(){msRun(m.id)};
    box.appendChild(b);
  });
}
function msStop(){
  if(ms.timer){clearInterval(ms.timer);ms.timer=null}
  ms.gen++;$('msend').classList.remove('show');clearBoom();
}
function msReset(){
  msStop();
  $('msh').textContent='Buscaminas 💣';$('msinfo').textContent='';
  $('msgame').hidden=true;$('mspanel').hidden=false;
  buildMsModes();
}
function msInfo(){$('msinfo').textContent='⏱ '+ms.sec+'s · 🌸 '+(ms.m-ms.flags)+' por marcar'}
function msTick(){ms.sec=Math.floor((Date.now()-ms.t0)/1000);msInfo()}
function msRun(id){
  msStop();
  var m=MSM.filter(function(x){return x.id===id})[0];
  ms.mode=id;ms.r=m.r;ms.c=m.c;ms.m=m.m;ms.started=false;ms.over=false;ms.flags=0;ms.opened=0;ms.sec=0;ms.flagMode=false;ms.hit=-1;
  ms.cells=[];
  for(var i=0;i<ms.r*ms.c;i++)ms.cells.push({m:false,o:false,f:false,n:0});
  $('mspanel').hidden=true;$('msgame').hidden=false;
  $('msh').textContent='Buscaminas '+m.s.split(' · ')[0];
  $('msflag').textContent='👆 Descubrir';
  msRender();
}
function msPlant(sr,sc){
  var pool=[];
  for(var r=0;r<ms.r;r++)for(var c=0;c<ms.c;c++){
    if(Math.abs(r-sr)<=1&&Math.abs(c-sc)<=1)continue;
    pool.push([r,c]);
  }
  shuffle(pool).slice(0,ms.m).forEach(function(p){msCell(p[0],p[1]).m=true});
  for(var r2=0;r2<ms.r;r2++)for(var c2=0;c2<ms.c;c2++){
    var n=0;msNb(r2,c2,function(a,b){if(msCell(a,b).m)n++});
    msCell(r2,c2).n=n;
  }
}
function msRender(){
  var b=$('msb');b.style.setProperty('--c',ms.c);b.textContent='';
  for(var r=0;r<ms.r;r++)for(var c=0;c<ms.c;c++){
    var cl=msCell(r,c),d=document.createElement('button');
    d.className='mc';d.dataset.r=r;d.dataset.c=c;
    if(cl.o){d.classList.add('o');if(cl.n){d.textContent=cl.n;d.dataset.n=cl.n}}
    else if(ms.over&&cl.m&&!cl.f){d.classList.add('o');d.textContent='💣';if(r*ms.c+c===ms.hit)d.classList.add('m')}
    else if(ms.over&&cl.f&&!cl.m){d.textContent='❌'}
    else if(cl.f){d.textContent='🌸'}
    b.appendChild(d);
  }
  msInfo();
}
function msOpen(r,c){
  var cell=msCell(r,c);
  if(ms.over||cell.o||cell.f)return;
  if(!ms.started){ms.started=true;msPlant(r,c);ms.t0=Date.now();ms.timer=setInterval(msTick,500)}
  if(cell.m){msLose(r,c);return}
  var stack=[[r,c]],cnt=0;
  while(stack.length){
    var p=stack.pop(),cl=msCell(p[0],p[1]);
    if(cl.o||cl.f)continue;
    cl.o=true;ms.opened++;cnt++;
    if(cl.n===0)msNb(p[0],p[1],function(a,b){var x=msCell(a,b);if(!x.o&&!x.f&&!x.m)stack.push([a,b])});
  }
  sfx(cnt>3?'ok':'flip');
  msRender();
  if(ms.opened===ms.r*ms.c-ms.m)msWin();
}
function msFlag(r,c){
  var cl=msCell(r,c);
  if(ms.over||cl.o)return;
  cl.f=!cl.f;ms.flags+=cl.f?1:-1;
  sfx('lane');msRender();
}
function msChord(r,c){
  var cl=msCell(r,c);if(!cl.n)return;
  var f=0;msNb(r,c,function(a,b){if(msCell(a,b).f)f++});
  if(f!==cl.n)return;
  msNb(r,c,function(a,b){msOpen(a,b)});
}
function msTap(r,c){
  if(ms.over)return;
  if(ms.flagMode){msFlag(r,c);return}
  if(msCell(r,c).o)msChord(r,c);else msOpen(r,c);
}
function msFinish(win,secs){
  var rec=false;
  if(win){
    var key=msKey(ms.mode),best=+st(key)||99999;
    if(secs<best){st(key,String(secs));rec=true}
  }
  $('msem').textContent=win?'🎉':'💥';
  $('msh2').textContent=win?'¡Lo lograste!':'¡Boom!';
  $('mstxt').textContent=win?'Terminaste en '+secs+' segundos.':'Pisaste una bomba. ¿Otra vez?';
  $('msrec').textContent=rec?'🏆 ¡Nuevo récord!':'';
  $('msend').classList.add('show');
}
function msWin(){
  ms.over=true;
  if(ms.timer){clearInterval(ms.timer);ms.timer=null}
  var secs=Math.max(1,Math.floor((Date.now()-ms.t0)/1000));ms.sec=secs;
  ms.cells.forEach(function(c){if(c.m&&!c.f){c.f=true;ms.flags++}});
  msRender();
  var g=ms.gen;boom();
  setTimeout(function(){if(g===ms.gen)msFinish(true,secs)},1800);
}
function msLose(r,c){
  ms.over=true;ms.hit=r*ms.c+c;
  if(ms.timer){clearInterval(ms.timer);ms.timer=null}
  sfx('bomb');
  try{navigator.vibrate&&navigator.vibrate([100,50,200])}catch(e){}
  msRender();
  var g=ms.gen;
  setTimeout(function(){if(g===ms.gen)msFinish(false,0)},1300);
}
var mbd=$('msb');
mbd.addEventListener('pointerdown',function(e){
  var t=e.target.closest('.mc');if(!t)return;
  e.preventDefault();
  var p={r:+t.dataset.r,c:+t.dataset.c,fired:false};
  p.timer=setTimeout(function(){p.fired=true;msFlag(p.r,p.c);try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}},450);
  ms.press=p;
});
function msEndPress(tap){
  var p=ms.press;if(!p)return;
  clearTimeout(p.timer);ms.press=null;
  if(tap&&!p.fired)msTap(p.r,p.c);
}
mbd.addEventListener('pointerup',function(){msEndPress(true)});
mbd.addEventListener('pointercancel',function(){msEndPress(false)});
mbd.addEventListener('pointerleave',function(){msEndPress(false)});
mbd.addEventListener('contextmenu',function(e){e.preventDefault()});
$('msflag').onclick=function(){ms.flagMode=!ms.flagMode;this.textContent=ms.flagMode?'🌸 Marcando':'👆 Descubrir'};
$('msr').onclick=function(){msRun(ms.mode)};
$('msagain').onclick=function(){msRun(ms.mode)};
$('mschg').onclick=function(){msReset()};
$('msmenu').onclick=function(){$('msend').classList.remove('show');document.querySelector('#v-ms [data-back]').click()};
