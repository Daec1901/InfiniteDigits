// Regalo de bienvenida 🎁
// ================= REGALO DE BIENVENIDA =================
var gift=$('gift');
function pullSound(i){
  if(!AC||!mOn)return;
  var t=AC.currentTime;
  noise(t,.13,.12+.1*i,450+700*i,1000+900*i,'bandpass');
}
function giftBurst(){
  var r=$('gbox').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.35,W=window.innerWidth,Hh=window.innerHeight;
  var ps=[],em=['🌸','🌷','🌹','🌻','🌼','💐','🌺','💖'];
  for(var i=0;i<70;i++){
    var el=document.createElement('div'),sz=rnd(24,46);
    el.textContent=em[Math.floor(Math.random()*em.length)];
    el.style.cssText='position:fixed;left:0;top:0;font-size:'+sz+'px;line-height:1;pointer-events:none;z-index:95;will-change:transform,opacity';
    document.body.appendChild(el);
    ps.push({el:el,x:cx,y:cy,vx:rnd(-320,320),vy:rnd(-620,-180),a:rnd(0,6),va:rnd(-6,6),sz:sz,rest:false,bounced:false,fade:0,t0:0,gone:false,floor:Hh-sz-rnd(2,26)});
  }
  var last=performance.now();
  (function step(now){
    var dt=Math.min((now-last)/1000,.04);last=now;var alive=0;
    ps.forEach(function(p){
      if(p.gone)return;
      alive++;
      if(!p.rest){
        p.vy+=1100*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
        if(p.x<0){p.x=0;p.vx=Math.abs(p.vx)*.5}
        if(p.x>W-p.sz){p.x=W-p.sz;p.vx=-Math.abs(p.vx)*.5}
        if(p.y>=p.floor){
          p.y=p.floor;
          if(!p.bounced){p.bounced=true;p.vy=-Math.abs(p.vy)*.3;p.vx*=.5;p.va*=.5}
          else{p.rest=true;p.t0=now+rnd(1200,2600)}
        }
      }else if(now>p.t0){
        p.fade+=dt/.8;p.el.style.opacity=Math.max(0,1-p.fade);
        if(p.fade>=1){p.el.remove();p.gone=true}
      }
      if(!p.gone)p.el.style.transform='translate('+p.x+'px,'+p.y+'px) rotate('+p.a+'rad)';
    });
    if(alive)requestAnimationFrame(step);
  })(performance.now());
}
function openGift(){
  st('gift_seen','1');
  $('ghint').textContent='';$('gtitle').textContent='¡Sorpresa! 💖';
  $('gwrap').classList.add('stop');$('gbox').style.transform='';
  var lid=$('glid');lid.style.transition='';lid.style.transform='';
  $('gbox').classList.add('open');
  sfx('pop');
  try{navigator.vibrate&&navigator.vibrate([80,60,120])}catch(e){}
  sfx('win');
  giftBurst();
  setTimeout(function(){
    gift.style.opacity='0';
    setTimeout(function(){gift.style.display='none'},950);
  },2000);
}
function giftInit(){
  var tails=[$('gtl'),$('gtr')],pulls=[0,0],done=[false,false],TH=105,base=['rotate(9deg)','rotate(-9deg)'],lastSnd=0;
  function lidTease(){var l=$('glid');l.style.transition='transform .15s';l.style.transform='translateY('+(-(pulls[0]+pulls[1])/16)+'px)'}
  var spE=['✨','💗','🌸','⭐','💖','🌷'];
  var spT=setInterval(function(){
    if(gift.style.display==='none'){clearInterval(spT);return}
    if(document.hidden)return;
    var e=document.createElement('div');e.className='gsp';
    e.textContent=spE[Math.floor(Math.random()*spE.length)];
    e.style.left=rnd(2,94)+'%';e.style.fontSize=rnd(14,28)+'px';e.style.animationDuration=rnd(5,9)+'s';
    gift.appendChild(e);setTimeout(function(){e.remove()},9500);
  },450);
  function untie(i,t,dx){
    sfx('untie');try{navigator.vibrate&&navigator.vibrate(40)}catch(x){}
    t.style.transition='transform .8s ease-in,opacity .8s';
    t.style.transform='translate('+(dx+(i?60:-60))+'px,420px) rotate('+(i?70:-70)+'deg)';
    t.style.opacity='0';
    $('gbox').style.transform='';
    if(done[0]&&done[1])openGift();else $('ghint').textContent='¡Falta uno! 🎀';
  }
  tails.forEach(function(t,i){
    var sy=0,sx=0,drag=false;
    t.addEventListener('pointerdown',function(e){
      e.preventDefault();initMusic();
      try{t.setPointerCapture(e.pointerId)}catch(x){}
      drag=true;sy=e.clientY;sx=e.clientX;t.style.transition='none';t.style.animation='none';
    });
    t.addEventListener('pointermove',function(e){
      if(!drag||done[i])return;
      var dy=Math.max(0,e.clientY-sy),dx=(e.clientX-sx)*.5;
      pulls[i]=Math.min(dy,150);
      t.style.transform='translate('+dx+'px,'+pulls[i]+'px) '+base[i];
      var j=(pulls[0]+pulls[1])/40;
      $('gbox').style.transform='translate('+((Math.random()-.5)*j)+'px,'+((Math.random()-.5)*j)+'px) rotate('+((Math.random()-.5)*j*.4)+'deg)';
      lidTease();
      var now=performance.now();
      if(now-lastSnd>80){lastSnd=now;pullSound(Math.min(1,dy/TH))}
      if(pulls[i]>=TH){done[i]=true;drag=false;untie(i,t,dx)}
    });
    function end(){
      if(!drag)return;drag=false;
      if(!done[i]){
        pulls[i]=0;
        t.style.transition='transform .35s cubic-bezier(.3,1.6,.5,1)';t.style.transform=base[i];
        $('gbox').style.transform='';lidTease();
      }
    }
    t.addEventListener('pointerup',end);
    t.addEventListener('pointercancel',end);
  });
}
if((location.hash&&location.hash!=='#')||st('gift_seen')==='1'){gift.style.display='none'}else{giftInit()}
