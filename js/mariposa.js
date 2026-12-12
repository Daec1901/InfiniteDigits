// Mariposa
// ================= MARIPOSA (flappy) =================
var fcv=$('flc'),fcx=fcv.getContext('2d'),FW=320,FH=480,FG=430,FGAP=150,FPW=54;
var fl={st:'idle',raf:null,last:0,y:200,v:0,pipes:[],score:0,t:0,ofs:0,best:+st('fl_best')||0};
$('flb').textContent=fl.best;
function flStop(){if(fl.raf){cancelAnimationFrame(fl.raf);fl.raf=null}if(fl.st!=='dead')fl.st='idle'}
function flReset(){flStop();fl.st='idle';fl.y=200;fl.v=0;fl.pipes=[];fl.score=0;fl.t=0;fl.ofs=0;$('fls').textContent=0;flDraw('Toca Jugar')}
function flStart(){flReset();fl.st='ready';fl.last=performance.now();$('flr').textContent='Reiniciar';fl.raf=requestAnimationFrame(flLoop)}
function flFlap(){
  if(fl.st==='ready')fl.st='play';
  if(fl.st==='play'){fl.v=-290;sfx('flap')}
}
function flDie(){
  fl.st='dead';
  if(fl.raf){cancelAnimationFrame(fl.raf);fl.raf=null}
  if(fl.score>fl.best){fl.best=fl.score;st('fl_best',String(fl.score));$('flb').textContent=fl.score}
  sfx('hit');setTimeout(function(){sfx('over')},350);
  try{navigator.vibrate&&navigator.vibrate([100,50,150])}catch(e){}
  $('flr').textContent='Jugar otra vez';
  flDraw('¡Ay! '+fl.score+' 🌸');
}
function flLoop(now){
  if(fl.st!=='ready'&&fl.st!=='play')return;
  var dt=Math.min((now-fl.last)/1000,.04);fl.last=now;fl.t+=dt;
  if(fl.st==='ready'){fl.y=200+Math.sin(fl.t*4)*8;fl.ofs+=60*dt}
  else{
    var sp=95+Math.min(fl.score*2,35);
    fl.ofs+=sp*dt;
    fl.v+=850*dt;fl.y+=fl.v*dt;
    var last=fl.pipes[fl.pipes.length-1];
    if(!last||last.x<FW-190)fl.pipes.push({x:FW+10,g:rnd(120,310),s:false});
    for(var i=fl.pipes.length-1;i>=0;i--){
      var p=fl.pipes[i];p.x-=sp*dt;
      if(!p.s&&p.x+FPW<90){p.s=true;fl.score++;$('fls').textContent=fl.score;sfx('coin')}
      if(p.x<-FPW-10)fl.pipes.splice(i,1);
    }
    if(fl.y<14){fl.y=14;fl.v=0}
    var dead=fl.y+13>=FG;
    fl.pipes.forEach(function(q){
      if(90+12>q.x&&90-12<q.x+FPW&&(fl.y-12<q.g-FGAP/2||fl.y+12>q.g+FGAP/2))dead=true;
    });
    if(dead){flDie();return}
  }
  flDraw();
  fl.raf=requestAnimationFrame(flLoop);
}
function flDraw(text){
  var g=fcx.createLinearGradient(0,0,0,FG);g.addColorStop(0,'#ffc2d4');g.addColorStop(1,'#fff3d9');
  fcx.fillStyle=g;fcx.fillRect(0,0,FW,FH);
  fcx.textAlign='center';fcx.textBaseline='middle';
  fcx.fillStyle='#000';fcx.font='34px serif';
  [[60,70],[190,40],[290,110],[130,150]].forEach(function(c,i){
    var x=((c[0]-fl.ofs*(.12+i*.03))%380+380)%380-30;
    fcx.globalAlpha=.7;fcx.fillText('☁️',x,c[1]);fcx.globalAlpha=1;
  });
  fl.pipes.forEach(function(p){
    var top=p.g-FGAP/2,bot=p.g+FGAP/2;
    fcx.fillStyle='#4ade80';fcx.fillRect(p.x,0,FPW,top);fcx.fillRect(p.x,bot,FPW,FG-bot);
    fcx.fillStyle='#16a34a';
    fcx.fillRect(p.x-4,top-16,FPW+8,16);fcx.fillRect(p.x-4,bot,FPW+8,16);
    fcx.fillRect(p.x+FPW/2-2,0,4,top-16);fcx.fillRect(p.x+FPW/2-2,bot+16,4,FG-bot-16);
    fcx.fillStyle='#000';fcx.font='30px serif';
    fcx.fillText('🌸',p.x+FPW/2,top-34);fcx.fillText('🌷',p.x+FPW/2,bot+36);
  });
  fcx.fillStyle='#f9a8d4';fcx.fillRect(0,FG,FW,FH-FG);
  fcx.fillStyle='#ec4899';fcx.fillRect(0,FG,FW,5);
  fcx.fillStyle='#000';fcx.font='22px serif';
  for(var k=0;k<9;k++)fcx.fillText('🌼',((k*44-fl.ofs)%396+396)%396-20,FG+28);
  fcx.save();
  fcx.translate(90,fl.y);
  fcx.rotate(Math.max(-.5,Math.min(.9,fl.v/500)));
  fcx.scale(1,.85+.15*Math.abs(Math.sin(fl.t*18)));
  fcx.fillStyle='#000';fcx.font='34px serif';fcx.fillText('🦋',0,0);
  fcx.restore();
  if(fl.st==='play'||fl.st==='dead'){
    fcx.font='bold 40px Georgia,serif';fcx.lineWidth=5;fcx.strokeStyle='#9f1239';fcx.fillStyle='#fff';
    fcx.strokeText(String(fl.score),FW/2,50);fcx.fillText(String(fl.score),FW/2,50);
  }
  if(fl.st==='ready'){
    fcx.fillStyle='rgba(0,0,0,.45)';fcx.fillRect(0,300,FW,50);
    fcx.fillStyle='#fff';fcx.font='bold 20px Georgia,serif';fcx.fillText('Toca para aletear',FW/2,325);
  }
  if(text){
    fcx.fillStyle='rgba(0,0,0,.5)';fcx.fillRect(0,210,FW,70);
    fcx.fillStyle='#fff';fcx.font='bold 24px Georgia,serif';fcx.fillText(text,FW/2,245);
  }
}
fcv.addEventListener('pointerdown',function(e){e.preventDefault();flFlap()});
document.addEventListener('keydown',function(e){
  if($('v-fl').hidden)return;
  if(e.key===' '||e.key==='ArrowUp'||e.key==='w'){e.preventDefault();flFlap()}
});
$('flr').onclick=flStart;
