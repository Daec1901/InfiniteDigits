// Rompecabezas
// ================= ROMPECABEZAS (varios niveles) =================
var N=3,pzInit=false,pzGen=0,pzImg=null,arr=[],pzMoves=0,pzTotal=0,pzDone=false,pzMode='adv',pzLock=true,pzPrev=false,pzOnWin=null;
function defaultImg(){
  var c=document.createElement('canvas');c.width=c.height=600;
  var x=c.getContext('2d');
  var g=x.createLinearGradient(0,0,600,600);g.addColorStop(0,'#fecdd3');g.addColorStop(1,'#fde68a');
  x.fillStyle=g;x.fillRect(0,0,600,600);
  x.textAlign='center';x.textBaseline='middle';
  var pos=[[90,90],[300,70],[510,100],[70,300],[530,300],[100,510],[300,530],[510,510],[190,190],[410,190],[190,410],[410,410]];
  pos.forEach(function(p,i){x.font='70px serif';x.fillText(E[i%E.length],p[0],p[1])});
  x.font='190px serif';x.fillText('💖',300,290);
  x.font='bold 54px Georgia,serif';x.fillStyle='#9f1239';x.fillText('Te quiero',300,455);
  return c.toDataURL('image/jpeg',.9);
}
var PZM=[
  {id:'adv',e:'🌸',t:'Aventura',s:'2 rondas'},
  {id:'z3',n:3,e:'🌱',t:'Fácil',s:'3×3'},
  {id:'z4',n:4,e:'🌷',t:'Clásico',s:'4×4'},
  {id:'z5',n:5,e:'🌻',t:'Retador',s:'5×5'}
];
var PZP=[
  {id:'ph1',e:'💑',t:'Nuestra foto 1',s:'4×4'},
  {id:'ph2',e:'💞',t:'Nuestra foto 2',s:'4×4'},
  {id:'cam',e:'📸',t:'Tomar foto',s:'Con la cámara'},
  {id:'gal',e:'🖼️',t:'Galería',s:'Elegir una foto'}
];
function pzKey(id){return 'pz_best_'+id}
function buildPzModes(){
  var box=$('pzmodes');box.textContent='';
  function tile(m,showBest){
    var b=document.createElement('button');b.className='tile';
    var best=showBest?st(pzKey(m.id)):null;
    b.innerHTML='<span class="e"></span><b></b><small></small>';
    b.querySelector('.e').textContent=m.e;
    b.querySelector('b').textContent=m.t;
    b.querySelector('small').textContent=m.s+(best?' · Mejor: '+best:'');
    b.onclick=function(){
      if(m.id==='cam')$('filecam').click();
      else if(m.id==='gal')$('file').click();
      else pzRun(m.id);
    };
    box.appendChild(b);
  }
  PZM.forEach(function(m){tile(m,true)});
  var hd=document.createElement('div');hd.style.cssText='grid-column:1/-1;font-weight:700;margin-top:6px';hd.textContent='Con fotos 📷';box.appendChild(hd);
  PZP.forEach(function(m){tile(m,m.id.indexOf('ph')===0)});
}
function pzHideOv(){['pzwow','pzend','pzpeek','mmcd'].forEach(function(i){$(i).classList.remove('show')})}
function pzStart(){pzInit=true;pzReset()}
function pzReset(){
  pzGen++;pzMoves=0;pzTotal=0;pzDone=false;pzLock=true;clearBoom();pzHideOv();
  $('pzh').textContent='Rompecabezas 🧩';$('pzinfo').textContent='';
  $('pz').hidden=true;$('pz').textContent='';$('pzctl').hidden=true;$('pzpanel').hidden=false;
  buildPzModes();
}
function pzLeave(){pzInit=false;pzGen++;clearBoom();pzHideOv()}
function pzCountdown(gen,done){
  var el=$('mmcd'),seq=['3','2','1','¡Vamos!'],i=0;
  el.classList.add('show');
  (function step(){
    if(gen!==pzGen){el.classList.remove('show');return}
    el.textContent=seq[i];sfx(i<3?'tick':'go');
    el.style.animation='none';void el.offsetWidth;el.style.animation='cdpop .8s ease-out';
    i++;
    if(i<seq.length)setTimeout(step,900);
    else setTimeout(function(){el.classList.remove('show');if(gen===pzGen)done()},800);
  })();
}
function pzInfo(){$('pzinfo').innerHTML='Movimientos: <span id="pzn">'+pzMoves+'</span>'}
function pzShuffle(){
  arr=[];for(var i=0;i<N*N;i++)arr.push(i);
  var e=N*N-1,steps=N*N*40;
  for(var k=0;k<steps;k++){
    var r=Math.floor(e/N),c=e%N,opts=[];
    if(r>0)opts.push(e-N);if(r<N-1)opts.push(e+N);if(c>0)opts.push(e-1);if(c<N-1)opts.push(e+1);
    var m=opts[Math.floor(Math.random()*opts.length)];
    arr[e]=arr[m];arr[m]=N*N-1;e=m;
  }
  if(arr.every(function(v,i){return v===i}))return pzShuffle();
  pzPrev=false;
}
function pzDraw(){
  var b=$('pz');b.textContent='';
  b.style.gridTemplateColumns='repeat('+N+',1fr)';
  arr.forEach(function(v,i){
    var d=document.createElement('div');d.className='pc';
    if(v===N*N-1&&!pzDone&&!pzPrev)d.classList.add('empty');
    else{
      d.style.backgroundImage='url('+pzImg+')';
      d.style.backgroundSize=(N*100)+'% '+(N*100)+'%';
      d.style.backgroundPosition=((v%N)/(N-1)*100)+'% '+(Math.floor(v/N)/(N-1)*100)+'%';
    }
    d.onclick=function(){pzMove(i)};
    b.appendChild(d);
  });
}
function pzRound(img,n,onWin){
  var gen=pzGen;N=n;pzImg=img;pzMoves=0;pzDone=false;pzLock=true;pzPrev=true;pzOnWin=onWin;
  arr=[];for(var i=0;i<N*N;i++)arr.push(i);
  $('pz').hidden=false;$('pzctl').hidden=true;
  $('pzinfo').textContent='¡Mira bien la imagen! 👀';
  pzDraw();
  pzCountdown(gen,function(){
    pzShuffle();pzLock=false;
    $('pzctl').hidden=false;pzInfo();pzDraw();
  });
}
function pzMove(i){
  if(pzDone||pzLock)return;
  var e=arr.indexOf(N*N-1),r=Math.floor(i/N),c=i%N,er=Math.floor(e/N),ec=e%N;
  if(Math.abs(r-er)+Math.abs(c-ec)!==1)return;
  arr[e]=arr[i];arr[i]=N*N-1;pzMoves++;pzInfo();sfx(arr[e]===e?'ok':'mv');
  try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}
  if(arr.every(function(v,k){return v===k})){
    pzDone=true;pzLock=true;
    var g=pzGen;boom();
    setTimeout(function(){if(g===pzGen&&pzOnWin)pzOnWin()},2000);
  }
  pzDraw();
}
function pzFinish(){
  var key=pzKey(pzMode),best=+st(key)||9999,rec=pzTotal<best;
  if(rec)st(key,String(pzTotal));
  $('pztot').textContent=pzTotal;
  $('pzrec').textContent=rec?'🏆 ¡Nuevo récord!':'';
  $('pzpic').src=pzImg;
  $('pzend').classList.add('show');
}
function pzRun(id){
  pzGen++;pzTotal=0;pzMode=id;clearBoom();pzHideOv();
  $('pzpanel').hidden=true;
  if(id==='adv'){
    $('pzh').textContent='Ronda 1 🌸';
    pzRound(defaultImg(),3,function(){pzTotal+=pzMoves;$('pzwow').classList.add('show')});
  }else{
    $('pzh').textContent='Rompecabezas 🧩';
    var img=(id==='ph1'||id==='ph2'||id==='phc')?PHOTO[id]:defaultImg();
    var mm=PZM.filter(function(x){return x.id===id})[0];
    pzRound(img,(mm&&mm.n)?mm.n:4,function(){pzTotal+=pzMoves;pzFinish()});
  }
}
$('pzgo').onclick=function(){
  $('pzwow').classList.remove('show');clearBoom();
  $('pzh').textContent='Ronda 2 💗';
  pzRound(PHOTO.ph1,4,function(){pzTotal+=pzMoves;pzFinish()});
};
$('pzr').onclick=function(){pzRun(pzMode)};
$('pzpk').onclick=function(){
  if(!pzImg)return;
  $('pzpk2').src=pzImg;$('pzpeek').classList.add('show');
  setTimeout(function(){$('pzpeek').classList.remove('show')},2500);
};
$('pzpeek').onclick=function(){$('pzpeek').classList.remove('show')};
$('pzagain').onclick=function(){pzRun(pzMode)};
$('pzchg').onclick=function(){pzReset()};
$('pzmenu').onclick=function(){$('pzend').classList.remove('show');document.querySelector('#v-pz [data-back]').click()};
function pzLoadFile(){
  var f=this.files&&this.files[0];if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    var im=new Image();
    im.onload=function(){
      var c=document.createElement('canvas');c.width=c.height=600;
      var s=Math.min(im.width,im.height),sx=(im.width-s)/2,sy=(im.height-s)*0.25;
      c.getContext('2d').drawImage(im,sx,sy,s,s,0,0,600,600);
      PHOTO.phc=c.toDataURL('image/jpeg',.88);pzRun('phc');
    };
    im.src=rd.result;
  };
  rd.readAsDataURL(f);this.value='';
}
$('file').onchange=pzLoadFile;
$('filecam').onchange=pzLoadFile;
