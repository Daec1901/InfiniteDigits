// Memorama
// ================= MEMORAMA (varios tamaños) =================
var E2=['💖','💌','🦋','✨','🍓','🌙','🐝','🍀','🧸','🌈'];
var POOL=['🌸','🌷','🌹','🌻','🌼','💐','🌺','🪷','💖','💌','🦋','✨','🍓','🌙','🐝','🍀','🧸','🌈','🐱','🐶','🐰','🦊','🐼','🐨','🐧','🦄','🍒','🍑','🍉','🍋','🍩','🧁','🍪','☕','🎈','🎀','⭐','🌴','🐢','🐞','🌵','🍄','🎵','🚀'];
var MODES=[
  {id:'adv',e:'🌸',t:'Aventura',s:'2 rondas'},
  {id:'3x4',c:3,r:4,p:3500,e:'🌱',t:'Fácil',s:'3×4'},
  {id:'4x4',c:4,r:4,p:4500,e:'🌷',t:'Clásico',s:'4×4'},
  {id:'5x5',c:5,r:5,p:6500,e:'🌻',t:'Retador',s:'5×5'},
  {id:'6x6',c:6,r:6,p:9000,e:'🔥',t:'Experta',s:'6×6'}
];
var mmInit=false,mmGen=0,mmTotal=0,mmMode='adv',mmPhoto=null;
function modeOf(id){return MODES.filter(function(m){return m.id===id})[0]}
function bestKey(id){return id==='adv'?'mm_best':'mm_best_'+id}
function shuffle(a){return a.slice().sort(function(){return Math.random()-.5})}
function mmInfoHtml(){return 'Intentos: <span id="mmn">'+mmTotal+'</span>'}
function clearBoom(){document.querySelectorAll('.b').forEach(function(x){x.remove()})}
function mmHideOv(){['mmwow','mmend','mmcd'].forEach(function(i){$(i).classList.remove('show')})}
function buildModes(){
  var box=$('mmmodes');box.textContent='';
  MODES.forEach(function(m){
    var b=document.createElement('button');b.className='tile';
    var best=st(bestKey(m.id));
    b.innerHTML='<span class="e"></span><b></b><small></small>';
    b.querySelector('.e').textContent=m.e;
    b.querySelector('b').textContent=m.t;
    b.querySelector('small').textContent=m.s+(best?' · Mejor: '+best:'');
    b.onclick=function(){runMode(m.id)};
    box.appendChild(b);
  });
}
function mmStart(){mmInit=true;mmReset()}
function mmReset(){
  mmGen++;mmTotal=0;clearBoom();mmHideOv();
  $('mmh').textContent='Memorama 🌷';$('mminfo').textContent='';
  $('mm').hidden=true;$('mm').textContent='';$('mmpanel').hidden=false;
  buildModes();
}
function mmLeave(){mmInit=false;mmGen++;clearBoom();mmHideOv()}
function boom(){
  sfx('win');
  for(var i=0;i<130;i++){
    var d=document.createElement('div');d.className='b';
    d.textContent=E[Math.floor(Math.random()*E.length)];
    d.style.setProperty('--dx',rnd(-window.innerWidth/2,window.innerWidth/2)*0.96+'px');
    d.style.setProperty('--dy',rnd(-window.innerHeight/2,window.innerHeight/2)*0.96+'px');
    d.style.setProperty('--s',rnd(.6,2));
    d.style.setProperty('--r',rnd(-40,40)+'deg');
    d.style.animationDelay=rnd(0,.5)+'s';
    document.body.appendChild(d);
  }
  try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}
}
function mmCountdown(gen,done){
  var el=$('mmcd'),seq=['3','2','1','¡Vamos!'],i=0;
  el.classList.add('show');
  (function step(){
    if(gen!==mmGen){el.classList.remove('show');return}
    el.textContent=seq[i];sfx(i<3?'tick':'go');
    el.style.animation='none';void el.offsetWidth;el.style.animation='cdpop .8s ease-out';
    i++;
    if(i<seq.length)setTimeout(step,900);
    else setTimeout(function(){el.classList.remove('show');if(gen===mmGen)done()},800);
  })();
}
function mmPlay(set,cols,rows,previewMs,onWin,free){
  var gen=mmGen,board=$('mm'),info=$('mminfo');
  board.hidden=false;board.textContent='';
  board.dataset.c=cols;board.style.setProperty('--cols',cols);board.style.setProperty('--rows',rows);
  var first=null,lock=true,pairs=0;
  var deck=shuffle(set.concat(set));
  if(free)deck.splice(Math.floor(deck.length/2),0,'FREE');
  deck.forEach(function(ch){
    var b=document.createElement('button');b.className='c';b.setAttribute('aria-label','carta');
    b.innerHTML='<div class="in"><div class="fc bk">💗</div><div class="fc fr"></div></div>';
    if(ch==='FREE'){
      b.querySelector('.fr').textContent='💖';b.classList.add('ok','free');b.dataset.f='FREE';
      board.appendChild(b);return;
    }
    var fr=b.querySelector('.fr');
    if(ch.indexOf('P:')===0){
      var pi=+ch.slice(2);
      fr.style.backgroundImage='url('+mmPhoto+')';fr.style.backgroundSize='300% 300%';fr.style.backgroundRepeat='no-repeat';
      fr.style.backgroundPosition=((pi%3)/2*100)+'% '+(Math.floor(pi/3)/2*100)+'%';
    }else fr.textContent=ch;
    b.dataset.f=ch;
    b.onclick=function(){
      if(lock||b.classList.contains('open')||b.classList.contains('ok'))return;
      b.classList.add('open');sfx('flip');
      if(!first){first=b;return}
      mmTotal++;$('mmn').textContent=mmTotal;
      var a=first;first=null;
      if(a.dataset.f===b.dataset.f){
        a.classList.replace('open','ok');b.classList.replace('open','ok');
        try{navigator.vibrate&&navigator.vibrate(40)}catch(x){}
        setTimeout(function(){sfx('match')},350);
        if(++pairs===set.length){lock=true;setTimeout(function(){if(gen===mmGen)onWin()},900)}
      }else{
        lock=true;setTimeout(function(){sfx('miss')},450);
        setTimeout(function(){a.classList.remove('open');b.classList.remove('open');lock=false},800);
      }
    };
    board.appendChild(b);
  });
  info.innerHTML=mmInfoHtml();
  var cards=board.querySelectorAll('.c');
  return function(){
    mmCountdown(gen,function(){
      info.textContent='¡Memoriza dónde está cada una! 👀';
      cards.forEach(function(c){c.classList.add('open')});
      setTimeout(function(){
        if(gen!==mmGen)return;
        cards.forEach(function(c){c.classList.remove('open')});
        info.innerHTML=mmInfoHtml();
        setTimeout(function(){lock=false},500);
      },previewMs);
    });
  };
}
function mmFinish(){
  var key=bestKey(mmMode),best=+st(key)||999,rec=mmTotal<best;
  if(rec)st(key,String(mmTotal));
  $('mmtot').textContent=mmTotal;
  $('mmrec').textContent=rec?'🏆 ¡Nuevo récord!':'';
  var pic=$('mmpic');
  if(mmMode.indexOf('ph')===0&&PHOTO[mmMode]){pic.src=PHOTO[mmMode];pic.hidden=false}else pic.hidden=true;
  $('mmend').classList.add('show');
}
function runMode(id){
  mmGen++;mmTotal=0;mmMode=id;clearBoom();mmHideOv();
  $('mmpanel').hidden=true;$('mm').textContent='';
  if(id.indexOf('ph')===0){
    mmPhoto=PHOTO[id];
    $('mmh').textContent='Memorama 📷';
    var ps=[];for(var q=0;q<9;q++)ps.push('P:'+q);
    mmPlay(ps,3,6,8000,function(){
      var g=mmGen;boom();
      setTimeout(function(){if(g===mmGen)mmFinish()},2000);
    },false)();
  }else if(id==='adv'){
    $('mmh').textContent='Ronda 1 🌸';
    mmPlay(E,4,4,4000,function(){
      var g=mmGen;boom();
      setTimeout(function(){if(g===mmGen)$('mmwow').classList.add('show')},2200);
    })();
  }else{
    var m=modeOf(id),n=Math.floor(m.c*m.r/2);
    $('mmh').textContent='Memorama '+m.s;
    mmPlay(shuffle(POOL).slice(0,n),m.c,m.r,m.p,function(){
      var g=mmGen;boom();
      setTimeout(function(){if(g===mmGen)mmFinish()},2000);
    },(m.c*m.r)%2===1)();
  }
}
$('mmgo').onclick=function(){
  $('mmwow').classList.remove('show');clearBoom();
  $('mmh').textContent='Ronda 2 💗';
  mmPlay(E2,4,5,5500,function(){
    var g=mmGen;boom();
    setTimeout(function(){if(g===mmGen)mmFinish()},2000);
  })();
};
function loadCustom(f){
  if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    var im=new Image();
    im.onload=function(){
      var c=document.createElement('canvas');c.width=c.height=600;
      var s=Math.min(im.width,im.height),sx=(im.width-s)/2,sy=(im.height-s)*0.25;
      c.getContext('2d').drawImage(im,sx,sy,s,s,0,0,600,600);
      PHOTO.phc=c.toDataURL('image/jpeg',.85);runMode('phc');
    };
    im.src=rd.result;
  };
  rd.readAsDataURL(f);
}
$('mmcam').onchange=function(){loadCustom(this.files&&this.files[0]);this.value=''};
$('mmgal').onchange=function(){loadCustom(this.files&&this.files[0]);this.value=''};
$('mmagain').onclick=function(){runMode(mmMode)};
$('mmchg').onclick=function(){mmReset()};
$('mmmenu').onclick=function(){$('mmend').classList.remove('show');document.querySelector('#v-mm [data-back]').click()};
