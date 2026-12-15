(function(){
// ---------- Penyimpanan lokal ----------
var KEY='rmk_v1', DEF={sound:true,auto:true,level:'pemula',plays:0,best:{pemula:null,menengah:null,ahli:null},history:[]};
function load(){try{return Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){return Object.assign({},DEF);}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var S=load();
var LEVELS={pemula:{n:'Pemula',d:'Acakan ringan, panduan notasi',scramble:8},menengah:{n:'Menengah',d:'Acakan lebih banyak, timer aktif',scramble:20},ahli:{n:'Ahli',d:'Acakan kompleks, kejar waktu terbaik',scramble:25}};

// ---------- Navigasi ----------
var cur='menu',CH=null;
function go(id){
  document.querySelectorAll('.screen').forEach(function(s){s.classList.toggle('on',s.id===id);});
  cur=id;if(id!=='game')setImm(false);if(id==='menu')CH=null;if(id==='practice'&&!run&&!busy){resetState();renderLesson();}if(id==='account')renderAcc();if(id==='challenge')renderCh();if(id==='records')renderRec(); if(id==='level')renderLv(); if(id==='settings')renderSet();
  document.getElementById('lvBadge').textContent=LEVELS[S.level].n;
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)go(b.dataset.go);});

function renderLv(){
  var h='';Object.keys(LEVELS).forEach(function(k){var l=LEVELS[k];
    h+='<button class="lv'+(S.level===k?' sel':'')+'" data-lv="'+k+'"><b>'+l.n+'</b><small>'+l.d+' · '+l.scramble+' gerakan acak</small></button>';});
  var p=document.getElementById('lvList');p.innerHTML=h;
  p.querySelectorAll('[data-lv]').forEach(function(b){b.onclick=function(){S.level=b.dataset.lv;save();go('game');};});
}
function fmt(ms){var s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function renderRec(){
  var h='<h3>Waktu terbaik</h3>';
  Object.keys(LEVELS).forEach(function(k){var b=S.best[k];h+='<div class="row"><span>'+LEVELS[k].n+'</span><b>'+(b?fmt(b.time)+' · '+b.moves+' gerakan':'—')+'</b></div>';});
  h+='<h3>Statistik</h3><div class="row"><span>Jumlah permainan</span><b>'+S.plays+'</b></div><h3>Riwayat terakhir</h3>';
  S.history.slice(-5).reverse().forEach(function(g){h+='<div class="row"><span>'+LEVELS[g.level].n+'</span><b>'+fmt(g.time)+' · '+g.moves+' gerakan</b></div>';});
  if(!S.history.length)h+='<p style="opacity:.7">Belum ada permainan selesai.</p>';
  document.getElementById('recList').innerHTML=h;
}
function renderSet(){
  document.getElementById('swSound').classList.toggle('on',S.sound);
  document.getElementById('swAuto').classList.toggle('on',S.auto);document.getElementById('swDirect').classList.toggle('on',!!S.direct);document.getElementById('swEco').classList.toggle('on',!!S.eco);
}
document.getElementById('swSound').onclick=function(){S.sound=!S.sound;save();renderSet();};
document.getElementById('swAuto').onclick=function(){S.auto=!S.auto;save();renderSet();};
document.getElementById('swDirect').onclick=function(){S.direct=!S.direct;save();renderSet();};
document.getElementById('swEco').onclick=function(){S.eco=!S.eco;save();renderSet();applyQ();};
document.getElementById('wipe').onclick=function(){S=Object.assign({},DEF,{best:{pemula:null,menengah:null,ahli:null},history:[]});save();renderSet();document.getElementById('wipe').textContent='Terhapus ✓';setTimeout(function(){document.getElementById('wipe').textContent='Hapus';},1500);};

// ---------- Three.js: tampilan Rubik 3D ----------
var canvas=document.getElementById('c');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
renderer.setPixelRatio(S.eco?1:Math.min(window.devicePixelRatio||1,2));
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(40,1,0.1,100);
scene.add(new THREE.AmbientLight(0xffffff,0.85));
var dl=new THREE.DirectionalLight(0xffffff,0.6);dl.position.set(4,7,6);scene.add(dl);

var COL={U:0xffffff,D:0xffd400,L:0xff7a00,R:0xd80f1e,F:0x00a550,B:0x0a4bd8};
var cubeRoot=new THREE.Group();scene.add(cubeRoot);
var orient=new THREE.Group();cubeRoot.add(orient); // orientasi pandangan
var cubies=[];
var bodyMat=new THREE.MeshLambertMaterial({color:0x14141c});
var bodyGeo=new THREE.BoxGeometry(0.96,0.96,0.96);
var stGeo=new THREE.PlaneGeometry(0.82,0.82);
var stMat={};function sticker(color,pos,rot){
  var m=new THREE.Mesh(stGeo,stMat[color]||(stMat[color]=new THREE.MeshLambertMaterial({color:color})));
  m.position.copy(pos);m.rotation.set(rot[0],rot[1],rot[2]);return m;
}
for(var x=-1;x<=1;x++)for(var y=-1;y<=1;y++)for(var z=-1;z<=1;z++){
  if(!x&&!y&&!z)continue; // 26 kubus kecil, inti tidak dibuat
  var c=new THREE.Group();c.position.set(x,y,z);
  c.add(new THREE.Mesh(bodyGeo,bodyMat));
  var o=0.485,h=Math.PI/2;
  if(x===1) c.add(sticker(COL.R,new THREE.Vector3(o,0,0),[0,h,0]));
  if(x===-1)c.add(sticker(COL.L,new THREE.Vector3(-o,0,0),[0,-h,0]));
  if(y===1) c.add(sticker(COL.U,new THREE.Vector3(0,o,0),[-h,0,0]));
  if(y===-1)c.add(sticker(COL.D,new THREE.Vector3(0,-o,0),[h,0,0]));
  if(z===1) c.add(sticker(COL.F,new THREE.Vector3(0,0,o),[0,0,0]));
  if(z===-1)c.add(sticker(COL.B,new THREE.Vector3(0,0,-o),[0,Math.PI,0]));
  c.userData.home=[x,y,z];
  orient.add(c);cubies.push(c);
}
orient.rotation.set(0.5,-0.7,0); // sudut pandang awal: lihat U, F, R

var eng=RubikEngine.create(),busy=false;
var AXN={x:0,y:1,z:2};
function inSync(){return eng.cubies.every(function(ec,i){var v=cubies[i].position;return Math.round(v.x)===ec.pos[0]&&Math.round(v.y)===ec.pos[1]&&Math.round(v.z)===ec.pos[2]&&Math.abs(v.x-ec.pos[0])<.01&&Math.abs(v.y-ec.pos[1])<.01&&Math.abs(v.z-ec.pos[2])<.01;});}
var pv=new THREE.Group();orient.add(pv);
function turn(axis,layer,dir,ms){return new Promise(function(done){
  var idx=eng.inLayer(axis,layer);eng.rotate(axis,layer,dir); // data internal diperbarui
  pv.rotation.set(0,0,0);pv.updateMatrixWorld(true);idx.forEach(function(i){pv.attach(cubies[i]);});
  var t0=performance.now();
  (function step(){var k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    pv.rotation[axis]=dir*Math.PI/2*e;
    if(k<1){requestAnimationFrame(step);return;}
    pv.rotation[axis]=dir*Math.PI/2;pv.updateMatrixWorld(true);
    idx.forEach(function(i){var c=cubies[i];orient.attach(c);
      c.position.set(Math.round(c.position.x),Math.round(c.position.y),Math.round(c.position.z));
      var m=new THREE.Matrix4().makeRotationFromQuaternion(c.quaternion),el=m.elements;
      [0,1,2,4,5,6,8,9,10].forEach(function(j){el[j]=Math.round(el[j]);});c.quaternion.setFromRotationMatrix(m);});
    done();})();});}
var tests=RubikEngine.selfTest(),passed=tests.filter(function(t){return t.ok;}).length;
function stat(extra){document.getElementById('engStat').innerHTML=
 'Tes internal: <b style="color:'+(passed===tests.length?'#3ddc84':'#ff6b6b')+'">'+passed+'/'+tests.length+' lulus</b><br>Keadaan: <b>'+(eng.isSolved()?'tersusun ✓':'teracak')+'</b> · Visual-data: <b>'+(inSync()?'sinkron ✓':'TIDAK sinkron ✗')+'</b>'+(extra?'<br>'+extra:'');}
stat();
var Q=[],run=false;
var hist=[],redo=[],moves=0,tEl=0,tRun=false,tLast=0,paused=false,locked=false,started=false,autoP=false;
function inv(n){return n.length>1?n[0]:n+"'";}
function tNow(){return tEl+(tRun?performance.now()-tLast:0);}
function tStart(){if(!tRun&&!paused){tRun=true;tLast=performance.now();}}
function tStop(){if(tRun){tEl+=performance.now()-tLast;tRun=false;}}
function ui(){var t=document.getElementById('tm'),c=document.getElementById('ctl').children;if(!t||c.length<5)return;
  t.textContent='⏱ '+fmt(tNow());document.getElementById('mc').textContent='Gerakan: '+moves;
  var tp=document.getElementById('tip'),on=S.level==='pemula'&&!CH;tp.style.display=on?'block':'none';
  if(on)tp.textContent=lastTip?(lastTip+' = putar sisi '+NM[lastTip[0]]+(lastTip.length>1?' berlawanan':' searah')+' jarum jam'):'Pemula: mulai dari silang putih di sisi atas (U). Tekan gerakan untuk melihat artinya.';
  document.getElementById('lvBadge').textContent=CH?('Giliran: '+CH.p[CH.idx]):LEVELS[S.level].n;
  var fb=document.getElementById('fsBtn');fb.style.display=S.direct?'block':'none';document.getElementById('hud').textContent='⏱ '+fmt(tNow())+' · '+moves;
  document.getElementById('hint').textContent=S.direct?'Satu jari: putar pandangan · Dua jari: satu mengunci, satu menggeser stiker':'Geser untuk memutar pandangan · cubit untuk zoom';
  c[2].disabled=!hist.length||paused||locked;c[3].disabled=!redo.length||paused||locked;c[4].textContent=paused?'▶ LANJUT':'⏸ JEDA';}
async function drain(){run=true;busy=true;while(Q.length){var it=Q.shift(),n=it.n,m=RubikEngine.MOVES[n[0]],d=n.length>1?-m[2]:m[2];beep(it.ms?220:330,.07);await turn(m[0],m[1],d,it.ms||(Q.length>2?90:200));}run=false;busy=false;locked=false;stat();ui();if(armed&&started&&eng.isSolved())win();}
var $=function(i){return document.getElementById(i);},lastTip='',NM={U:'Atas',D:'Bawah',L:'Kiri',R:'Kanan',F:'Depan',B:'Belakang',M:'Tengah kiri-kanan',E:'Tengah atas-bawah',S:'Tengah depan-belakang'};
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---- akun lokal (disimpan di perangkat ini) ----
var ME=null;
function users(){try{return JSON.parse(localStorage.getItem('rmk_users')||'{}');}catch(e){return {};}}
function putUsers(u){try{localStorage.setItem('rmk_users',JSON.stringify(u));}catch(e){}}
function hsh(salt,pw){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');});}
async function verify(name,pw){var u=users()[name.toLowerCase()];return !!u&&(await hsh(u.salt,pw))===u.hash;}
function setMe(name){ME=name;try{if(name)localStorage.setItem('rmk_cur',name.toLowerCase());else localStorage.removeItem('rmk_cur');}catch(e){}
  KEY=name?'rmk_u_'+name.toLowerCase():'rmk_v1';S=load();applyQ();$('who').textContent=name?'Masuk sebagai '+name:'Belum masuk (tamu)';ui();}
function renderAcc(){var b=$('accBox');
  if(ME){b.innerHTML='<p>Masuk sebagai <b>'+ME+'</b>. Rekor dan riwayat tersimpan per akun.</p><button class="btn" id="aOut" style="width:100%">KELUAR</button>';$('aOut').onclick=function(){setMe(null);renderAcc();};return;}
  b.innerHTML='<input class="in" id="aU" placeholder="Username (3-16 huruf/angka)" maxlength="16" autocapitalize="none" autocomplete="off"><input class="in" id="aP" type="password" placeholder="Sandi (min. 4 karakter)"><div class="grid"><button class="btn" id="aIn">MASUK</button><button class="btn" id="aReg">DAFTAR</button></div><p id="aMsg" style="color:#ff9b9b;min-height:22px"></p><p style="opacity:.7;font-size:12px">Akun disimpan di perangkat ini saja (belum online). Sandi diamankan dengan hash.</p>';
  function msg(t){$('aMsg').textContent=t;}
  $('aReg').onclick=async function(){var n=$('aU').value.trim(),p=$('aP').value,us=users();
    if(!/^[A-Za-z0-9_.-]{3,16}$/.test(n))return msg('Username 3-16 karakter: huruf, angka, _ . -');
    if(p.length<4)return msg('Sandi minimal 4 karakter.');if(us[n.toLowerCase()])return msg('Username sudah dipakai.');
    if(!window.crypto||!crypto.subtle)return msg('Perangkat tidak mendukung penyimpanan sandi aman.');
    var salt=Array.from(crypto.getRandomValues(new Uint8Array(8))).map(function(x){return x.toString(16);}).join('');
    us[n.toLowerCase()]={name:n,salt:salt,hash:await hsh(salt,p)};putUsers(us);setMe(n);renderAcc();};
  $('aIn').onclick=async function(){var n=$('aU').value.trim(),u=users()[n.toLowerCase()];
    if(!u||!(await verify(n,$('aP').value)))return msg('Username atau sandi salah.');setMe(u.name);renderAcc();};}
// ---- tantangan 2 pemain (bergiliran, acakan sama) ----
var chMode='time';
function renderCh(){var b=$('chBox');
  if(!ME){b.innerHTML='<p>Masuk dulu lewat menu <b>AKUN</b> untuk menantang pemain lain.</p><button class="btn" data-go="account" style="width:100%">KE AKUN</button>';return;}
  b.innerHTML='<p><b>'+ME+'</b> menantang akun lain di perangkat ini. Kedua pemain mendapat acakan yang sama dan bermain bergiliran. Level: <b>'+LEVELS[S.level].n+'</b> (ubah di Pilih Level).</p><button class="lv'+(chMode==='time'?' sel':'')+'" data-m="time"><b>ADU CEPAT</b><small>Waktu tercepat menang</small></button><button class="lv'+(chMode==='moves'?' sel':'')+'" data-m="moves"><b>ADU HEMAT</b><small>Gerakan paling sedikit menang</small></button><h3>Login lawan</h3><input class="in" id="cU" placeholder="Username lawan" maxlength="16" autocapitalize="none"><input class="in" id="cP" type="password" placeholder="Sandi lawan"><button class="btn main" id="cGo" style="width:100%">MULAI TANTANGAN</button><p id="cMsg" style="color:#ff9b9b;min-height:22px"></p>';
  b.querySelectorAll('[data-m]').forEach(function(x){x.onclick=function(){chMode=x.dataset.m;b.querySelectorAll('[data-m]').forEach(function(y){y.classList.toggle('sel',y===x);});};});
  $('cGo').onclick=async function(){var n=$('cU').value.trim(),u=users()[n.toLowerCase()],m=$('cMsg');
    if(n.toLowerCase()===ME.toLowerCase()){m.textContent='Lawan harus akun lain.';return;}
    if(!u||!(await verify(n,$('cP').value))){m.textContent='Username atau sandi lawan salah.';return;}
    if(run||busy)return;CH={p:[ME,u.name],mode:chMode,seed:Math.floor(Math.random()*2147483647),idx:0,res:[],next:false};
    go('game');resetState();setTimeout(shuffle,500);};}
function chWin(tm){CH.res[CH.idx]={t:tm,m:moves};celebrate=true;$('wTime').textContent=fmt(tm);$('wMoves').textContent=moves;
  if(CH.idx===0){CH.next=true;$('wTitle').textContent='GILIRAN SELESAI';$('wLv').textContent=CH.p[0]+' selesai!';$('wRec').textContent='Sekarang giliran '+CH.p[1]+' dengan acakan yang sama.';$('wAgain').textContent='GILIRAN '+CH.p[1].toUpperCase();}
  else{var a=CH.res[0],b=CH.res[1],k=CH.mode==='time'?'t':'m',w=a[k]===b[k]?-1:(a[k]<b[k]?0:1);
    $('wTitle').textContent=w<0?'SERI!':'MENANG!';$('wLv').textContent=w<0?'Hasil sama':'🏆 Pemenang: '+CH.p[w];
    $('wRec').innerHTML=CH.p[0]+': '+fmt(a.t)+' · '+a.m+' gerakan<br>'+CH.p[1]+': '+fmt(b.t)+' · '+b.m+' gerakan';$('wAgain').textContent='TANTANG LAGI';
    [523,659,784,1047].forEach(function(f,i){setTimeout(function(){beep(f,.25,.08);},i*160);});}
  $('win').classList.add('on');ui();}
// ---- latihan interaktif ----
var LI=0,LS=[
 {t:`1. Mengenal warna`,x:`Rubik 3×3 punya 6 warna: putih (U/atas), kuning (D/bawah), oranye (L/kiri), merah (R/kanan), hijau (F/depan), biru (B/belakang). Warna di tengah tiap sisi tidak pernah berpindah. Putar kubus dengan jari untuk melihatnya.`,s:``},
 {t:`2. Mengenal sisi`,x:`U=Up (atas), D=Down (bawah), L=Left (kiri), R=Right (kanan), F=Front (depan), B=Back (belakang). Tonton tiap sisi diputar satu per satu.`,s:`U D L R F B`},
 {t:`3. Cara memutar`,x:`Huruf saja = searah jarum jam jika dilihat dari sisi itu. Tanda ' = berlawanan arah. R lalu R' membuat kubus kembali seperti semula.`,s:`R R' U U'`},
 {t:`4. Lapisan pertama`,x:`Buat silang putih di sisi U, lalu pasang 4 sudut putih. Untuk memasang sudut, ulangi R U R' U' sampai sudut masuk ke tempatnya.`,s:`R U R' U'`},
 {t:`5. Lapisan kedua`,x:`Masukkan 4 sisi tengah (tanpa warna kuning). Contoh memasukkan ke kanan: U R U' R' U' F' U F.`,s:`U R U' R' U' F' U F`},
 {t:`6. Lapisan terakhir`,x:`Buat silang kuning dengan F R U R' U' F', lalu posisikan dan putar sudut sampai semua sisi seragam.`,s:`F R U R' U' F'`}];
function renderLesson(){var l=LS[LI];
  $('lesson').innerHTML='<h3>'+l.t+'</h3><p>'+l.x+'</p>'+(l.s?'<p><b>Gerakan:</b> '+l.s+'</p>':'')+'<div class="grid" style="grid-template-columns:1fr 2fr 1fr"><button class="btn" id="lP">◀</button><button class="btn" id="lD"'+(l.s?'':' disabled')+'>PERAGAKAN</button><button class="btn" id="lN">▶</button></div><p style="text-align:center;opacity:.7;font-size:12px;margin:8px 0 0">Pelajaran '+(LI+1)+' dari '+LS.length+'</p>';
  $('lP').onclick=function(){if(LI>0&&!run&&!busy){LI--;resetState();renderLesson();}};
  $('lN').onclick=function(){if(LI<LS.length-1&&!run&&!busy){LI++;resetState();renderLesson();}};
  $('lD').onclick=function(){if(run||busy||!l.s)return;resetState();locked=true;l.s.split(' ').forEach(function(n){Q.push({n:n,ms:450});});drain();};}
var cu=null;try{cu=localStorage.getItem('rmk_cur');}catch(e){}
var uu=users();if(cu&&uu[cu])setMe(uu[cu].name);else setMe(null);
$('zIn').onclick=function(){distT=Math.max(6.5,distT-1.5);};$('zOut').onclick=function(){distT=Math.min(16,distT+1.5);};
var imm=false;
function setImm(on){imm=on;$('game').classList.toggle('imm',on);
  try{if(on&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(function(){});
    else if(!on&&document.fullscreenElement)document.exitFullscreen();}catch(e){}ui();}
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&imm)setImm(false);});
$('fsBtn').onclick=function(){setImm(!imm);};
var armed=false,celebrate=false,AC=null;
function beep(f,d,v){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=v||.06;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
function win(){armed=false;tStop();locked=true;var tm=Math.round(tNow());if(CH){chWin(tm);return;}var lv=S.level,b=S.best[lv],rec=!b||tm<b.time||(tm===b.time&&moves<b.moves);
  if(rec)S.best[lv]={time:tm,moves:moves,date:Date.now()};
  S.plays++;S.history.push({level:lv,time:tm,moves:moves,date:Date.now()});if(S.history.length>20)S.history.shift();save();
  document.getElementById('wLv').textContent='Level '+LEVELS[lv].n;document.getElementById('wTime').textContent=fmt(tm);document.getElementById('wMoves').textContent=moves;
  document.getElementById('wRec').textContent=rec?'🎉 Rekor baru!':'';document.getElementById('wTitle').textContent='SELAMAT!';document.getElementById('wAgain').textContent='MAIN LAGI';
  document.getElementById('win').classList.add('on');celebrate=true;ui();
  var cols=['#ff4d4d','#ffd23f','#3ddc84','#3da5ff','#b66bff','#ff7a00'];
  for(var i=0;i<45;i++){var d=document.createElement('div');d.className='cf';d.style.left=Math.random()*100+'vw';d.style.background=cols[i%6];d.style.animationDuration=(2+Math.random()*2.5)+'s';d.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(d);setTimeout(function(x){x.remove();}.bind(null,d),5500);}
  [523,659,784,1047].forEach(function(f,i){setTimeout(function(){beep(f,.25,.08);},i*160);});}
document.getElementById('wAgain').onclick=function(){$('win').classList.remove('on');celebrate=false;locked=false;
  if(CH){if(CH.next){CH.next=false;CH.idx=1;}else{CH.idx=0;CH.res=[];CH.seed=Math.floor(Math.random()*2147483647);}}
  shuffle();};
document.getElementById('wMenu').onclick=function(){document.getElementById('win').classList.remove('on');celebrate=false;go('menu');};
function canAct(){return !paused&&!locked&&!(busy&&!run)&&Q.length<=6;}
function userMove(n){if(!canAct())return;redo.length=0;lastTip=n;hist.push(n);moves++;started=true;tStart();Q.push({n:n});if(!run)drain();ui();}
function undo(){if(!canAct()||!hist.length)return;var n=hist.pop();redo.push(n);moves--;Q.push({n:inv(n)});if(!run)drain();ui();}
function redoMove(){if(!canAct()||!redo.length)return;var n=redo.pop();hist.push(n);moves++;Q.push({n:n});if(!run)drain();ui();}
function resetState(){Q.length=0;hist.length=0;redo.length=0;moves=0;tEl=0;tRun=false;started=false;paused=false;locked=false;armed=false;celebrate=false;document.getElementById('win').classList.remove('on');
  eng=RubikEngine.create();cubies.forEach(function(c){var h=c.userData.home;c.position.set(h[0],h[1],h[2]);c.quaternion.set(0,0,0,1);});ui();stat();}
function shuffle(){if(run||busy||paused)return;resetState();var cnt=LEVELS[S.level].scramble,seq,t,rnd=CH?mul(CH.seed):Math.random;
  do{seq=[];var last='';for(var i=0;i<cnt;i++){var f;do{f='ULFRBD'[Math.floor(rnd()*6)];}while(f===last);last=f;seq.push(rnd()<.5?f:f+"'");}
    t=RubikEngine.create();seq.forEach(function(x){t.move(x);});}while(t.isSolved());
  locked=true;armed=true;seq.forEach(function(x){Q.push({n:x,ms:80});});drain();}
var FC={U:'#ffffff',D:'#ffd400',L:'#ff7a00',R:'#d80f1e',F:'#00a550',B:'#0a4bd8'};
['','\''].forEach(function(sfx){['U','L','F','R','B','D'].forEach(function(f){
  var bt=document.createElement('button');bt.className='mv';bt.textContent=f+sfx;bt.style.borderBottomColor=FC[f];bt.setAttribute('aria-label','Gerakan '+f+sfx);
  bt.onclick=function(){userMove(f+sfx);};
  document.getElementById('pad').appendChild(bt);});});
[['M',''],['E',''],['S',''],['M',"'"],['E',"'"],['S',"'"]].forEach(function(a){var bt=document.createElement('button'),nm=a[0]+a[1];bt.className='mv';bt.textContent=nm;bt.style.borderBottomColor='#8b5cf6';bt.setAttribute('aria-label','Gerakan tengah '+nm);bt.onclick=function(){userMove(nm);};document.getElementById('pad').appendChild(bt);});
[['ACAK',shuffle],['RESET',function(){if(run||busy)return;resetState();}],['↶ UNDO',undo],['↷ REDO',redoMove],['⏸ JEDA',function(){if(run||busy)return;paused=!paused;if(paused)tStop();else if(started)tStart();ui();}]].forEach(function(a){
  var b=document.createElement('button');b.className='btn';b.textContent=a[0];b.onclick=a[1];document.getElementById('ctl').appendChild(b);});
setInterval(function(){if(cur!=='game'&&tRun){tStop();autoP=true;}else if(cur==='game'&&autoP&&!paused){autoP=false;if(started)tStart();}ui();},250);ui();
document.getElementById('engTest').onclick=async function(){
  if(busy)return;busy=true;var b=this;b.disabled=true;
  var seq=["R","U","R'","U'"],M=RubikEngine.MOVES,n=0;
  for(var r=0;r<6;r++)for(var s=0;s<4;s++){var f=seq[s][0],m=M[f],d=seq[s].length>1?-m[2]:m[2];
    n++;b.textContent='Memutar… '+n+'/24';await turn(m[0],m[1],d,160);}
  stat('Setelah 24 gerakan (R U R\' U\') x6 kubus kembali ke awal.');
  b.textContent='UJI MESIN RUBIK';b.disabled=false;busy=false;};
var dist=9.5, distT=9.5, targetY=0, targetS=1;
function resize(){
  var w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();
function applyQ(){renderer.setPixelRatio(S.eco?1:Math.min(window.devicePixelRatio||1,2));resize();}

// ---------- Kontrol sentuh: geser = pandangan, cubit = zoom ----------
var layerDrag=null,ray=new THREE.Raycaster();
canvas.addEventListener('contextmenu',function(e){e.preventDefault();});
function pick(e){var r=canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),camera);
  var hit=ray.intersectObjects(orient.children.filter(function(o){return o!==pv;}),true)[0];
  if(!hit||!hit.face)return null;var c=hit.object.parent;if(cubies.indexOf(c)<0)return null;
  var q=new THREE.Quaternion();orient.getWorldQuaternion(q).invert();
  var n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld).applyQuaternion(q);
  var big=['x','y','z'].reduce(function(a,k){return Math.abs(n[k])>Math.abs(n[a])?k:a;},'x'),nn=new THREE.Vector3();nn[big]=Math.sign(n[big]);
  return {sx:e.clientX,sy:e.clientY,pos:c.position.clone().round(),n:nn};}
function scr(v){return orient.localToWorld(v.clone()).project(camera);}
function swipe(e){var d=layerDrag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(Math.hypot(dx,dy)<16)return;layerDrag=null;
  var best=null,bd=-1e9,p0=scr(d.pos);
  ['x','y','z'].forEach(function(k){if(d.n[k])return;[1,-1].forEach(function(s){var t=new THREE.Vector3();t[k]=s;
    var p1=scr(d.pos.clone().add(t)),sx=(p1.x-p0.x)*innerWidth/2,sy=-(p1.y-p0.y)*innerHeight/2,dot=(sx*dx+sy*dy)/(Math.hypot(sx,sy)||1);
    if(dot>bd){bd=dot;best=t;}});});
  var a=new THREE.Vector3().crossVectors(d.n,best),k=['x','y','z'].filter(function(c){return a[c];})[0];
  if(!k)return;var s=a[k]>0?1:-1,layer=d.pos[k];
  var M=RubikEngine.MOVES;for(var f in M){if(M[f][0]===k&&M[f][1]===layer){userMove(s===M[f][2]?f:f+"'");break;}}}
var ptrs=new Map(),lastPinch=0,qx=new THREE.Quaternion(),qy=new THREE.Quaternion(),idle=0;
var viewable=function(){return cur==='menu'||cur==='game'||cur==='practice';};
canvas.addEventListener('pointerdown',function(e){canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});lastPinch=0;idle=0;layerDrag=(ptrs.size===2&&S.direct&&cur==='game'&&!paused&&!locked)?pick(e):null;if(layerDrag)layerDrag.id=e.pointerId;});
canvas.addEventListener('pointermove',function(e){
  var p=ptrs.get(e.pointerId);if(!p||!viewable())return;if(ptrs.size===2&&S.direct&&cur==='game'){if(layerDrag&&e.pointerId===layerDrag.id)swipe(e);return;}
  if(ptrs.size===1){
    var dx=e.clientX-p.x,dy=e.clientY-p.y;
    qy.setFromAxisAngle(new THREE.Vector3(0,1,0),dx*0.009);
    qx.setFromAxisAngle(new THREE.Vector3(1,0,0),dy*0.009);
    orient.quaternion.premultiply(qy).premultiply(qx).normalize();
  }
  p.x=e.clientX;p.y=e.clientY;
  if(ptrs.size===2){
    var a=Array.from(ptrs.values()),d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
    if(lastPinch)distT=Math.min(16,Math.max(6.5,distT*lastPinch/d));
    lastPinch=d;
  }
});
function up(e){ptrs.delete(e.pointerId);lastPinch=0;layerDrag=null;}
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',function(e){e.preventDefault();distT=Math.min(16,Math.max(6.5,distT+e.deltaY*0.01));},{passive:false});

// ---------- Loop render ----------
var clock=new THREE.Clock(),fr=false;
function tick(){
  requestAnimationFrame(tick);
  if(S.eco&&(fr=!fr))return;var dt=Math.min(clock.getDelta(),0.05);
  // posisi & ukuran kubus menyesuaikan layar aktif
  var inMenu=cur==='menu',inPractice=cur==='practice';
  var portrait=innerHeight>innerWidth;
  targetY=inMenu?(portrait?0.5:0.3):(inPractice?(portrait?1.4:0):0);
  targetS=inMenu?(portrait?0.68:0.9):1;
  if(!viewable()){targetS=0.001;}
  cubeRoot.position.y+=(targetY-cubeRoot.position.y)*Math.min(1,dt*6);
  var tx=(!portrait&&!imm&&cur==='game'&&innerHeight<520)?-2.4:0;cubeRoot.position.x+=(tx-cubeRoot.position.x)*Math.min(1,dt*6);
  var s=cubeRoot.scale.x+(targetS-cubeRoot.scale.x)*Math.min(1,dt*6);cubeRoot.scale.setScalar(s);
  dist+=(distT-dist)*Math.min(1,dt*8);
  var fit=portrait?Math.max(1,1.15*(innerHeight/innerWidth)*0.62):1; // jaga kubus muat di layar sempit
  camera.position.set(0,0,dist*(portrait?Math.max(1,0.55*innerHeight/innerWidth):1));
  camera.lookAt(0,0,0);
  idle+=dt;if(celebrate){qy.setFromAxisAngle(new THREE.Vector3(0,1,0),dt*2.2);orient.quaternion.premultiply(qy).normalize();}
  if(S.auto&&inMenu&&ptrs.size===0){
    qy.setFromAxisAngle(new THREE.Vector3(0,1,0),dt*0.45);orient.quaternion.premultiply(qy).normalize();
  }
  if(viewable()||cubeRoot.scale.x>0.02)renderer.render(scene,camera);else renderer.clear();
}
tick();
go('menu');
})();
