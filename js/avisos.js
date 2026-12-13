// Avisos de "te toca" y "partida nueva" (gato, Conecta 4 y Batalla naval)
// Reglas:
//  - Si estás en cualquier juego (solo o en línea) no te llega ningún aviso.
//  - Solo se avisa desde el menú principal.
//  - No se repite un aviso de algo que ya viste dentro del juego.
//  - Ya no hay "revancha": quien quiere jugar otra vez pulsa "Nueva partida" y el otro recibe el aviso.
var note={k:null,dis:null,room:null,view:null,busy:false};
function noteHide(){$('gtnote').classList.remove('show')}
function noteSeen(room,row){st('note_seen_'+room,row&&row.updated_at||'')}
function noteMine(room,row){st('note_mine_'+room,row&&row.updated_at||'')}
function noteGames(){
  return [
    {room:GT_ROOM,name:'el gato',empty:'---------',view:'gt'},
    {room:C4_ROOM,name:'Conecta 4',empty:C4_E,view:'c4'},
    {room:NV_ROOM,name:'Batalla naval',empty:NV_E,view:'nv',mid:nvMid,anyTurn:true}
  ];
}
function notePending(row,me,G){
  var ua=row.updated_at||'';
  if(gtBaseWin(row.winner))return null;               // terminada: no hay nada pendiente
  if(st('note_seen_'+G.room)===ua)return null;       // ya lo viste dentro del juego
  var oth=me==='X'?'O':'X',on=oth==='X'?'Diego':'Yadii';
  if(row.board===G.empty){
    // partida nueva: avisar solo si la empezó el otro y a mí me toca (o es naval, donde ambos acomodan)
    var fresh=ua&&(Date.now()-new Date(ua).getTime())<6*3600*1000;
    if(fresh&&(G.anyTurn||row.turn===me)&&st('note_mine_'+G.room)!==ua)
      return {k:G.view+'|new|'+ua,room:G.room,view:G.view,msg:on+' empezó una partida nueva en '+G.name+' 💕',btn:'Jugar'};
    return null;
  }
  if(G.mid)return G.mid(row,me,on,oth,G);
  if(row.turn===me)return {k:G.view+'|t|'+row.board,room:G.room,view:G.view,msg:on+' ya jugó en '+G.name+', ¡te toca! '+GT_MARK[oth],btn:'Jugar'};
  return null;
}
function nvMid(row,me,on,oth,G){
  var s2=nvParse(row.board);if(!s2)return null;
  if(s2.phase==='S'){
    var othF=oth==='X'?s2.xf:s2.of,myF=me==='X'?s2.xf:s2.of;
    if(othF&&!myF)return {k:'nv|s|'+row.board,room:G.room,view:G.view,msg:on+' ya acomodó su flota, ¡acomoda la tuya! ⚓',btn:'Jugar'};
    return null;
  }
  if(row.turn!==me)return null;
  var fired=(s2.xs+s2.os).indexOf('x')>=0;
  return {k:'nv|t|'+row.board,room:G.room,view:G.view,msg:fired?on+' ya disparó en Batalla naval 💥, ¡te toca!':'¡Las dos flotas están listas! Te toca disparar 🎯',btn:'Jugar'};
}
// ---- estado de cada juego en línea, debajo de su nombre en el menú
var TILE_DEF='Diego vs Yadii 💕';
function tileText(row,me,G){
  var oth=me==='X'?'O':'X',on=oth==='X'?'Diego':'Yadii',w=gtBaseWin(row.winner);
  if(w){
    if(w==='D')return {t:'Empate 🤝 · ¿otra partida?'};
    return {t:(w===me?'Ganaste 🎉':'Ganó '+on)+' · ¿otra partida?'};
  }
  if(G.view==='nv'){
    var s=nvParse(row.board);if(!s)return null;
    if(s.phase==='S'){
      var myF=me==='X'?s.xf:s.of,otF=me==='X'?s.of:s.xf;
      if(!myF&&!otF)return {t:'Sin partida en juego'};
      if(!myF)return {t:'Acomoda tu flota ⚓',my:true};
      return {t:'Esperando a '+on+' ⚓'};
    }
    return row.turn===me?{t:'¡Tu turno! 🎯',my:true}:{t:'Turno de '+on+'…'};
  }
  if(row.board===G.empty)return {t:'Sin partida en juego'};
  return row.turn===me?{t:'¡Tu turno! '+GT_MARK[me],my:true}:{t:'Turno de '+on+'…'};
}
function tileStatus(rows,who){
  noteGames().forEach(function(G){
    var el=document.querySelector('[data-g="'+G.view+'"]'),sm=el&&el.querySelector('small');
    if(!el||!sm)return;
    var row=rows.filter(function(q){return q.id===G.room})[0],o=row?tileText(row,who,G):null;
    sm.textContent=o?o.t:TILE_DEF;
    el.classList.toggle('myturn',!!(o&&o.my));
  });
}
async function noteCheck(){
  // jugando algo (cualquier juego): ningún aviso
  if($('home').hidden){noteHide();return}
  var who=st('gato_who');
  if((who!=='X'&&who!=='O')||!gtClient()){noteHide();return}
  if(note.busy)return;
  note.busy=true;
  try{
    var games=noteGames();
    var r=await gtClient().from('games').select('*').in('id',games.map(function(G){return G.room}));
    if($('home').hidden){noteHide();return}          // entraste a jugar mientras cargaba
    var rows=r.data||[],pd=null;
    tileStatus(rows,who);
    for(var i=0;i<games.length&&!pd;i++){
      var G=games[i],row=rows.filter(function(q){return q.id===G.room})[0];
      if(row)pd=notePending(row,who,G);
    }
    if(!pd){noteHide();note.k=null;return}
    if(note.dis===pd.k){noteHide();return}
    note.room=pd.room;note.view=pd.view;
    $('gtnm').textContent=pd.msg;$('gtnb').textContent=pd.btn;
    $('gtnote').classList.add('show');
    if(note.k!==pd.k){
      note.k=pd.k;
      try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}
      if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){
        try{new Notification('Nuestro rinconcito 🌸',{body:pd.msg})}catch(e){}
      }
    }
  }catch(e){}finally{note.busy=false}
}
$('gtnb').onclick=function(){
  var view=note.view;noteHide();
  inApp=true;location.hash=view||'gt';
};
$('gtnx').onclick=function(){note.dis=note.k;noteHide()};
window.addEventListener('hashchange',function(){if($('home').hidden)noteHide()});
setInterval(function(){noteCheck()},6000);
$('gtbell').onclick=function(){
  if(!('Notification' in window)){$('gtstatus').textContent='Este navegador no permite avisos del sistema';return}
  Notification.requestPermission().then(function(pm){
    $('gtbell').textContent=pm==='granted'?'🔔 Avisos activados':'🔕 Avisos bloqueados';
  });
};
