// Avisos de revancha / te toca (gato, Conecta 4 y Batalla naval)
// ================= AVISOS (revancha / te toca) =================
var note={k:null,dis:null,type:null,busy:false,room:null,view:null};
function noteHide(){$('gtnote').classList.remove('show')}
function noteGames(){
  return [
    {room:GT_ROOM,name:'el gato',empty:'---------',view:'gt'},
    {room:C4_ROOM,name:'Conecta 4',empty:C4_E,view:'c4'},
    {room:NV_ROOM,name:'Batalla naval',empty:NV_E,view:'nv',mid:nvMid}
  ];
}
function notePending(row,me,G){
  var raw=row.winner||'',w=gtBaseWin(row.winner),oth=me==='X'?'O':'X',on=oth==='X'?'Diego':'Yadii';
  if(w){
    if(raw.indexOf('|R'+oth)>=0&&raw.indexOf('|R'+me)<0)return {k:G.view+'|re|'+raw+'|'+row.x_wins+row.o_wins+row.draws,type:'re',room:G.room,view:G.view,msg:on+' te pidió la revancha en '+G.name+' 💕',btn:'Aceptar'};
    return null;
  }
  if(G.mid)return G.mid(row,me,on,oth,G);
  if(row.turn===me&&row.board!==G.empty)return {k:G.view+'|t|'+row.board,type:'turn',room:G.room,view:G.view,msg:on+' ya jugó en '+G.name+', ¡te toca! '+GT_MARK[oth],btn:'Jugar'};
  return null;
}
function nvMid(row,me,on,oth,G){
  var s2=nvParse(row.board);if(!s2)return null;
  if(s2.phase==='S'){
    var othF=oth==='X'?s2.xf:s2.of,myF=me==='X'?s2.xf:s2.of;
    if(othF&&!myF)return {k:'nv|s|'+row.board,type:'turn',room:G.room,view:G.view,msg:on+' ya acomodó su flota, ¡acomoda la tuya! ⚓',btn:'Jugar'};
    return null;
  }
  if(row.turn!==me)return null;
  var fired=(s2.xs+s2.os).indexOf('x')>=0;
  return {k:'nv|t|'+row.board,type:'turn',room:G.room,view:G.view,msg:fired?on+' ya disparó en Batalla naval 💥, ¡te toca!':'¡Las dos flotas están listas! Te toca disparar 🎯',btn:'Jugar'};
}
async function noteCheck(){
  var who=st('gato_who');
  if((who!=='X'&&who!=='O')||!gtClient()){noteHide();return}
  var games=noteGames().filter(function(G){return $('v-'+G.view).hidden});
  if(!games.length){noteHide();return}
  if(note.busy)return;
  note.busy=true;
  try{
    var r=await gtClient().from('games').select('*').in('id',games.map(function(G){return G.room}));
    var rows=r.data||[],pd=null;
    for(var i=0;i<games.length&&!pd;i++){
      var G=games[i],row=rows.filter(function(q){return q.id===G.room})[0];
      if(row)pd=notePending(row,who,G);
    }
    if(pd&&!$('v-'+pd.view).hidden)pd=null;
    if(!pd){noteHide();note.k=null;return}
    if(note.dis===pd.k){noteHide();return}
    note.type=pd.type;note.room=pd.room;note.view=pd.view;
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
async function noteAccept(room){
  var who=st('gato_who'),sb=gtClient();
  if(!sb||(who!=='X'&&who!=='O'))return;
  var r=await sb.from('games').select('*').eq('id',room).maybeSingle(),cur=r.data;
  if(!cur)return;
  var cw=gtBaseWin(cur.winner);
  if(!cw)return;
  var raw=cur.winner,tag='|R'+who;
  if(raw.indexOf(tag)<0)raw+=tag;
  if(raw.indexOf('|RX')>=0&&raw.indexOf('|RO')>=0){
    var t=cw==='X'?'O':(cw==='O'?'X':'X');
    await sb.from('games').update({board:noteGames().filter(function(G){return G.room===room})[0].empty,turn:t,winner:null,updated_at:new Date().toISOString()}).eq('id',room);
  }else{
    await sb.from('games').update({winner:raw,updated_at:new Date().toISOString()}).eq('id',room);
  }
}
$('gtnb').onclick=async function(){
  var ty=note.type,room=note.room,view=note.view;noteHide();
  if(ty==='re'){try{await noteAccept(room)}catch(e){}}
  inApp=true;location.hash=view||'gt';
};
$('gtnx').onclick=function(){note.dis=note.k;noteHide()};
setInterval(function(){noteCheck()},6000);
$('gtbell').onclick=function(){
  if(!('Notification' in window)){$('gtstatus').textContent='Este navegador no permite avisos del sistema';return}
  Notification.requestPermission().then(function(pm){
    $('gtbell').textContent=pm==='granted'?'🔔 Avisos activados':'🔕 Avisos bloqueados';
  });
};
