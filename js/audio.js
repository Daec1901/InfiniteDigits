// Música de fondo, efectos de sonido y botón 🎵
// ===== Música de fondo (sintetizada) =====
var AC=null,master=null,mOn=true,mStep=0;
var CH=[[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,392]];
var ARP=[0,1,2,3,2,1,2,1];
function tone(f,t,d,type,v){
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05);
}
function initMusic(){
  if(AC)return;
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended')AC.resume();
    master=AC.createGain();master.gain.value=.7;
    var lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;
    var dl=AC.createDelay(1);dl.delayTime.value=.42;
    var fb=AC.createGain();fb.gain.value=.35;
    var wet=AC.createGain();wet.gain.value=.45;
    dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(AC.destination);
    master.connect(lp);lp.connect(AC.destination);lp.connect(dl);
    mLoop();
  }catch(e){AC=null}
}
// ===== Canciones (una por juego) =====
var NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function nf(n){var m=/^([A-G])([#b]?)(\d)$/.exec(n);if(!m)return 0;var s=NOTE[m[1]]+(m[2]==='#'?1:(m[2]==='b'?-1:0));return 440*Math.pow(2,(s+12*(+m[3]+1)-69)/12)}
function parseSeq(s){var o=[],p=0;s.trim().split(/\s+/).forEach(function(tk){var a=tk.split(':'),len=+(a[1]||1);if(a[0]!=='.')o.push({p:p,f:nf(a[0]),l:len});p+=len});return o}
var CHD={C:['C3','E3','G3'],Am:['A2','C3','E3'],F:['F2','A2','C3'],G:['G2','B2','D3'],Em:['E3','G3','B3'],E:['E3','G#3','B3']};
function mkSong(d){
  var secs={};
  ['A','B'].forEach(function(k){
    var lead=new Array(32).fill(null),bass=new Array(32).fill(null);
    parseSeq(d[k]).forEach(function(e){lead[e.p]=e});
    for(var b=0;b<4;b++){var c=CHD[d.ch[b]];[0,2,1,2].forEach(function(ix,i){bass[b*8+i*2]={f:nf(c[ix]),l:2}})}
    secs[k]={lead:lead,bass:bass};
  });
  return {ms:60000/d.bpm/2,wave:d.wave,vol:d.vol,form:'AABA',dr:d.dr||'',secs:secs};
}
var SONGS={
  home:mkSong({bpm:88,wave:'triangle',vol:.07,ch:['C','Am','F','G'],
    A:"E5:2 G5:2 E5 D5 C5:2  A4:2 C5:2 E5:2 D5:2  C5:2 A4 C5 F5:2 E5:2  D5:2 G4 B4 D5:3 .",
    B:"G5:2 E5 G5 C6:2 B5:2  A5:2 E5 A5 C6:2 A5:2  A5:2 C6 A5 F5:2 A5:2  G5:2 F5 E5 D5:3 ."}),
  pz:mkSong({bpm:76,wave:'sine',vol:.09,ch:['Am','F','C','G'],
    A:"E5:3 C5 D5:2 E5:2  F5:3 E5 C5:2 A4:2  G4:2 C5:2 E5:2 G5:2  F5:2 D5:2 B4:3 .",
    B:"A5:3 G5 E5:2 C5:2  A5:2 G5:2 F5:2 C5:2  E5:2 G5:2 C6:3 .  B5:2 A5:2 G5:3 ."}),
  mm:mkSong({bpm:120,wave:'triangle',vol:.07,ch:['C','F','G','C'],dr:'k.h.s.h.',
    A:"C5 E5 G5 E5 C5 E5 G5:2  A5 F5 C5 F5 A5 F5 C6:2  B5 G5 D5 G5 B5 G5 D6:2  C6 G5 E5 G5 C6:2 . .",
    B:"E5:2 E5 G5 E5:2 D5 C5  F5:2 F5 A5 F5:2 E5 D5  G5:2 G5 B5 G5:2 F5 E5  E5 G5 C6 G5 E5:2 . ."}),
  sn:mkSong({bpm:132,wave:'square',vol:.035,ch:['Am','F','C','G'],dr:'k.h.s.h.',
    A:"A4 C5 E5 A5 E5 C5 E5 C5  F4 A4 C5 F5 C5 A4 C5 A4  G4 C5 E5 G5 E5 C5 E5 C5  G4 B4 D5 G5 D5 B4 D5 B4",
    B:"E5:2 E5 D5 C5:2 B4 C5  C5:2 C5 B4 A4:2 G4 A4  E5:2 E5 G5 E5:2 D5 C5  D5:2 D5 E5 D5:2 B4 G4"}),
  nj:mkSong({bpm:110,wave:'sawtooth',vol:.03,ch:['Am','Am','F','E'],dr:'k.h.s.hh',
    A:"A4:2 C5 E5 F5:2 E5:2  E5:2 C5 B4 A4:3 .  F5:2 E5 C5 B4:2 C5:2  B4:2 C5 B4 G#4:3 .",
    B:"A5:2 F5 E5 C5:2 E5:2  F5:2 E5 C5 B4:2 A4:2  C6:2 B5 A5 F5:2 E5:2  B5:2 A5 G#5 E5:3 ."}),
  ms:mkSong({bpm:70,wave:'sine',vol:.09,ch:['Am','Em','F','E'],
    A:"E5:4 . A4:3  G5:3 . B4:2 E5:2  A5:4 C5:2 . .  G#5:3 B4:3 . .",
    B:"C5:2 E5:2 A5:4  B5:2 G5:2 E5:4  F5:2 A5:2 C6:4  B5:3 G#5:3 E5:2"}),
  pm:mkSong({bpm:150,wave:'square',vol:.03,ch:['C','Am','F','G'],dr:'k.h.s.h.',
    A:"G5 E5 C5 E5 G5 E5 C6 G5  A5 E5 C5 E5 A5 E5 C6 A5  A5 F5 C5 F5 A5 F5 C6 A5  B5 G5 D5 G5 B5 G5 D6 B5",
    B:"E6 D6 C6 G5 E5:2 G5:2  C6 B5 A5 E5 C5:2 E5:2  A5 G5 F5 C5 A4:2 C5:2  D6 C6 B5 G5 D5:2 G5:2"}),
  fl:mkSong({bpm:112,wave:'triangle',vol:.07,ch:['C','G','Am','F'],dr:'k.h.s.h.',
    A:"E5 G5 E5 C5 E5:2 G5:2  D5 G5 D5 B4 D5:2 G5:2  C5 E5 C5 A4 C5:2 E5:2  A4 C5 F5 C5 A5:2 G5:2",
    B:"G5:2 E5:2 G5:2 C6:2  B5:2 G5:2 B5:2 D6:2  C6:2 A5:2 C6 B5 A5:2  A5:2 F5:2 G5:3 ."})
};
var song=SONGS.home;
function setSong(id){
  var key={home:'home','v-pz':'pz','v-mm':'mm','v-sn':'sn','v-nj':'nj','v-ms':'ms','v-pm':'pm','v-fl':'fl','v-gt':'mm','v-c4':'mm','v-nv':'mm','v-sp':'home'}[id]||'home';
  if(SONGS[key]&&song!==SONGS[key]){song=SONGS[key];mStep=0}
}
function mLoop(){mTick();setTimeout(mLoop,song.ms)}
function mTick(){
  if(!AC||!mOn||document.hidden||spOn)return;
  var t=AC.currentTime,len=song.form.length*32,pos=mStep%len,sec=song.secs[song.form[Math.floor(pos/32)]],s=pos%32,sd=song.ms/1000;
  var e=sec.lead[s];if(e&&e.f)tone(e.f,t,e.l*sd+.3,song.wave,song.vol);
  var b=sec.bass[s];if(b)tone(b.f,t,b.l*sd+.15,'sine',.09);
  if(song.dr){
    var c=song.dr[s%8];
    if(c==='k')sweep(160,45,t,.18,'sine',.22);
    else if(c==='h')noise(t,.04,.05,6000,9000,'highpass');
    else if(c==='s'){noise(t,.12,.1,1800,900,'bandpass');tone(190,t,.08,'triangle',.08)}
  }
  mStep++;
}
var nbuf=null,sfxT={};
function noise(t,d,v,f0,f1,type){
  if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var a=nbuf.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  var s=AC.createBufferSource();s.buffer=nbuf;s.loop=true;
  var f=AC.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);
  var g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.03,d/3));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+d+.05);
}
function sweep(f0,f1,t,d,type,v){
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05);
}
function sfx(n){
  if(!AC||!mOn)return;
  var t=AC.currentTime;
  if(n==='whoosh'||n==='fuse'){var nw=performance.now();if(nw-(sfxT[n]||0)<150)return;sfxT[n]=nw}
  if(n==='whoosh')noise(t,.28,.14,500,1800,'bandpass');
  else if(n==='fuse'){noise(t,.55,.22,2500,7000,'highpass');sweep(260,820,t,.45,'sawtooth',.11);tone(1500,t+.35,.12,'square',.07)}
  else if(n==='slice'){noise(t,.12,.2,3000,7000,'highpass');tone(900+Math.random()*300,t,.09,'triangle',.1)}
  else if(n==='bomb'){noise(t,1,.55,1400,80,'lowpass');sweep(110,35,t,.8,'sine',.5);tone(60,t,.4,'square',.12)}
  else if(n==='lose'){tone(392,t,.3,'triangle',.18);tone(294,t+.2,.5,'triangle',.18)}
  else if(n==='over')[392,349,311,262].forEach(function(f,i){tone(f,t+i*.25,i===3?1.4:.5,'triangle',.18)});
  else if(n==='jump')sweep(300,720,t,.18,'triangle',.12);
  else if(n==='duck')sweep(520,250,t,.14,'triangle',.1);
  else if(n==='lane')tone(500,t,.06,'triangle',.07);
  else if(n==='coin'){tone(1200,t,.25,'sine',.15);tone(1600,t+.06,.3,'sine',.12)}
  else if(n==='hit'){noise(t,.25,.3,800,120,'lowpass');sweep(160,60,t,.3,'sine',.3)}
  else if(n==='flap')sweep(350,650,t,.1,'sine',.1);
  else if(n==='untie'){sweep(260,900,t,.2,'triangle',.14);noise(t,.15,.18,2500,6500,'highpass')}
  else if(n==='pop'){noise(t,.2,.4,1800,180,'lowpass');sweep(500,120,t,.2,'sine',.25)}
  else if(n==='chomp'){var al=(sfxT.alt=!sfxT.alt);sweep(al?520:300,al?300:520,t,.1,'triangle',.18)}
  else if(n==='power'){sweep(180,1100,t,.5,'square',.1);sweep(360,1500,t+.08,.45,'triangle',.08)}
  else if(n==='pdie'){for(var di=0;di<12;di++)tone(1100-di*70,t+di*.09,.12,'triangle',.15);tone(120,t+1.1,.4,'sine',.2)}
  else if(n==='eatg'){sweep(400,1600,t,.3,'sine',.2);tone(1800,t+.25,.25,'sine',.14)}
  else if(n==='mv'){tone(300+Math.random()*60,t,.1,'triangle',.14);tone(600,t,.05,'sine',.05)}
  else if(n==='flip')tone(700,t,.08,'triangle',.08);
  else if(n==='tick')tone(660,t,.18,'sine',.18);
  else if(n==='go'){tone(880,t,.5,'sine',.2);tone(1320,t,.5,'sine',.12)}
  else if(n==='match'){tone(1320,t,.9,'sine',.22);tone(1760,t+.09,1.1,'sine',.18);tone(2637,t+.09,.6,'sine',.06)}
  else if(n==='miss')tone(196,t,.25,'sine',.14);
  else if(n==='ok'){tone(1320,t,.5,'sine',.16);tone(1760,t+.07,.6,'sine',.12)}
  else if(n==='win'){
    [523,659,784,1047].forEach(function(f,i){tone(f,t+i*.12,1.2,'sine',.18)});
    [523,659,784,1047].forEach(function(f){tone(f,t+.62,2.2,'triangle',.12)});
    tone(1568,t+.8,1.2,'sine',.08);tone(2093,t+.95,1.4,'sine',.07);
  }
}
function pzCelebrate(){
  var c=['🌸','🌷','🌹','🌻','💐','🌺','💖','✨'];
  for(var i=0;i<40;i++)(function(i){setTimeout(function(){
    var d=document.createElement('div');d.className='p';d.style.opacity='1';d.style.zIndex='30';
    d.textContent=c[Math.floor(Math.random()*c.length)];
    d.style.left=rnd(0,window.innerWidth)+'px';d.style.fontSize=rnd(24,44)+'px';d.style.animationDuration=rnd(3,5)+'s';
    document.body.appendChild(d);setTimeout(function(){d.remove()},5500);
  },i*50)})(i);
}
document.addEventListener('pointerdown',function f(){initMusic();document.removeEventListener('pointerdown',f)});
$('mus').addEventListener('pointerdown',function(e){e.stopPropagation()});
$('mus').onclick=function(){
  if(!AC){initMusic();mOn=true;$('mus').textContent='🎵';return}
  mOn=!mOn;$('mus').textContent=mOn?'🎵':'🔇';
};
document.addEventListener('visibilitychange',function(){
  if(!AC)return;
  if(document.hidden)AC.suspend();else AC.resume();
});
