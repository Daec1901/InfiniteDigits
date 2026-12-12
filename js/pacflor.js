// Pac-Flor
// ================= PAC-FLOR =================
var PW=15,PH=17,PS=21,pcv=$('pmc'),pcx=pcv.getContext('2d');
var PMAP=[
  "###############",
  "#o...........o#",
  "#.###.#.#.###.#",
  "#.............#",
  "#.#.#######.#.#",
  "#.#.........#.#",
  "#...###.###...#",
  "###.#.....#.###",
  "....#.#.#.#....",
  "###.#.....#.###",
  "#...###.###...#",
  "#.#.........#.#",
  "#.#.#######.#.#",
  "#.............#",
  "#.###.#.#.###.#",
  "#o...........o#",
  "###############"];
var DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
var pm={on:false,raf:null,last:0,map:null,dots:0,score:0,lives:3,lvl:1,pac:null,gh:[],next:null,face:[1,0],fr:0,combo:0,ready:0,freeze:false,time:0,lastChomp:0,best:+st('pm_best')||0};
$('pmb').textContent=pm.best;
function pmFree(x,y){if(y<0||y>=PH)return false;x=(x+PW)%PW;return PMAP[y][x]!=='#'}
function pmBuild(){
  pm.map=[];pm.dots=0;
  for(var y=0;y<PH;y++){
    pm.map.push([]);
    for(var x=0;x<PW;x++){
      var c=PMAP[y][x],v=c==='.'?1:(c==='o'?2:0);
      if(y>=7&&y<=9&&x>=5&&x<=9)v=0;
      if(y===13&&x===7)v=0;
      if(v)pm.dots++;
      pm.map[y].push(v);
    }
  }
}
function pmPlace(){
  pm.pac={tx:7,ty:13,dx:0,dy:0,t:0};pm.dying=0;pm.dyT=0;pm.next=null;pm.face=[1,0];pm.fr=0;pm.combo=0;
  var st0=[[6,7],[8,7],[6,9],[8,9]],em=['🐝','🦋','🐞','🐛'];
  pm.gh=st0.map(function(s,i){return {i:i,tx:s[0],ty:s[1],dx:0,dy:0,t:0,mode:'n',out:false,wait:1+i*2.2,ch:em[i],rnd:[.1,.25,.4,.3][i]}});
  pm.ready=1.6;
}
function pmInfo(){
  $('pms').textContent=pm.score;$('pmn').textContent=pm.lvl;
  $('pml').textContent=pm.lives>0?'❤️'.repeat(pm.lives):'—';
}
function pmReset(){pmStop();pm.score=0;pm.lives=3;pm.lvl=1;pm.freeze=false;pmBuild();pmPlace();pm.ready=0;pmInfo();pmDraw('Toca Jugar')}
function pmStart(){pmReset();pm.ready=1.6;pm.on=true;pm.last=performance.now();$('pmr').textContent='Reiniciar';pm.raf=requestAnimationFrame(pmLoop)}
function pmStop(){pm.on=false;if(pm.raf){cancelAnimationFrame(pm.raf);pm.raf=null}}
function pmEnd(text){
  pmStop();
  if(pm.score>pm.best){pm.best=pm.score;st('pm_best',String(pm.score));$('pmb').textContent=pm.score}
  $('pmr').textContent='Jugar otra vez';
  pmDraw(text);
}
function pmBfs(tx,ty){
  var d=[];for(var y=0;y<PH;y++)d.push(new Array(PW).fill(999));
  var q=[[tx,ty]];d[ty][tx]=0;
  for(var i=0;i<q.length;i++){
    var c=q[i];
    DIRS.forEach(function(v){
      var nx=(c[0]+v[0]+PW)%PW,ny=c[1]+v[1];
      if(ny>=0&&ny<PH&&PMAP[ny][nx]!=='#'&&d[ny][nx]===999){d[ny][nx]=d[c[1]][c[0]]+1;q.push([nx,ny])}
    });
  }
  return d;
}
function pmStep(e,dt,sp,decide){
  if(e.dx===0&&e.dy===0){decide(e);if(e.dx===0&&e.dy===0)return}
  e.t+=sp*dt;
  while(e.t>=1){
    e.t-=1;e.tx=(e.tx+e.dx+PW)%PW;e.ty+=e.dy;
    decide(e);
    if(e.dx===0&&e.dy===0){e.t=0;break}
  }
}
function pacDecide(e){
  var v=pm.map[e.ty][e.tx];
  if(v){
    pm.map[e.ty][e.tx]=0;pm.dots--;
    if(v===1){
      pm.score+=10;
      var nw=performance.now();
      if(nw-pm.lastChomp>110){sfx('chomp');pm.lastChomp=nw}
    }else{
      pm.score+=50;pm.fr=Math.max(3,6-(pm.lvl-1)*.5);pm.combo=0;sfx('power');
      pm.gh.forEach(function(g){if(g.mode==='n')g.mode='f'});
    }
    pmInfo();
    if(pm.dots<=0){pmWin();return}
  }
  var nd=pm.next;
  if(nd&&pmFree(e.tx+nd[0],e.ty+nd[1])){e.dx=nd[0];e.dy=nd[1];return}
  if((e.dx||e.dy)&&pmFree(e.tx+e.dx,e.ty+e.dy))return;
  e.dx=0;e.dy=0;
}
function ghostTarget(g){
  var p=pm.pac;
  if(g.mode==='e')return {x:7,y:8};
  if(!g.out)return {x:7,y:6};
  if(g.i===1){var ax=p.tx+3*pm.face[0],ay=p.ty+3*pm.face[1];if(pmFree(ax,ay))return {x:(ax+PW)%PW,y:ay}}
  if(g.i===2&&Math.abs(g.tx-p.tx)+Math.abs(g.ty-p.ty)<5)return {x:13,y:15};
  if(g.i===3&&Math.abs(g.tx-p.tx)+Math.abs(g.ty-p.ty)<6)return {x:1,y:15};
  return {x:p.tx,y:p.ty};
}
function ghostDecide(g){
  if(g.mode==='e'&&g.tx===7&&g.ty===8){g.mode=pm.fr>0?'f':'n';g.out=false;g.wait=1.2;g.dx=0;g.dy=0;return}
  if(g.ty<=6&&g.mode!=='e')g.out=true;
  var opts=[],mv=(g.dx||g.dy);
  DIRS.forEach(function(d){
    if(mv&&d[0]===-g.dx&&d[1]===-g.dy)return;
    if(pmFree(g.tx+d[0],g.ty+d[1]))opts.push(d);
  });
  if(!opts.length)opts=[[-g.dx,-g.dy]];
  var pick;
  if(g.mode==='f'||(g.mode==='n'&&g.out&&Math.random()<g.rnd)){pick=opts[Math.floor(Math.random()*opts.length)]}
  else{
    var tg=ghostTarget(g),dist=pmBfs(tg.x,tg.y),bd=9999;
    opts.forEach(function(d){
      var nx=(g.tx+d[0]+PW)%PW,ny=g.ty+d[1],v=dist[ny][nx];
      if(v<bd){bd=v;pick=d}
    });
  }
  g.dx=pick[0];g.dy=pick[1];
}
function pmWin(){
  pm.freeze=true;boom();
  setTimeout(function(){
    clearBoom();
    if(!pm.on)return;
    pm.lvl++;pmBuild();pmPlace();pmInfo();pm.freeze=false;
  },2000);
}
function pmHit(){
  pm.lives--;pmInfo();
  try{navigator.vibrate&&navigator.vibrate(pm.lives>0?120:[100,60,200])}catch(e){}
  pm.dying=1.5;pm.dyT=0;pm.next=null;sfx('pdie');
  return true;
}
function pmLoop(now){
  if(!pm.on)return;
  var dt=Math.min((now-pm.last)/1000,.04);pm.last=now;pm.time+=dt;
  if(pm.dying>0){
    pm.dying-=dt;pm.dyT+=dt;pmDraw();
    if(pm.dying<=0){
      if(pm.lives<=0){sfx('over');pmEnd('¡Te atraparon! '+pm.score+' 🌸');return}
      pmPlace();
    }
    pm.raf=requestAnimationFrame(pmLoop);return;
  }
  if(pm.freeze){pmDraw();pm.raf=requestAnimationFrame(pmLoop);return}
  if(pm.ready>0){pm.ready-=dt;pmDraw('¡Listos!');pm.raf=requestAnimationFrame(pmLoop);return}
  var ps=Math.min(5,3.8+.15*(pm.lvl-1)),gs=Math.min(4.4,3.1+.15*(pm.lvl-1));
  pmStep(pm.pac,dt,ps,pacDecide);
  if(pm.pac.dx||pm.pac.dy)pm.face=[pm.pac.dx,pm.pac.dy];
  if(pm.fr>0){pm.fr-=dt;if(pm.fr<=0)pm.gh.forEach(function(g){if(g.mode==='f')g.mode='n'})}
  for(var i=0;i<pm.gh.length;i++){
    var g=pm.gh[i];
    if(g.wait>0){g.wait-=dt;continue}
    pmStep(g,dt,g.mode==='e'?7:(g.mode==='f'?gs*.6:gs),ghostDecide);
  }
  var pp=[pm.pac.tx+pm.pac.dx*pm.pac.t,pm.pac.ty+pm.pac.dy*pm.pac.t];
  for(var j=0;j<pm.gh.length;j++){
    var h2=pm.gh[j];
    if(h2.wait>0||h2.mode==='e')continue;
    var gp=[h2.tx+h2.dx*h2.t,h2.ty+h2.dy*h2.t];
    if(Math.abs(gp[0]-pp[0])+Math.abs(gp[1]-pp[1])<.7){
      if(h2.mode==='f'){
        h2.mode='e';pm.combo++;pm.score+=100*Math.pow(2,pm.combo);pmInfo();sfx('eatg');
      }else{
        if(!pmHit())return;
        break;
      }
    }
  }
  pmDraw();
  pm.raf=requestAnimationFrame(pmLoop);
}
function pmDraw(text){
  pcx.fillStyle='#2b0f1c';pcx.fillRect(0,0,315,357);
  pcx.textAlign='center';pcx.textBaseline='middle';
  for(var y=0;y<PH;y++)for(var x=0;x<PW;x++){
    if(PMAP[y][x]==='#'){
      pcx.fillStyle='#b0306f';
      if(pcx.roundRect){pcx.beginPath();pcx.roundRect(x*PS+1,y*PS+1,PS-2,PS-2,6);pcx.fill()}
      else pcx.fillRect(x*PS+1,y*PS+1,PS-2,PS-2);
    }else if(pm.map){
      var v=pm.map[y][x];
      if(v===1){pcx.fillStyle='#ffe4ec';pcx.beginPath();pcx.arc(x*PS+PS/2,y*PS+PS/2,2.2,0,6.3);pcx.fill()}
      else if(v===2){pcx.fillStyle='#000';pcx.font=Math.round(17+2*Math.sin(pm.time*8))+'px serif';pcx.fillText('🌸',x*PS+PS/2,y*PS+PS/2+1)}
    }
  }
  function wp(e){var q=e.tx+e.dx*e.t;return [((q%PW)+PW)%PW*PS+PS/2,(e.ty+e.dy*e.t)*PS+PS/2]}
  if(pm.pac){
    var c=wp(pm.pac),dyg=pm.dying>0,ang=dyg?-Math.PI/2:Math.atan2(pm.face[1],pm.face[0]),mo=dyg?Math.min(3.2,pm.dyT*3.2):((pm.pac.dx||pm.pac.dy)?.08+.3*Math.abs(Math.sin(pm.time*14)):.15);
    if(mo<3.1){pcx.fillStyle='#facc15';pcx.beginPath();pcx.moveTo(c[0],c[1]);
    pcx.arc(c[0],c[1],PS*.46,ang+mo,ang+6.283-mo);pcx.closePath();pcx.fill();
    pcx.fillStyle='#2b0f1c';pcx.beginPath();pcx.arc(c[0]+Math.cos(ang-1.1)*5,c[1]+Math.sin(ang-1.1)*5,1.8,0,6.3);pcx.fill();}
  }
  pm.gh.forEach(function(g){
    if(pm.dying>0)return;
    var q=wp(g),ch=g.ch;
    if(g.mode==='e')ch='👀';
    else if(g.mode==='f')ch=(pm.fr<1.5&&Math.floor(pm.time*6)%2)?g.ch:'😱';
    pcx.fillStyle='#000';pcx.font='19px serif';pcx.fillText(ch,q[0],q[1]+1);
  });
  if(text){
    pcx.fillStyle='rgba(0,0,0,.55)';pcx.fillRect(0,150,315,60);
    pcx.fillStyle='#fff';pcx.font='bold 22px Georgia,serif';pcx.fillText(text,157,181);
  }
}
function pmTurn(c){
  if(!pm.on)return;
  var nd={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}[c];if(!nd)return;
  pm.next=nd;
  var e=pm.pac;
  if(pm.ready<=0&&!pm.freeze&&(e.dx||e.dy)&&nd[0]===-e.dx&&nd[1]===-e.dy){
    e.tx=(e.tx+e.dx+PW)%PW;e.ty+=e.dy;e.t=1-e.t;e.dx=-e.dx;e.dy=-e.dy;
  }
}
document.querySelectorAll('[data-pm]').forEach(function(b){b.addEventListener('pointerdown',function(e){e.preventDefault();pmTurn(b.dataset.pm)})});
document.addEventListener('keydown',function(e){
  if($('v-pm').hidden)return;
  var k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'}[e.key];
  if(k){e.preventDefault();pmTurn(k)}
});
var pmx=0,pmy=0;
pcv.addEventListener('pointerdown',function(e){e.preventDefault();pmx=e.clientX;pmy=e.clientY});
pcv.addEventListener('pointerup',function(e){
  var dx=e.clientX-pmx,dy=e.clientY-pmy;
  if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
  pmTurn(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));
});
$('pmr').onclick=pmStart;
