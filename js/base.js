// Base: ayudas generales, lista de pantallas y show()
var $=function(i){return document.getElementById(i)};
function rnd(a,b){return a+Math.random()*(b-a)}
function st(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var E=['🌸','🌷','🌹','🌻','🌼','💐','🌺','🪷'];

// ---- navegación
var views=['home','v-pz','v-mm','v-sn','v-nj','v-sp','v-ms','v-pm','v-fl','v-gt','v-c4','v-nv'];
function show(id){views.forEach(function(v){$(v).hidden=v!==id});window.scrollTo(0,0);if(id!=='v-sn')snStop();if(id!=='v-nj')njStop();if(id!=='v-sp'&&spOn){spOn=false;$('spf').srcdoc='<body></body>'}if(id!=='v-mm'&&mmInit)mmLeave();if(id!=='v-pz'&&pzInit)pzLeave();if(id!=='v-ms')msStop();if(id!=='v-pm')pmStop();if(id!=='v-fl')flStop();if(id!=='v-gt')gtLeave();if(id!=='v-c4')c4Leave();if(id!=='v-nv')nvLeave();setSong(id);noteCheck()}
