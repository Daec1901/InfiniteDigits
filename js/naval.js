// Batalla naval (Supabase)
// ================= BATALLA NAVAL (Supabase) =================
// board = fase:flotaX:flotaO:disparosX:disparosO   (fase S = acomodando, P = jugando)
var NV_ROOM='DYN5',NV_N=8,NV_LENS=[5,4,3,3,2];
var NV_D=new Array(NV_N*NV_N+1).join('-');
var NV_E='S:::'+NV_D+':'+NV_D;
var nv={id:null,role:null,row:null,ch:null,poll:null,busy:false,cel:'',ovTimer:null,tok:0,draft:null,msg:'',lastMine:-1,lastOpp:-1,newMine:-1,newOpp:-1};
function nvRandFleet(){
  for(var t=0;t<200;t++){
    var occ=[],out='',ok=true;
    for(var i=0;i<NV_LENS.length&&ok;i++){
      var L=NV_LENS[i],placed=false;
      for(var k=0;k<100&&!placed;k++){
        var d=Math.random()<.5?'H':'V';
        var r=Math.floor(Math.random()*(d==='V'?NV_N-L+1:NV_N)),c=Math.floor(Math.random()*(d==='H'?NV_N-L+1:NV_N));
        var cells=[];
        for(var j=0;j<L;j++)cells.push((d==='H'?r:r+j)*NV_N+(d==='H'?c+j:c));
        if(cells.every(function(x){return occ.indexOf(x)<0})){occ=occ.concat(cells);out+=r+''+c+d;placed=true}
      }
      if(!placed)ok=false;
    }
    if(ok)return out;
  }
  return '00H10H20H30H40H';
}
function nvDecode(str){
  if(!str||str.length!==NV_LENS.length*3)return null;
  var cell=[],ships=[],i,j;
  for(i=0;i<NV_N*NV_N;i++)cell.push(-1);
  for(i=0;i<NV_LENS.length;i++){
    var r=+str[i*3],c=+str[i*3+1],d=str[i*3+2],cs=[];
    for(j=0;j<NV_LENS[i];j++){var ix=(d==='H'?r:r+j)*NV_N+(d==='H'?c+j:c);cs.push(ix);cell[ix]=i}
    ships.push({len:NV_LENS[i],cells:cs});
  }
  return {cell:cell,ships:ships};
}
function nvParse(b){
  var a=(b||'').split(':');
  if(a.length!==5||(a[0]!=='S'&&a[0]!=='P')||a[3].length!==NV_N*NV_N||a[4].length!==NV_N*NV_N)return null;
  return {phase:a[0],xf:a[1],of:a[2],xs:a[3],os:a[4]};
}
function nvSunk(f,shots,i){return f.ships[i].cells.every(function(c){return shots[c]==='x'})}
function nvShot(f,shots,idx){
  var id=f.cell[idx];
  return {hit:id>=0,sunk:id>=0&&nvSunk(f,shots,id),len:id>=0?f.ships[id].len:0};
}
function nvHideOv(){
  if(nv.ovTimer){clearTimeout(nv.ovTimer);nv.ovTimer=null}
  $('nvend').classList.remove('show');
  clearBoom();
}
function nvStep(x){['nvsetup','nvlobby','nvplay'].forEach(function(i){$(i).hidden=i!==x})}
function nvLeave(){
  nvHideOv();
  if(nv.poll){clearInterval(nv.poll);nv.poll=null}
  if(nv.ch&&gt.sb){try{gt.sb.removeChannel(nv.ch)}catch(e){}}
  nv.ch=null;nv.id=null;nv.row=null;nv.role=null;nv.cel='';nv.busy=false;nv.draft=null;nv.msg='';
  nv.lastMine=-1;nv.lastOpp=-1;nv.newMine=-1;nv.newOpp=-1;nv.tok++;
}
function nvReset(){
  nvLeave();
  if(!gtClient()){nvStep('nvsetup');return}
  $('nvmsg').textContent='';
  var who=st('gato_who');
  if(who==='X'||who==='O')nvGo(who);
  else nvStep('nvlobby');
}
async function nvGo(role){
  var sb=gtClient();if(!sb){nvStep('nvsetup');return}
  st('gato_who',role);
  nvStep('nvlobby');$('nvmsg').textContent='Entrando…';
  var tok=nv.tok;
  var r=await sb.from('games').select('*').eq('id',NV_ROOM).maybeSingle();
  if(tok!==nv.tok)return;
  if(r.error){$('nvmsg').textContent='Error: '+r.error.message;return}
  var row=r.data;
  if(!row){
    var ins=await sb.from('games').insert({id:NV_ROOM,x_name:'Diego',o_name:'Yadii',board:NV_E,turn:'X'}).select().maybeSingle();
    if(tok!==nv.tok)return;
    if(ins.error||!ins.data){
      var again=await sb.from('games').select('*').eq('id',NV_ROOM).maybeSingle();
      if(tok!==nv.tok)return;
      row=again.data;
      if(!row){$('nvmsg').textContent='No se pudo abrir la partida'+(ins.error?': '+ins.error.message:'');return}
    }else row=ins.data;
  }else if(row.x_name!=='Diego'||row.o_name!=='Yadii'||!nvParse(row.board)){
    var upd={x_name:'Diego',o_name:'Yadii'};
    if(!nvParse(row.board)){upd.board=NV_E;upd.winner=null;upd.turn='X'}
    var up=await sb.from('games').update(upd).eq('id',NV_ROOM).select().maybeSingle();
    if(tok!==nv.tok)return;
    if(up.data)row=up.data;
  }
  $('nvmsg').textContent='';
  nvEnter(NV_ROOM,role,row);
}
function nvEnter(id,role,row){
  nvLeave();nv.id=id;nv.role=role;nv.draft=nvRandFleet();
  nvStep('nvplay');
  $('nvwho').textContent='Eres '+(role==='X'?'Diego '+GT_MARK.X:'Yadii '+GT_MARK.O);
  nvApply(row,true);
  try{
    nv.ch=gtClient().channel('nv-'+id)
      .on('postgres_changes',{event:'*',schema:'public',table:'games',filter:'id=eq.'+id},function(p){if(p.new&&p.new.id===nv.id)nvApply(p.new)})
      .subscribe();
  }catch(e){}
  nv.poll=setInterval(nvPoll,1500);
}
async function nvPoll(){
  if(!nv.id)return;
  var id=nv.id,r=await gtClient().from('games').select('*').eq('id',id).maybeSingle();
  if(r.data&&nv.id===id)nvApply(r.data);
}
function nvApply(row,first){
  var p=nv.row;
  if(p&&p.board===row.board&&p.winner===row.winner&&p.turn===row.turn&&p.x_wins===row.x_wins&&p.o_wins===row.o_wins&&p.draws===row.draws)return;
  nv.row=row;
  var w=gtBaseWin(row.winner);
  if(!w&&p&&gtBaseWin(p.winner)){nvHideOv();nv.msg='';nv.lastMine=-1;nv.lastOpp=-1;nv.draft=nvRandFleet()}
  // ¿qué disparos son nuevos?
  nv.newMine=-1;nv.newOpp=-1;
  var cur=nvParse(row.board),prev=p?nvParse(p.board):null;
  if(cur&&prev&&cur.phase==='P'&&prev.phase==='P'){
    var me=nv.role,othName=me==='X'?(row.o_name||'Yadii'):(row.x_name||'Diego');
    var mS=me==='X'?cur.xs:cur.os,pmS=me==='X'?prev.xs:prev.os,oS=me==='X'?cur.os:cur.xs,poS=me==='X'?prev.os:prev.xs;
    var myF=nvDecode(me==='X'?cur.xf:cur.of),enF=nvDecode(me==='X'?cur.of:cur.xf);
    for(var i=0;i<NV_N*NV_N;i++){
      if(mS[i]==='x'&&pmS[i]!=='x'){nv.newMine=i;nv.lastMine=i}
      if(oS[i]==='x'&&poS[i]!=='x'){nv.newOpp=i;nv.lastOpp=i}
    }
    if(nv.newOpp>=0&&myF){
      var ro=nvShot(myF,oS,nv.newOpp);
      nv.msg=ro.sunk?'¡'+othName+' hundió tu barco de '+ro.len+'! 😱':(ro.hit?othName+' te dio un golpe 💥':othName+' disparó y falló 💧');
      sfx(ro.sunk?'bomb':(ro.hit?'hit':'duck'));
      try{navigator.vibrate&&navigator.vibrate(ro.hit?[80,40,80]:40)}catch(e){}
    }else if(nv.newMine>=0&&enF){
      var rm=nvShot(enF,mS,nv.newMine);
      nv.msg=rm.sunk?'¡Hundiste un barco de '+rm.len+'! 🔥':(rm.hit?'¡Tocado! 💥':'Agua 💧');
    }
  }
  if(w){
    var key=row.x_wins+'-'+row.o_wins+'-'+row.draws+'-'+w;
    if(nv.cel!==key){
      nv.cel=key;
      var xn=row.x_name||'Diego',on=row.o_name||'Yadii';
      if(!first){
        if(w===nv.role)sfx('win');else sfx('over');
        boom();
        $('nvem').textContent=GT_MARK[w];
        $('nvh2').textContent='¡Ganó '+(w==='X'?xn:on)+'!';
        $('nvtxt').textContent=(w===nv.role)?'¡Hundiste toda la flota! 🎉':'¿Quieres la revancha? ✨';
        if(nv.ovTimer)clearTimeout(nv.ovTimer);
        var curId=nv.id;
        nv.ovTimer=setTimeout(function(){
          if(nv.id===curId&&nv.row&&gtBaseWin(nv.row.winner))$('nvend').classList.add('show');
        },1850);
      }else{
        var rw=row.winner||'',oth=nv.role==='X'?'O':'X';
        if(rw.indexOf('|R'+oth)>=0&&rw.indexOf('|R'+nv.role)<0){
          $('nvem').textContent=GT_MARK[w];
          $('nvh2').textContent='¡Ganó '+(w==='X'?xn:on)+'!';
          $('nvtxt').textContent='';
          $('nvend').classList.add('show');
        }
      }
    }
  }
  nvRender();
}
// clases de un barco: color por barco y uniones con las casillas vecinas del mismo barco
function nvShipCls(f,i){
  var id=f.cell[i];if(id<0)return '';
  var cls='ship s'+id,r=Math.floor(i/NV_N),c=i%NV_N;
  if(c>0&&f.cell[i-1]===id)cls+=' jl';
  if(c<NV_N-1&&f.cell[i+1]===id)cls+=' jr';
  if(r>0&&f.cell[i-NV_N]===id)cls+=' ju';
  if(r<NV_N-1&&f.cell[i+NV_N]===id)cls+=' jd';
  return cls;
}
function nvCell(cls,txt){
  var c=document.createElement('button');c.className='nvc'+(cls?' '+cls:'');
  if(txt){var sp=document.createElement('span');sp.textContent=txt;sp.style.display='block';c.appendChild(sp)}
  return c;
}
function nvRender(){
  var r=nv.row;if(!r)return;
  var me=nv.role,xn=r.x_name||'Diego',on=r.o_name||'Yadii',w=gtBaseWin(r.winner);
  var oth=me==='X'?'O':'X',othName=oth==='X'?xn:on;
  $('nvscore').textContent=GT_MARK.X+' '+xn+' '+r.x_wins+'  ·  '+GT_MARK.O+' '+on+' '+r.o_wins;
  var st2=nvParse(r.board);
  if(!st2){$('nvstatus').textContent='Esta partida tiene un formato viejo. Pulsa "No soy yo" y vuelve a entrar.';return}
  var myStr=me==='X'?st2.xf:st2.of,othStr=me==='X'?st2.of:st2.xf;
  var rm=$('nvr'),mm=$('nvm'),i;
  rm.textContent='';mm.textContent='';
  if(!nv.draft)nv.draft=nvRandFleet();

  if(st2.phase==='S'){
    // ---- acomodando flotas
    var ready=!!myStr;
    $('nvradarbox').hidden=true;
    $('nvbtns').hidden=ready;
    $('nvre').hidden=true;
    $('nvmt').textContent='⚓ Tu flota';
    $('nvinfo').textContent='';
    $('nvstatus').textContent=ready?('Flota lista ✅ Esperando a '+othName+'…'):('Acomoda tu flota'+(othStr?' ('+othName+' ya está lista)':'')+' ⚓');
    $('nvhint').textContent=ready?'':'Arrastra los barcos para moverlos y toca uno para girarlo. 🎲 Aleatorio los acomoda al azar. Cuando te guste, pulsa ¡Listo!.';
    mm.className='nvb'+(ready?'':' edit');
    var f=nvDecode(ready?myStr:nv.draft);
    for(i=0;i<NV_N*NV_N;i++){var ce=nvCell(f?nvShipCls(f,i):'','');ce.dataset.i=i;mm.appendChild(ce)}
    return;
  }

  // ---- jugando
  var myF=nvDecode(myStr),enF=nvDecode(othStr);
  var mS=me==='X'?st2.xs:st2.os,oS=me==='X'?st2.os:st2.xs;
  $('nvradarbox').hidden=false;$('nvbtns').hidden=true;
  $('nvhint').textContent=w?'':'Toca una casilla del radar para disparar. ¡Hunde los 5 barcos!';
  var t;
  if(w)t=(w===me)?'¡Ganaste! 🎉':'Ganó '+(w==='X'?xn:on)+' '+GT_MARK[w];
  else if(r.turn===me)t='Tu turno 🎯';
  else t='Turno de '+(r.turn==='X'?xn:on)+'…';
  $('nvstatus').textContent=t;
  $('nvinfo').textContent=nv.msg||'';
  var canFire=!w&&r.turn===me&&!nv.busy;
  var enSunk=0,mySunk=0;
  for(i=0;i<enF.ships.length;i++){if(nvSunk(enF,mS,i))enSunk++;if(nvSunk(myF,oS,i))mySunk++}
  var left=enF.ships.filter(function(sh,k){return !nvSunk(enF,mS,k)}).map(function(sh){return sh.len}).join(' · ');
  $('nvrt').textContent='🎯 Radar de '+othName+(left?' · faltan barcos de: '+left:' · ¡todos hundidos!');
  $('nvmt').textContent='⚓ Mi flota · me quedan '+(myF.ships.length-mySunk)+'/'+myF.ships.length;
  rm.className='nvb'+(canFire?' mine':'');
  mm.className='nvb sm';
  for(i=0;i<NV_N*NV_N;i++){
    var id=enF.cell[i],cls='',txt='';
    if(mS[i]==='x'){
      if(id>=0){if(nvSunk(enF,mS,id)){cls=nvShipCls(enF,i)+' sunk';txt='🔥'}else{cls='hit';txt='💥'}}
      else txt='💧';
    }else if(w&&id>=0)cls=nvShipCls(enF,i)+' reveal';
    if(i===nv.lastMine)cls+=' last';
    if(i===nv.newMine)cls+=' new';
    if(canFire&&mS[i]!=='x')cls+=' fire';
    var c=nvCell(cls,txt);
    if(canFire&&mS[i]!=='x')(function(ix){c.onclick=function(){nvMove(ix)}})(i);
    rm.appendChild(c);
  }
  for(i=0;i<NV_N*NV_N;i++){
    var id2=myF.cell[i],cls2='',txt2='';
    if(oS[i]==='x'){
      if(id2>=0){if(nvSunk(myF,oS,id2)){cls2=nvShipCls(myF,i)+' sunk';txt2='🔥'}else{cls2=nvShipCls(myF,i)+' hit';txt2='💥'}}
      else txt2='💧';
    }else if(id2>=0)cls2=nvShipCls(myF,i);
    if(i===nv.lastOpp)cls2+=' last';
    if(i===nv.newOpp)cls2+=' new';
    mm.appendChild(nvCell(cls2,txt2));
  }
  // revancha
  if(w){
    var raw=r.winner||'',vX=raw.indexOf('|RX')>=0,vO=raw.indexOf('|RO')>=0;
    var iVoted=(me==='X'&&vX)||(me==='O'&&vO),othVoted=(oth==='X'?vX:vO),ask=othVoted&&!iVoted;
    $('nvrematch').textContent=ask?(othName+' te pidió la revancha 💕'):(iVoted?'Esperando a '+othName+'… ⏳':'');
    $('nvrev').disabled=iVoted;
    $('nvrev').textContent=iVoted?'Esperando… ⏳':(ask?'Aceptar revancha':'Revancha');
    $('nvre').hidden=false;$('nvre').disabled=iVoted;
    $('nvre').textContent=iVoted?'Esperando a '+othName+'…':(ask?'Aceptar revancha 💕':'Revancha');
  }else{
    $('nvrematch').textContent='';
    $('nvrev').disabled=false;$('nvrev').textContent='Revancha';
    $('nvre').hidden=true;
  }
}
async function nvReady(){
  if(nv.busy||!nv.id)return;
  nv.busy=true;
  try{
    for(var tries=0;tries<3;tries++){
      var fresh=await gtClient().from('games').select('*').eq('id',nv.id).maybeSingle();
      var row=fresh.data||nv.row,s2=nvParse(row.board);
      if(!s2||s2.phase!=='S')break;
      if(nv.role==='X'?s2.xf:s2.of)break;
      var xf=nv.role==='X'?nv.draft:s2.xf,of=nv.role==='O'?nv.draft:s2.of;
      var nb=[(xf&&of)?'P':'S',xf,of,s2.xs,s2.os].join(':');
      sfx('lane');
      var r=await gtClient().from('games').update({board:nb,updated_at:new Date().toISOString()}).eq('id',nv.id).eq('board',row.board).select().maybeSingle();
      if(r.data){nv.busy=false;nvApply(r.data);return}
    }
  }catch(e){}
  nv.busy=false;
}
async function nvMove(idx){
  var row=nv.row;
  if(!row||nv.busy||gtBaseWin(row.winner)||row.turn!==nv.role)return;
  var s2=nvParse(row.board);
  if(!s2||s2.phase!=='P')return;
  var myS=nv.role==='X'?s2.xs:s2.os;
  if(myS[idx]==='x')return;
  var enF=nvDecode(nv.role==='X'?s2.of:s2.xf);
  if(!enF)return;
  nv.busy=true;
  var ns=myS.substr(0,idx)+'x'+myS.substr(idx+1);
  var xs=nv.role==='X'?ns:s2.xs,os=nv.role==='O'?ns:s2.os;
  var nb=['P',s2.xf,s2.of,xs,os].join(':');
  var all=enF.ships.every(function(sh){return sh.cells.every(function(c){return ns[c]==='x'})});
  var w=all?nv.role:null,res=nvShot(enF,ns,idx);
  var upd={board:nb,turn:nv.role==='X'?'O':'X',winner:w,updated_at:new Date().toISOString()};
  if(w==='X')upd.x_wins=row.x_wins+1;else if(w==='O')upd.o_wins=row.o_wins+1;
  sfx(res.sunk?'bomb':(res.hit?'hit':'duck'));
  var r=await gtClient().from('games').update(upd).eq('id',nv.id).eq('board',row.board).select().maybeSingle();
  nv.busy=false;
  if(r.data)nvApply(r.data);
}
async function nvRematch(){
  var row=nv.row,w=row?gtBaseWin(row.winner):null;
  if(!row||!w||nv.busy)return;
  nv.busy=true;
  var fresh=await gtClient().from('games').select('*').eq('id',nv.id).maybeSingle();
  var cur=fresh.data||row,cw=gtBaseWin(cur.winner);
  if(!cw){nv.busy=false;nvApply(cur);return}
  var raw=cur.winner,tag='|R'+nv.role;
  if(raw.indexOf(tag)<0)raw+=tag;
  var both=(raw.indexOf('|RX')>=0&&raw.indexOf('|RO')>=0),r;
  if(both){
    var t=cw==='X'?'O':'X';
    r=await gtClient().from('games').update({board:NV_E,turn:t,winner:null,updated_at:new Date().toISOString()}).eq('id',nv.id).select().maybeSingle();
    nv.busy=false;
    if(r.data){nvHideOv();nvApply(r.data)}
  }else{
    r=await gtClient().from('games').update({winner:raw,updated_at:new Date().toISOString()}).eq('id',nv.id).select().maybeSingle();
    nv.busy=false;
    if(r.data)nvApply(r.data);
  }
}
// ---- mover y girar los barcos con el dedo (mientras acomodas la flota)
function nvShipCells(str,i,over){
  var r=+str[i*3],c=+str[i*3+1],d=str[i*3+2];
  if(over){r=over.r;c=over.c;d=over.d}
  var cs=[];
  for(var j=0;j<NV_LENS[i];j++)cs.push((d==='H'?r:r+j)*NV_N+(d==='H'?c+j:c));
  return {r:r,c:c,d:d,cells:cs};
}
function nvFits(str,i,r,c,d){
  var L=NV_LENS[i];
  if(r<0||c<0||r>=NV_N||c>=NV_N)return false;
  if(d==='H'?c+L>NV_N:r+L>NV_N)return false;
  var mine=nvShipCells(str,i,{r:r,c:c,d:d}).cells;
  for(var k=0;k<NV_LENS.length;k++){
    if(k===i)continue;
    var o=nvShipCells(str,k).cells;
    for(var a=0;a<mine.length;a++)if(o.indexOf(mine[a])>=0)return false;
  }
  return true;
}
function nvSetShip(str,i,r,c,d){return str.substr(0,i*3)+r+''+c+d+str.substr(i*3+3)}
function nvEditable(){
  var s=nv.row?nvParse(nv.row.board):null;
  return !!(s&&s.phase==='S'&&nv.draft&&!(nv.role==='X'?s.xf:s.of));
}
function nvCellAt(x,y){
  var el=document.elementFromPoint(x,y);
  el=el&&el.closest?el.closest('.nvc'):null;
  return (el&&el.dataset.i!==undefined)?+el.dataset.i:-1;
}
function nvRotate(id,grab){
  var sh=nvShipCells(nv.draft,id),nd=sh.d==='H'?'V':'H';
  var pr=sh.d==='H'?sh.r:sh.r+grab,pc=sh.d==='H'?sh.c+grab:sh.c;
  var wr=nd==='V'?pr-grab:pr,wc=nd==='V'?pc:pc-grab,best=null,bd=1e9;
  for(var r=0;r<NV_N;r++)for(var c=0;c<NV_N;c++){
    if(!nvFits(nv.draft,id,r,c,nd))continue;
    var dd=Math.abs(r-wr)+Math.abs(c-wc);
    if(dd<bd){bd=dd;best=[r,c]}
  }
  if(!best){sfx('hit');$('nvhint').textContent='Ese barco no cabe girado aquí. Muévelo primero 🙂';return}
  nv.draft=nvSetShip(nv.draft,id,best[0],best[1],nd);
  sfx('flip');nvRender();
}
var nvDrag=null;
(function(){
  var mm=$('nvm');
  mm.addEventListener('pointerdown',function(e){
    if(!nvEditable())return;
    var ix=nvCellAt(e.clientX,e.clientY);if(ix<0)return;
    var f=nvDecode(nv.draft),id=f?f.cell[ix]:-1;if(id<0)return;
    e.preventDefault();
    try{mm.setPointerCapture(e.pointerId)}catch(x){}
    nvDrag={id:id,grab:nvShipCells(nv.draft,id).cells.indexOf(ix),moved:false,sx:e.clientX,sy:e.clientY};
  });
  mm.addEventListener('pointermove',function(e){
    if(!nvDrag||!nvEditable())return;
    if(Math.abs(e.clientX-nvDrag.sx)+Math.abs(e.clientY-nvDrag.sy)>10)nvDrag.moved=true;
    var h=nvCellAt(e.clientX,e.clientY);if(h<0)return;
    var cur=nvShipCells(nv.draft,nvDrag.id),d=cur.d;
    var r=Math.floor(h/NV_N)-(d==='V'?nvDrag.grab:0),c=h%NV_N-(d==='H'?nvDrag.grab:0);
    if((r!==cur.r||c!==cur.c)&&nvFits(nv.draft,nvDrag.id,r,c,d)){
      nv.draft=nvSetShip(nv.draft,nvDrag.id,r,c,d);nvDrag.moved=true;
      sfx('flip');nvRender();
    }
  });
  function end(){
    if(!nvDrag)return;
    var d=nvDrag;nvDrag=null;
    if(!d.moved&&nvEditable())nvRotate(d.id,d.grab);
  }
  mm.addEventListener('pointerup',end);
  mm.addEventListener('pointercancel',function(){nvDrag=null});
})();
$('nvdiego').onclick=function(){nvGo('X')};
$('nvyadii').onclick=function(){nvGo('O')};
$('nvswitch').onclick=function(){nvLeave();st('gato_who','');nvReset()};
$('nvshuf').onclick=function(){nv.draft=nvRandFleet();sfx('lane');nvRender()};
$('nvok').onclick=nvReady;
$('nvre').onclick=nvRematch;
$('nvrev').onclick=nvRematch;
$('nvout').onclick=function(){
  nvLeave();
  document.querySelector('#v-nv [data-back]').click();
};
