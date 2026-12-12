// Gato en línea (Supabase) + conexión a Supabase
// ================= GATO EN LÍNEA (Supabase) =================
var GT_LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
var GT_MARK={X:'🌸',O:'💖'};
var GT_ROOM='DYDY';
var gt={sb:null,id:null,role:null,row:null,ch:null,poll:null,busy:false,cel:'',ovTimer:null,tok:0};
function gtCfg(){
  var c=window.GATO_CONFIG||{};
  if(c.url&&c.key&&c.url.indexOf('supabase.co')>0&&c.url.indexOf('TU-')<0&&c.key.indexOf('TU-')<0)return c;
  return null;
}
function gtClient(){
  if(gt.sb)return gt.sb;
  var c=gtCfg();
  if(!c||!window.supabase)return null;
  gt.sb=window.supabase.createClient(c.url,c.key);
  return gt.sb;
}
function gtHideOv(){
  if(gt.ovTimer){clearTimeout(gt.ovTimer);gt.ovTimer=null}
  $('gtend').classList.remove('show');
  clearBoom();
}
function gtStep(s){['gtsetup','gtlobby','gtplay'].forEach(function(i){$(i).hidden=i!==s})}
function gtLeave(){
  gtHideOv();
  if(gt.poll){clearInterval(gt.poll);gt.poll=null}
  if(gt.ch&&gt.sb){try{gt.sb.removeChannel(gt.ch)}catch(e){}}
  gt.ch=null;gt.id=null;gt.row=null;gt.role=null;gt.cel='';gt.busy=false;gt.tok++;
}
function gtReset(){
  gtLeave();
  if(!gtClient()){gtStep('gtsetup');return}
  $('gtmsg').textContent='';
  var who=st('gato_who');
  if(who==='X'||who==='O')gtGo(who);
  else gtStep('gtlobby');
}
function gtBaseWin(w){return w?w.split('|')[0]:null}
function gtWinner(b){
  for(var i=0;i<GT_LINES.length;i++){var l=GT_LINES[i];if(b[l[0]]!=='-'&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return b[l[0]]}
  return b.indexOf('-')<0?'D':null;
}
function gtLine(b){
  for(var i=0;i<GT_LINES.length;i++){var l=GT_LINES[i];if(b[l[0]]!=='-'&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return l}
  return [];
}
async function gtGo(role){
  var sb=gtClient();if(!sb){gtStep('gtsetup');return}
  st('gato_who',role);
  gtStep('gtlobby');$('gtmsg').textContent='Entrando…';
  var tok=gt.tok;
  var r=await sb.from('games').select('*').eq('id',GT_ROOM).maybeSingle();
  if(tok!==gt.tok)return;
  if(r.error){$('gtmsg').textContent='Error: '+r.error.message;return}
  var row=r.data;
  if(!row){
    var ins=await sb.from('games').insert({id:GT_ROOM,x_name:'Diego',o_name:'Yadii'}).select().maybeSingle();
    if(tok!==gt.tok)return;
    if(ins.error||!ins.data){
      // por si el otro la creó al mismo tiempo
      var again=await sb.from('games').select('*').eq('id',GT_ROOM).maybeSingle();
      if(tok!==gt.tok)return;
      row=again.data;
      if(!row){$('gtmsg').textContent='No se pudo abrir la partida'+(ins.error?': '+ins.error.message:'');return}
    }else row=ins.data;
  }else if(row.x_name!=='Diego'||row.o_name!=='Yadii'){
    var up=await sb.from('games').update({x_name:'Diego',o_name:'Yadii'}).eq('id',GT_ROOM).select().maybeSingle();
    if(tok!==gt.tok)return;
    if(up.data)row=up.data;
  }
  $('gtmsg').textContent='';
  gtEnter(GT_ROOM,role,row);
}
function gtEnter(id,role,row){
  gtLeave();gt.id=id;gt.role=role;
  gtStep('gtplay');$('gtbell').textContent=('Notification' in window&&Notification.permission==='granted')?'🔔 Avisos activados':'🔔 Avisarme';$('gtwho').textContent='Eres '+(role==='X'?'Diego '+GT_MARK.X:'Yadii '+GT_MARK.O);
  gtApply(row,true);
  try{
    gt.ch=gtClient().channel('gato-'+id)
      .on('postgres_changes',{event:'*',schema:'public',table:'games',filter:'id=eq.'+id},function(p){if(p.new&&p.new.id===gt.id)gtApply(p.new)})
      .subscribe();
  }catch(e){}
  gt.poll=setInterval(gtPoll,1500);
}
async function gtPoll(){
  if(!gt.id)return;
  var id=gt.id,r=await gtClient().from('games').select('*').eq('id',id).maybeSingle();
  if(r.data&&gt.id===id)gtApply(r.data);
}
function gtApply(row,first){
  var p=gt.row;
  if(p&&p.board===row.board&&p.winner===row.winner&&p.o_name===row.o_name&&p.turn===row.turn&&p.x_wins===row.x_wins&&p.o_wins===row.o_wins&&p.draws===row.draws)return;
  gt.row=row;
  var w=gtBaseWin(row.winner);

  // Si ambos aceptaron revancha y el tablero se reinició, cerrar el modal
  if(!w&&p&&gtBaseWin(p.winner)){
    gtHideOv();
  }

  if(p&&row.board!==p.board&&row.board!=='---------'){
    var last=row.turn==='X'?'O':'X';
    if(last!==gt.role){sfx('flip');try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
  }

  if(w){
    var key=row.x_wins+'-'+row.o_wins+'-'+row.draws+'-'+w;
    if(gt.cel!==key){
      gt.cel=key;
      if(!first){
      var xn=row.x_name||'Diego',on=row.o_name||'Yadii';
      var wName=w==='X'?xn:on;

      if(w==='D'){
        sfx('lane');
        $('gtem').textContent='🤝';
        $('gth2').textContent='¡Empate!';
        $('gttxt').textContent='Estuvo muy reñido 🌸💖';
      }else{
        if(w===gt.role)sfx('win'); else sfx('over');
        boom(); // Explotan las flores primero
        $('gtem').textContent=GT_MARK[w];
        $('gth2').textContent='¡Ganó '+wName+'!';
        $('gttxt').textContent=(w===gt.role)?'¡Excelente partida! 🎉':'¿Quieres la revancha? ✨';
      }

      if(gt.ovTimer)clearTimeout(gt.ovTimer);
      var curId=gt.id;
      gt.ovTimer=setTimeout(function(){
        if(gt.id===curId&&gt.row&&gtBaseWin(gt.row.winner)){
          $('gtend').classList.add('show');
        }
      },w==='D'?700:1850); // Sale el mensaje justo después de la explosión
      }else{
        // Entraste y la partida ya había terminado: si el otro pidió revancha, te lo pregunta
        var rw=row.winner||'',oth=gt.role==='X'?'O':'X';
        if(rw.indexOf('|R'+oth)>=0&&rw.indexOf('|R'+gt.role)<0){
          var xn2=row.x_name||'Diego',on2=row.o_name||'Yadii';
          $('gtem').textContent=w==='D'?'🤝':GT_MARK[w];
          $('gth2').textContent=w==='D'?'¡Empate!':'¡Ganó '+(w==='X'?xn2:on2)+'!';
          $('gttxt').textContent='';
          $('gtend').classList.add('show');
        }
      }
    }
  }
  gtRender();
}
function gtRender(){
  var r=gt.row;if(!r)return;
  var me=gt.role,xn=r.x_name||'Jugador 1',on=r.o_name||'Yadii';
  var w=gtBaseWin(r.winner);
  $('gtscore').textContent=GT_MARK.X+' '+xn+' '+r.x_wins+'  ·  '+GT_MARK.O+' '+on+' '+r.o_wins+'  ·  Empates '+r.draws;
  var s;
  if(w==='D')s='¡Empate! 🤝';
  else if(w)s=(w===me)?'¡Ganaste! 🎉':'Ganó '+(w==='X'?xn:on)+' '+GT_MARK[w];
  else if(r.turn===me)s='Tu turno '+GT_MARK[me];
  else s='Turno de '+(r.turn==='X'?xn:on)+'…';
  $('gtstatus').textContent=s;

  var line=w&&w!=='D'?gtLine(r.board):[],b=$('gtb');
  b.textContent='';
  for(var i=0;i<9;i++){
    var c=document.createElement('button');c.className='gc';
    var v=r.board[i];
    c.textContent=v==='-'?'':GT_MARK[v];
    if(line.indexOf(i)>=0)c.classList.add('win');
    c.disabled=!(v==='-'&&!w&&r.o_name&&r.turn===me);
    (function(ix){c.onclick=function(){gtMove(ix)}})(i);
    b.appendChild(c);
  }

  // Actualizar estado del botón y contador "1 de 2" de revancha
  if(w){
    var raw=r.winner||'';
    var vX=raw.indexOf('|RX')>=0,vO=raw.indexOf('|RO')>=0;
    var cnt=(vX?1:0)+(vO?1:0);
    var iVoted=(me==='X'&&vX)||(me==='O'&&vO);
    var oth=me==='X'?'O':'X',othName=oth==='X'?xn:on,othVoted=(oth==='X'?vX:vO);
    var ask=othVoted&&!iVoted;
    $('gtrematch').textContent=ask?(othName+' te pidió la revancha 💕'):(iVoted?'Esperando a '+othName+'… ⏳':'');
    $('gtrev').disabled=iVoted;
    $('gtrev').textContent=iVoted?'Esperando… ⏳':(ask?'Aceptar revancha':'Revancha');
    $('gtre').hidden=false;
    $('gtre').disabled=iVoted;
    $('gtre').textContent=iVoted?'Esperando a '+othName+'…':(ask?'Aceptar revancha 💕':'Revancha');
  }else{
    $('gtrematch').textContent='';
    $('gtrev').disabled=false;
    $('gtrev').textContent='Revancha';
    $('gtre').hidden=true;
  }
}
async function gtMove(i){
  var row=gt.row;
  if(!row||gt.busy||gtBaseWin(row.winner)||!row.o_name||row.turn!==gt.role||row.board[i]!=='-')return;
  gt.busy=true;
  var a=row.board.split('');a[i]=gt.role;var nb=a.join(''),w=gtWinner(nb);
  var upd={board:nb,turn:gt.role==='X'?'O':'X',winner:w,updated_at:new Date().toISOString()};
  if(w==='X')upd.x_wins=row.x_wins+1;else if(w==='O')upd.o_wins=row.o_wins+1;else if(w==='D')upd.draws=row.draws+1;
  sfx('flip');
  var r=await gtClient().from('games').update(upd).eq('id',gt.id).eq('board',row.board).select().maybeSingle();
  gt.busy=false;
  if(r.data)gtApply(r.data);
}
async function gtRematch(){
  var row=gt.row;
  var w=row?gtBaseWin(row.winner):null;
  if(!row||!w||gt.busy)return;
  gt.busy=true;

  // Leer el registro más reciente por si el otro jugador pulsó al mismo instante
  var fresh=await gtClient().from('games').select('*').eq('id',gt.id).maybeSingle();
  var cur=fresh.data||row;
  var cw=gtBaseWin(cur.winner);
  if(!cw){gt.busy=false;gtApply(cur);return}

  var raw=cur.winner;
  var tag='|R'+gt.role;
  if(raw.indexOf(tag)<0)raw+=tag;

  var both=(raw.indexOf('|RX')>=0&&raw.indexOf('|RO')>=0);
  if(both){
    // ¡2 de 2! Reiniciar tablero y alternar turno inicial
    var t=cw==='X'?'O':(cw==='O'?'X':'X');
    var r=await gtClient().from('games').update({
      board:'---------',
      turn:t,
      winner:null,
      updated_at:new Date().toISOString()
    }).eq('id',gt.id).select().maybeSingle();
    gt.busy=false;
    if(r.data){gtHideOv();gtApply(r.data)}
  }else{
    // 1 de 2: registrar voto en Supabase para que el otro lo vea al instante
    var r=await gtClient().from('games').update({
      winner:raw,
      updated_at:new Date().toISOString()
    }).eq('id',gt.id).select().maybeSingle();
    gt.busy=false;
    if(r.data)gtApply(r.data);
  }
}
$('gtdiego').onclick=function(){gtGo('X')};
$('gtyadii').onclick=function(){gtGo('O')};
$('gtswitch').onclick=function(){gtLeave();st('gato_who','');gtReset()};
$('gtre').onclick=gtRematch;
$('gtrev').onclick=gtRematch;
$('gtout').onclick=function(){
  gtLeave();
  document.querySelector('#v-gt [data-back]').click();
};
