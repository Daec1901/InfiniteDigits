// Snake
// ================= SNAKE =================
var cv=$('sn'),cx=cv.getContext('2d'),G=16,CS=20;
var snake,dir,nd,food,fch,score,timer=null,alive=false,snBest=+st('sn_best')||0;
$('snb').textContent=snBest;
function snReset(){
  snStop();
  snake=[{x:8,y:8},{x:7,y:8},{x:6,y:8}];dir=nd={x:1,y:0};score=0;alive=false;
  $('sns').textContent=0;placeFood();snDraw('Toca Jugar');
}
function placeFood(){
  do{food={x:Math.floor(Math.random()*G),y:Math.floor(Math.random()*G)}}
  while(snake.some(function(s){return s.x===food.x&&s.y===food.y}));
  fch=E[Math.floor(Math.random()*E.length)];
}
function snStart(){snReset();alive=true;$('snr').textContent='Reiniciar';timer=setInterval(snTick,230);snDraw()}
function snStop(){if(timer){clearInterval(timer);timer=null}alive=false}
function snTick(){
  dir=nd;
  var h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
  if(h.x<0||h.y<0||h.x>=G||h.y>=G||snake.some(function(s){return s.x===h.x&&s.y===h.y})){
    snStop();sfx('hit');setTimeout(function(){sfx('over')},300);
    if(score>snBest){snBest=score;st('sn_best',String(score));$('snb').textContent=score}
    try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}
    snDraw('¡Ay! '+score+' flores 🌸');$('snr').textContent='Jugar otra vez';return;
  }
  snake.unshift(h);
  if(h.x===food.x&&h.y===food.y){score++;$('sns').textContent=score;placeFood();sfx('coin');try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}}
  else snake.pop();
  snDraw();
}
function snDraw(text){
  var dark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
  cx.clearRect(0,0,320,320);
  cx.fillStyle=dark?'#2f1520':'#fff0f3';cx.fillRect(0,0,320,320);
  cx.fillStyle=dark?'#3a1a28':'#ffe4ec';
  for(var i=0;i<G;i++)for(var j=0;j<G;j++)if((i+j)%2===0)cx.fillRect(i*CS,j*CS,CS,CS);
  cx.textAlign='center';cx.textBaseline='middle';
  cx.font='17px serif';cx.fillText(fch,food.x*CS+CS/2,food.y*CS+CS/2+1);
  snake.forEach(function(s,i){
    cx.fillStyle=i===0?'#be123c':'#fb7185';
    cx.beginPath();cx.roundRect?cx.roundRect(s.x*CS+1,s.y*CS+1,CS-2,CS-2,6):cx.rect(s.x*CS+1,s.y*CS+1,CS-2,CS-2);cx.fill();
  });
  if(text){
    cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(0,125,320,70);
    cx.fillStyle='#fff';cx.font='bold 24px Georgia,serif';cx.fillText(text,160,160);
  }
}
function turn(c){
  var m={U:{x:0,y:-1},D:{x:0,y:1},L:{x:-1,y:0},R:{x:1,y:0}}[c];
  if(!m)return;
  if(!alive){snStart()}
  if(m.x===-dir.x&&m.y===-dir.y)return;
  nd=m;
}
document.querySelectorAll('[data-d]').forEach(function(b){
  b.addEventListener('pointerdown',function(e){e.preventDefault();turn(b.dataset.d)});
});
document.addEventListener('keydown',function(e){
  if($('v-sn').hidden)return;
  var k={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',w:'U',s:'D',a:'L',d:'R'}[e.key];
  if(k){e.preventDefault();turn(k)}
});
var tx=0,ty=0;
cv.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
cv.addEventListener('touchend',function(e){
  var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;
  if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
  turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));
},{passive:true});
  $('snr').onclick=snStart;
