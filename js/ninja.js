// Ninja de flores
// ================= NINJA DE FLORES =================
var nc=$('nj'),nx=nc.getContext('2d'),NW=320,NH=440;
var obs=[],trail=[],parts=[],njScore=0,njLives=3,njOn=false,njRaf=null,njLast=0,njSpawn=0,njBest=+st('nj_best')||0,njDown=false,flash=0;
$('njb').textContent=njBest;
function njInfo(){$('njs').textContent=njScore;$('njl').textContent=njLives>0?'❤️'.repeat(njLives):'—'}
function njReset(){njStop();obs=[];trail=[];parts=[];njScore=0;njLives=3;flash=0;njInfo();njDraw('Toca Jugar')}
function njStart(){njReset();njOn=true;njSpawn=.5;njLast=performance.now();$('njr').textContent='Reiniciar';njRaf=requestAnimationFrame(njLoop)}
function njStop(){njOn=false;if(njRaf){cancelAnimationFrame(njRaf);njRaf=null}}
function njEnd(text){
  njStop();
  if(njScore>njBest){njBest=njScore;st('nj_best',String(njScore));$('njb').textContent=njScore}
  $('njr').textContent='Jugar otra vez';
  njDraw(text);
}
function launch(){
  var bomb=Math.random()<Math.min(.18+njScore*.003,.3),x=rnd(50,270);
  sfx(bomb?'fuse':'whoosh');
  obs.push({x:x,y:NH+30,vx:(160-x)*rnd(.2,.7)+rnd(-40,40),vy:-rnd(540,660),ch:bomb?'💣':E[Math.floor(Math.random()*E.length)],bomb:bomb,rot:rnd(-3,3),a:0,cut:false,t:0});
}
function burst(x,y){for(var i=0;i<8;i++)parts.push({x:x,y:y,vx:rnd(-120,120),vy:rnd(-220,-40),l:rnd(.5,.9)})}
function njLoop(now){
  if(!njOn)return;
  var dt=Math.min((now-njLast)/1000,.04);njLast=now;
  njSpawn-=dt;
  if(njSpawn<=0){
    var n=1+Math.floor(Math.random()*Math.min(3,1+njScore/12));
    for(var k=0;k<n;k++)launch();
    njSpawn=rnd(.7,1.2)-Math.min(njScore*.006,.3);
  }
  obs.forEach(function(o){o.vy+=620*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=o.rot*dt;if(o.cut)o.t+=dt});
  for(var i=obs.length-1;i>=0;i--){
    var o=obs[i];
    if(o.y>NH+50&&o.vy>0){
      if(!o.cut&&!o.bomb){njLives--;njInfo();if(njLives<=0){sfx('over');njEnd('¡Se cayeron! 🌸 '+njScore);return}sfx('lose')}
      obs.splice(i,1);
    }else if(o.cut&&o.t>1.2)obs.splice(i,1);
  }
  parts.forEach(function(p){p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt});
  parts=parts.filter(function(p){return p.l>0});
  trail=trail.filter(function(p){return now-p.t<180});
  flash=Math.max(0,flash-dt*2);
  njDraw();
  njRaf=requestAnimationFrame(njLoop);
}
function seg(ax,ay,bx,by,px,py){
  var dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;
  return Math.hypot(px-(ax+t*dx),py-(ay+t*dy));
}
function njSlice(ax,ay,bx,by){
  obs.forEach(function(o){
    if(o.cut||!njOn)return;
    if(seg(ax,ay,bx,by,o.x,o.y)<26){
      o.cut=true;o.t=0;
      if(o.bomb){sfx('bomb');flash=1;try{navigator.vibrate&&navigator.vibrate([100,50,150])}catch(e){}njEnd('¡BOOM! 💥 '+njScore+' flores')}
      else{njScore++;njInfo();burst(o.x,o.y);sfx('slice');try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}
    }
  });
}
function njDraw(text){
  var dark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
  nx.clearRect(0,0,NW,NH);
  nx.fillStyle=dark?'#2f1520':'#fff0f3';nx.fillRect(0,0,NW,NH);
  nx.textAlign='center';nx.textBaseline='middle';
  obs.forEach(function(o){
    if(!o.cut){nx.save();nx.translate(o.x,o.y);nx.rotate(o.a);nx.font='44px serif';nx.fillText(o.ch,0,0);nx.restore()}
    else if(o.bomb){nx.font='64px serif';nx.fillText('💥',o.x,o.y)}
    else{
      [-1,1].forEach(function(s){
        nx.save();nx.translate(o.x+s*o.t*90,o.y+o.t*o.t*200);nx.rotate(o.a+s*o.t*3);
        nx.globalAlpha=Math.max(0,1-o.t/1.1);
        nx.beginPath();nx.rect(s<0?-30:0,-30,30,60);nx.clip();
        nx.font='44px serif';nx.fillText(o.ch,0,0);nx.restore();
      });
    }
  });
  parts.forEach(function(p){nx.globalAlpha=Math.min(1,p.l*2);nx.font='14px serif';nx.fillText('🌸',p.x,p.y);nx.globalAlpha=1});
  var now=performance.now();
  for(var i=1;i<trail.length;i++){
    var a=Math.max(0,1-(now-trail[i].t)/180);
    if(a<=0)continue;
    nx.strokeStyle='rgba(251,113,133,'+a+')';nx.lineWidth=5*a+1;nx.lineCap='round';
    nx.beginPath();nx.moveTo(trail[i-1].x,trail[i-1].y);nx.lineTo(trail[i].x,trail[i].y);nx.stroke();
  }
  if(flash>0){nx.fillStyle='rgba(255,255,255,'+flash*.6+')';nx.fillRect(0,0,NW,NH)}
  if(text){
    nx.fillStyle='rgba(0,0,0,.5)';nx.fillRect(0,190,NW,70);
    nx.fillStyle='#fff';nx.font='bold 24px Georgia,serif';nx.fillText(text,160,225);
  }
}
function pt(e){var r=nc.getBoundingClientRect();return{x:(e.clientX-r.left)*NW/r.width,y:(e.clientY-r.top)*NH/r.height,t:performance.now()}}
nc.addEventListener('pointerdown',function(e){e.preventDefault();njDown=true;try{nc.setPointerCapture(e.pointerId)}catch(x){}trail=[pt(e)]});
nc.addEventListener('pointermove',function(e){
  if(!njDown)return;
  var p=pt(e),l=trail[trail.length-1];
  trail.push(p);if(trail.length>40)trail.shift();
  if(l&&njOn)njSlice(l.x,l.y,p.x,p.y);
});
nc.addEventListener('pointerup',function(){njDown=false});
nc.addEventListener('pointercancel',function(){njDown=false});
$('njr').onclick=njStart;
