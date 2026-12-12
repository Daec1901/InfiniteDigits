// Conecta 4 (Supabase)
// ================= CONECTA 4 (Supabase) =================
var C4_ROOM='DYC4',C4_W=7,C4_H=6,C4_E=new Array(43).join('-');
var c4={id:null,role:null,row:null,ch:null,poll:null,busy:false,cel:'',ovTimer:null,tok:0,anim:-1};
function c4HideOv(){
  if(c4.ovTimer){clearTimeout(c4.ovTimer);c4.ovTimer=null}
  $('c4end').classList.remove('show');
  clearBoom();
}
function c4Step(x){['c4setup','c4lobby','c4play'].forEach(function(i){$(i).hidden=i!==x})}
function c4Leave(){
  c4HideOv();
  if(c4.poll){clearInterval(c4.poll);c4.poll=null}
  if(c4.ch&&gt.sb){try{gt.sb.removeChannel(c4.ch)}catch(e){}}
  c4.ch=null;c4.id=null;c4.row=null;c4.role=null;c4.cel='';c4.busy=false;c4.anim=-1;c4.tok++;
}
function c4Reset(){
  c4Leave();
  if(!gtClient()){c4Step('c4setup');return}
  $('c4msg').textContent='';
  var who=st('gato_who');
  if(who==='X'||who==='O')c4Go(who);
  else c4Step('c4lobby');
}
function c4Eval(b){
  var D=[[1,0],[0,1],[1,1],[1,-1]];
  for(var r=0;r<C4_H;r++)for(var c=0;c<C4_W;c++){
    var p=b[r*C4_W+c];if(p==='-')continue;
    for(var d=0;d<4;d++){
      var line=[r*C4_W+c],k;
      for(k=1;k<4;k++){
        var rr=r+D[d][1]*k,cc=c+D[d][0]*k;
        if(rr<0||rr>=C4_H||cc<0||cc>=C4_W||b[rr*C4_W+cc]!==p)break;
        line.push(rr*C4_W+cc);
      }
      if(k===4)return {w:p,line:line};
    }
  }
  return {w:b.indexOf('-')<0?'D':null,line:[]};
}
async function c4Go(role){
  var sb=gtClient();if(!sb){c4Step('c4setup');return}
  st('gato_who',role);
  c4Step('c4lobby');$('c4msg').textContent='Entrando…';
  var tok=c4.tok;
  var r=await sb.from('games').select('*').eq('id',C4_ROOM).maybeSingle();
  if(tok!==c4.tok)return;
  if(r.error){$('c4msg').textContent='Error: '+r.error.message;return}
  var row=r.data;
  if(!row){
    var ins=await sb.from('games').insert({id:C4_ROOM,x_name:'Diego',o_name:'Yadii',board:C4_E,turn:'X'}).select().maybeSingle();
    if(tok!==c4.tok)return;
    if(ins.error||!ins.data){
      var again=await sb.from('games').select('*').eq('id',C4_ROOM).maybeSingle();
      if(tok!==c4.tok)return;
      row=again.data;
      if(!row){$('c4msg').textContent='No se pudo abrir la partida'+(ins.error?': '+ins.error.message:'');return}
    }else row=ins.data;
  }else if(row.x_name!=='Diego'||row.o_name!=='Yadii'||row.board.length!==C4_W*C4_H){
    var up=await sb.from('games').update({x_name:'Diego',o_name:'Yadii',board:row.board.length===C4_W*C4_H?row.board:C4_E}).eq('id',C4_ROOM).select().maybeSingle();
    if(tok!==c4.tok)return;
    if(up.data)row=up.data;
  }
  $('c4msg').textContent='';
  c4Enter(C4_ROOM,role,row);
}
function c4Enter(id,role,row){
  c4Leave();c4.id=id;c4.role=role;
  c4Step('c4play');
  $('c4who').textContent='Eres '+(role==='X'?'Diego '+GT_MARK.X:'Yadii '+GT_MARK.O);
  c4Apply(row,true);
  try{
    c4.ch=gtClient().channel('c4-'+id)
      .on('postgres_changes',{event:'*',schema:'public',table:'games',filter:'id=eq.'+id},function(p){if(p.new&&p.new.id===c4.id)c4Apply(p.new)})
      .subscribe();
  }catch(e){}
  c4.poll=setInterval(c4Poll,1500);
}
async function c4Poll(){
  if(!c4.id)return;
  var id=c4.id,r=await gtClient().from('games').select('*').eq('id',id).maybeSingle();
  if(r.data&&c4.id===id)c4Apply(r.data);
}
function c4Apply(row,first){
  var p=c4.row;
  if(p&&p.board===row.board&&p.winner===row.winner&&p.turn===row.turn&&p.x_wins===row.x_wins&&p.o_wins===row.o_wins&&p.draws===row.draws)return;
  c4.row=row;
  var w=gtBaseWin(row.winner);
  if(!w&&p&&gtBaseWin(p.winner))c4HideOv();
  c4.anim=-1;
  if(p&&p.board!==row.board){
    for(var i=0;i<C4_W*C4_H;i++){if(p.board[i]==='-'&&row.board[i]!=='-'){c4.anim=i;break}}
    if(c4.anim>=0&&row.board[c4.anim]!==c4.role){sfx('flip');try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
  }
  if(w){
    var key=row.x_wins+'-'+row.o_wins+'-'+row.draws+'-'+w;
    if(c4.cel!==key){
      c4.cel=key;
      var xn=row.x_name||'Diego',on=row.o_name||'Yadii';
      if(!first){
        if(w==='D'){
          sfx('lane');
          $('c4em').textContent='🤝';$('c4h2').textContent='¡Empate!';$('c4txt').textContent='Estuvo muy reñido 🌸💖';
        }else{
          if(w===c4.role)sfx('win');else sfx('over');
          boom();
          $('c4em').textContent=GT_MARK[w];
          $('c4h2').textContent='¡Ganó '+(w==='X'?xn:on)+'!';
          $('c4txt').textContent=(w===c4.role)?'¡Excelente partida! 🎉':'¿Quieres la revancha? ✨';
        }
        if(c4.ovTimer)clearTimeout(c4.ovTimer);
        var curId=c4.id;
        c4.ovTimer=setTimeout(function(){
          if(c4.id===curId&&c4.row&&gtBaseWin(c4.row.winner))$('c4end').classList.add('show');
        },w==='D'?700:1850);
      }else{
        var rw=row.winner||'',oth=c4.role==='X'?'O':'X';
        if(rw.indexOf('|R'+oth)>=0&&rw.indexOf('|R'+c4.role)<0){
          $('c4em').textContent=w==='D'?'🤝':GT_MARK[w];
          $('c4h2').textContent=w==='D'?'¡Empate!':'¡Ganó '+(w==='X'?xn:on)+'!';
          $('c4txt').textContent='';
          $('c4end').classList.add('show');
        }
      }
    }
  }
  c4Render();
}
function c4Render(){
  var r=c4.row;if(!r)return;
  var me=c4.role,xn=r.x_name||'Diego',on=r.o_name||'Yadii',w=gtBaseWin(r.winner);
  $('c4score').textContent=GT_MARK.X+' '+xn+' '+r.x_wins+'  ·  '+GT_MARK.O+' '+on+' '+r.o_wins+'  ·  Empates '+r.draws;
  var t;
  if(w==='D')t='¡Empate! 🤝';
  else if(w)t=(w===me)?'¡Ganaste! 🎉':'Ganó '+(w==='X'?xn:on)+' '+GT_MARK[w];
  else if(r.turn===me)t='Tu turno '+GT_MARK[me];
  else t='Turno de '+(r.turn==='X'?xn:on)+'…';
  $('c4status').textContent=t;
  var line=(w&&w!=='D')?c4Eval(r.board).line:[],b=$('c4b');
  b.textContent='';
  b.classList.toggle('mine',!w&&r.turn===me);
  for(var i=0;i<C4_W*C4_H;i++){
    var c=document.createElement('button');c.className='c4c';
    var v=r.board[i];
    if(v!=='-'){
      var sp=document.createElement('span');
      sp.className='c4p'+(i===c4.anim?' drop':'');
      sp.style.setProperty('--dr',Math.floor(i/C4_W)+1);
      sp.textContent=GT_MARK[v];
      c.appendChild(sp);
    }
    if(line.indexOf(i)>=0)c.classList.add('win');
    (function(col){c.onclick=function(){c4Move(col)}})(i%C4_W);
    b.appendChild(c);
  }
  if(w){
    var raw=r.winner||'',vX=raw.indexOf('|RX')>=0,vO=raw.indexOf('|RO')>=0;
    var iVoted=(me==='X'&&vX)||(me==='O'&&vO);
    var oth=me==='X'?'O':'X',othName=oth==='X'?xn:on,othVoted=(oth==='X'?vX:vO);
    var ask=othVoted&&!iVoted;
    $('c4rematch').textContent=ask?(othName+' te pidió la revancha 💕'):(iVoted?'Esperando a '+othName+'… ⏳':'');
    $('c4rev').disabled=iVoted;
    $('c4rev').textContent=iVoted?'Esperando… ⏳':(ask?'Aceptar revancha':'Revancha');
    $('c4re').hidden=false;
    $('c4re').disabled=iVoted;
    $('c4re').textContent=iVoted?'Esperando a '+othName+'…':(ask?'Aceptar revancha 💕':'Revancha');
  }else{
    $('c4rematch').textContent='';
    $('c4rev').disabled=false;$('c4rev').textContent='Revancha';
    $('c4re').hidden=true;
  }
}
async function c4Move(col){
  var row=c4.row;
  if(!row||c4.busy||gtBaseWin(row.winner)||row.turn!==c4.role)return;
  var rr=-1;
  for(var k=C4_H-1;k>=0;k--){if(row.board[k*C4_W+col]==='-'){rr=k;break}}
  if(rr<0)return;
  c4.busy=true;
  var a=row.board.split('');a[rr*C4_W+col]=c4.role;
  var nb=a.join(''),w=c4Eval(nb).w;
  var upd={board:nb,turn:c4.role==='X'?'O':'X',winner:w,updated_at:new Date().toISOString()};
  if(w==='X')upd.x_wins=row.x_wins+1;else if(w==='O')upd.o_wins=row.o_wins+1;else if(w==='D')upd.draws=row.draws+1;
  sfx('flip');
  var r=await gtClient().from('games').update(upd).eq('id',c4.id).eq('board',row.board).select().maybeSingle();
  c4.busy=false;
  if(r.data)c4Apply(r.data);
}
async function c4Rematch(){
  var row=c4.row,w=row?gtBaseWin(row.winner):null;
  if(!row||!w||c4.busy)return;
  c4.busy=true;
  var fresh=await gtClient().from('games').select('*').eq('id',c4.id).maybeSingle();
  var cur=fresh.data||row,cw=gtBaseWin(cur.winner);
  if(!cw){c4.busy=false;c4Apply(cur);return}
  var raw=cur.winner,tag='|R'+c4.role;
  if(raw.indexOf(tag)<0)raw+=tag;
  var both=(raw.indexOf('|RX')>=0&&raw.indexOf('|RO')>=0),r;
  if(both){
    var t=cw==='X'?'O':(cw==='O'?'X':'X');
    r=await gtClient().from('games').update({board:C4_E,turn:t,winner:null,updated_at:new Date().toISOString()}).eq('id',c4.id).select().maybeSingle();
    c4.busy=false;
    if(r.data){c4HideOv();c4Apply(r.data)}
  }else{
    r=await gtClient().from('games').update({winner:raw,updated_at:new Date().toISOString()}).eq('id',c4.id).select().maybeSingle();
    c4.busy=false;
    if(r.data)c4Apply(r.data);
  }
}
$('c4diego').onclick=function(){c4Go('X')};
$('c4yadii').onclick=function(){c4Go('O')};
$('c4switch').onclick=function(){c4Leave();st('gato_who','');c4Reset()};
$('c4re').onclick=c4Rematch;
$('c4rev').onclick=c4Rematch;
$('c4out').onclick=function(){
  c4Leave();
  document.querySelector('#v-c4 [data-back]').click();
};
