(function(){
// ---------- Penyimpanan lokal ----------
var KEY='rmk_v1', DEF={sound:true,auto:true,level:'pemula',size:3,plays:0,best:{pemula:null,menengah:null,ahli:null},history:[]};
function load(){var o;try{o=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){o=Object.assign({},DEF);}o.direct=true;return o;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var S=load();
var LEVELS={pemula:{n:'Pemula',d:'Acakan ringan, panduan notasi',scramble:8},menengah:{n:'Menengah',d:'Acakan lebih banyak, timer aktif',scramble:20},ahli:{n:'Ahli',d:'Acakan kompleks, kejar waktu terbaik',scramble:25}};

// ---------- Navigasi ----------
var cur='menu',CH=null,DY=null,SC=null;
function go(id){
  document.querySelectorAll('.screen').forEach(function(s){s.classList.toggle('on',s.id===id);});
  cur=id;if(id!=='game')setImm(false);if(id==='menu'){var was=CH||DY||SC;CH=null;DY=null;SC=null;if(was&&!run&&!busy)resetState();}if(id==='practice'&&!run&&!busy){resetState();renderPractice();}if(id==='game'&&(eng.N!==curSize()||!armed)&&!run&&!busy)resetState();if(id==='account')renderAcc();if(id==='challenge'){renderCh();renderDy();}if(id==='board')renderBoard();if(id==='notes')renderNotes();if(id==='timer')renderTimer();if(id!=='timer')tmReset();if(id==='records')renderRec(); if(id==='level')renderLv(); if(id==='settings')renderSet();
  document.getElementById('lvBadge').textContent=LEVELS[S.level].n;
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)go(b.dataset.go);});

function renderLv(){
  var h='<h3>Model Rubik</h3><div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:10px">'+SIZES.map(function(z){return '<button class="btn" data-sz="'+z+'" style="font-size:'+(typeof z==='number'?16:13)+'px;'+((S.size||3)===z?'border:2px solid var(--yel);background:rgba(255,210,63,.2);':'')+'">'+szs(z)+'</button>';}).join('')+'</div><h3>Level</h3>';Object.keys(LEVELS).forEach(function(k){var l=LEVELS[k];
    h+='<button class="lv'+(S.level===k?' sel':'')+'" data-lv="'+k+'"><b>'+l.n+'</b><small>'+l.d+' · '+scrCount(l)+' gerakan acak</small></button>';});
  var p=document.getElementById('lvList');p.innerHTML=h;p.querySelectorAll('[data-sz]').forEach(function(b){b.onclick=function(){setSize(/^\d$/.test(b.dataset.sz)?+b.dataset.sz:b.dataset.sz);renderLv();};});
  p.querySelectorAll('[data-lv]').forEach(function(b){b.onclick=function(){S.level=b.dataset.lv;save();go('game');};});
}
function fmt(ms){var s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function renderRec(){
  var h='<button class="btn" data-go="board" style="width:100%;margin-bottom:10px">🌐 PERINGKAT ONLINE</button><h3>Waktu terbaik</h3>';
  SIZES.filter(function(z){return z===(S.size||3)||Object.keys(LEVELS).some(function(k){return S.best[z===3?k:k+'@'+z];});}).forEach(function(z){Object.keys(LEVELS).forEach(function(k){var b=S.best[z===3?k:k+'@'+z];h+='<div class="row"><span>'+szs(z)+' '+LEVELS[k].n+'</span><b>'+(b?fmt(b.time)+' · '+b.moves+' gerakan':'—')+'</b></div>';});});
  h+='<h3>Statistik</h3><div class="row"><span>Jumlah permainan</span><b>'+S.plays+'</b></div><h3>Riwayat terakhir</h3>';
  S.history.slice(-5).reverse().forEach(function(g){h+='<div class="row"><span>'+szs(g.size||3)+' '+LEVELS[g.level].n+'</span><b>'+fmt(g.time)+' · '+g.moves+' gerakan</b></div>';});
  if(!S.history.length)h+='<p style="opacity:.7">Belum ada permainan selesai.</p>';
  h+=achHtml();document.getElementById('recList').innerHTML=h;
}
function renderSet(){
  document.getElementById('swSound').classList.toggle('on',S.sound);
  document.getElementById('swAuto').classList.toggle('on',S.auto);document.getElementById('swEco').classList.toggle('on',!!S.eco);document.getElementById('swVib').classList.toggle('on',S.vib!==false);document.getElementById('swMus').classList.toggle('on',!!S.music);renderTheme();
}
document.getElementById('swSound').onclick=function(){S.sound=!S.sound;save();renderSet();};
document.getElementById('swAuto').onclick=function(){S.auto=!S.auto;save();renderSet();};

document.getElementById('swEco').onclick=function(){S.eco=!S.eco;save();renderSet();applyQ();};
document.getElementById('swVib').onclick=function(){S.vib=(S.vib===false);save();renderSet();vib(30);};
document.getElementById('swMus').onclick=function(){S.music=!S.music;save();renderSet();if(S.music)startMusic();else stopMusic();};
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
var bodyMat=new THREE.MeshLambertMaterial({color:0x14141c,side:THREE.DoubleSide});
var bodyGeo=new THREE.BoxGeometry(0.96,0.96,0.96);
var stGeo=new THREE.PlaneGeometry(0.82,0.82);
var stMat={};function sticker(color,pos,rot){
  var m=new THREE.Mesh(stGeo,stMat[color]||(stMat[color]=new THREE.MeshLambertMaterial({color:color})));
  m.position.copy(pos);m.rotation.set(rot[0],rot[1],rot[2]);return m;
}
var polyCore=null;
function buildPoly(e){var V=THREE.Vector3,ex={a:0x8be000,b:0x8e44ad,c:0xff69b4,d:0x4fc3f7,e:0x9e9e9e,f:0xe8d9b0};for(var q in ex)if(COL[q]===undefined)COL[q]=ex[q];
  e.cubies.forEach(function(ec){var g=new THREE.Group(),bp=[];
    function tri(a,b,d){bp.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z);}
    var stk=[];
    ec.stickers.forEach(function(s){var P=s.poly.map(function(r){return new V(r[0],r[1],r[2]);}),n0=new V(s.n0[0],s.n0[1],s.n0[2]),m=P.length,c=new V();
      P.forEach(function(p){c.add(p);});c.multiplyScalar(1/m);var Q=P.map(function(p){return p.clone().multiplyScalar(0.78);});
      for(var i=0;i<m;i++){var j=(i+1)%m;tri(P[i],P[j],Q[j]);tri(P[i],Q[j],Q[i]);tri(P[i],P[j],c);if(i>0&&i<m-1)tri(Q[0],Q[i],Q[i+1]);}
      var lift=n0.clone().multiplyScalar(0.012),cc=c.clone().add(lift),pts=P.map(function(p){return p.clone().sub(c).multiplyScalar(0.9).add(c).add(lift);}),sp=[];
      var flip=new V().crossVectors(pts[0].clone().sub(cc),pts[1].clone().sub(cc)).dot(n0)<0;
      for(i=0;i<m;i++){var a=pts[i],b=pts[(i+1)%m];if(flip){var t=a;a=b;b=t;}sp.push(cc.x,cc.y,cc.z,a.x,a.y,a.z,b.x,b.y,b.z);}
      stk.push({sp:sp,c:s.c});});
    var bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bg.computeVertexNormals();g.add(new THREE.Mesh(bg,bodyMat));
    stk.forEach(function(s){var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(s.sp,3));sg.computeVertexNormals();var k=COL[s.c];
      var m=new THREE.Mesh(sg,stMat[k]||(stMat[k]=new THREE.MeshLambertMaterial({color:k})));m.userData.c=s.c;g.add(m);});
    g.userData.p0=ec.pos0;orient.add(g);cubies.push(g);});
  polyCore=new THREE.Mesh(new THREE.SphereGeometry(e.inR*0.6,18,14),bodyMat);orient.add(polyCore);orient.scale.setScalar(1);}
function buildCube(e){cubies.forEach(function(c){orient.remove(c);});cubies.length=0;if(polyCore){orient.remove(polyCore);polyCore=null;}if(e.poly){buildPoly(e);return;}
  var V=THREE.Vector3;
  e.cubies.forEach(function(ec){var c=new THREE.Group();c.position.set(ec.pos[0]/2,ec.pos[1]/2,ec.pos[2]/2);
    c.add(new THREE.Mesh(bodyGeo,bodyMat));
    ec.stickers.forEach(function(s){var k=COL[s.c],nv=new V(s.n[0],s.n[1],s.n[2]);
      var m=new THREE.Mesh(stGeo,stMat[k]||(stMat[k]=new THREE.MeshLambertMaterial({color:k})));
      m.userData.c=s.c;m.position.copy(nv).multiplyScalar(0.485);m.quaternion.setFromUnitVectors(new V(0,0,1),nv);c.add(m);});
    orient.add(c);cubies.push(c);});
  orient.scale.setScalar(3/e.N);}
buildCube(RubikEngine.create(S.size||3));
orient.rotation.set(0.5,-0.7,0); // sudut pandang awal: lihat U, F, R

var eng=RubikEngine.create(S.size||3),busy=false;
var AXN={x:0,y:1,z:2};
function inSync(){if(eng.poly)return eng.cubies.length===cubies.length&&eng.cubies.every(function(ec,i){var p=new THREE.Vector3().fromArray(cubies[i].userData.p0).applyQuaternion(cubies[i].quaternion);return p.distanceTo(new THREE.Vector3().fromArray(ec.pos))<.02;});return eng.cubies.length===cubies.length&&eng.cubies.every(function(ec,i){var v=cubies[i].position;return Math.abs(v.x*2-ec.pos[0])<.02&&Math.abs(v.y*2-ec.pos[1])<.02&&Math.abs(v.z*2-ec.pos[2])<.02;});}
var pv=new THREE.Group();orient.add(pv);
function turnPoly(axis,layer,dir,ms){return new Promise(function(done){
  var mv=eng.moves[layer],idx=eng.inLayer(axis,layer),ax=new THREE.Vector3(mv.axis[0],mv.axis[1],mv.axis[2]);eng.rotate(axis,layer,dir);
  var base=idx.map(function(i){return cubies[i].quaternion.clone();}),t0=performance.now(),qa=new THREE.Quaternion(),ang=dir*mv.ang;
  (function step(){var k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    qa.setFromAxisAngle(ax,ang*e);idx.forEach(function(i,j){cubies[i].quaternion.copy(qa).multiply(base[j]);});
    if(k<1){requestAnimationFrame(step);return;}done();})();});}
function turn(axis,layer,dir,ms){if(eng.poly)return turnPoly(axis,layer,dir,ms);return new Promise(function(done){
  var idx=eng.inLayer(axis,layer);eng.rotate(axis,layer,dir); // data internal diperbarui
  pv.rotation.set(0,0,0);pv.updateMatrixWorld(true);idx.forEach(function(i){pv.attach(cubies[i]);});
  var t0=performance.now();
  (function step(){var k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    pv.rotation[axis]=dir*Math.PI/2*e;
    if(k<1){requestAnimationFrame(step);return;}
    pv.rotation[axis]=dir*Math.PI/2;pv.updateMatrixWorld(true);
    idx.forEach(function(i){var c=cubies[i];orient.attach(c);
      c.position.set(Math.round(c.position.x*2)/2,Math.round(c.position.y*2)/2,Math.round(c.position.z*2)/2);
      var m=new THREE.Matrix4().makeRotationFromQuaternion(c.quaternion),el=m.elements;
      [0,1,2,4,5,6,8,9,10].forEach(function(j){el[j]=Math.round(el[j]);});c.quaternion.setFromRotationMatrix(m);});
    done();})();});}
var tests=RubikEngine.selfTest(),passed=tests.filter(function(t){return t.ok;}).length;
function stat(extra){document.getElementById('engStat').innerHTML=
 'Tes internal: <b style="color:'+(passed===tests.length?'#3ddc84':'#ff6b6b')+'">'+passed+'/'+tests.length+' lulus</b><br>Keadaan: <b>'+(eng.isSolved()?'tersusun ✓':'teracak')+'</b> · Visual-data: <b>'+(inSync()?'sinkron ✓':'TIDAK sinkron ✗')+'</b>'+(extra?'<br>'+extra:'');}
stat();
var Q=[],run=false;
var hist=[],redo=[],moves=0,tEl=0,tRun=false,tLast=0,paused=false,locked=false,started=false,autoP=false;
var inv=RubikEngine.invert;
function tNow(){return tEl+(tRun?performance.now()-tLast:0);}
function tStart(){if(!tRun&&!paused){tRun=true;tLast=performance.now();}}
function tStop(){if(tRun){tEl+=performance.now()-tLast;tRun=false;}}
function ui(){var t=document.getElementById('tm'),c=document.getElementById('ctl').children;if(!t||c.length<5)return;
  t.textContent='⏱ '+fmt(tNow());document.getElementById('mc').textContent='Gerakan: '+moves;
  var tp=document.getElementById('tip'),on=(S.level==='pemula'&&!CH&&!DY&&!SC)||!!hintMsg;tp.style.display=on?'block':'none';
  if(on)tp.textContent=hintMsg?hintMsg:lastTip?(lastTip+' = putar lapisan '+(lastTip.indexOf("'")>0?'berlawanan':'searah')+' jarum jam'):'Pemula: mulai dari silang putih di sisi atas (U). Tekan gerakan untuk melihat artinya.';
  document.getElementById('lvBadge').textContent=CH?('Giliran: '+CH.p[CH.idx]):DY?'Harian':SC?'Kode':LEVELS[S.level].n;
  var sb=document.getElementById('solveBtn');sb.style.display=((eng.N===2||eng.N===3)&&!CH&&!DY&&!SC)?'block':'none';var fb=document.getElementById('fsBtn');document.querySelector('#game h2').textContent=(typeof eng.N==='number'?'Rubik ':'')+szs(eng.N);fb.style.display=S.direct?'block':'none';document.getElementById('hud').textContent='⏱ '+fmt(tNow())+' · '+moves;
  document.getElementById('hint').textContent=S.direct?'Satu jari: putar pandangan · Dua jari: satu mengunci, satu menggeser stiker':'Geser untuk memutar pandangan · cubit untuk zoom';
  c[2].disabled=!hist.length||paused||locked;c[3].disabled=!redo.length||paused||locked;c[4].textContent=paused?'▶ LANJUT':'⏸ JEDA';}
async function drain(){run=true;busy=true;while(Q.length){var it=Q.shift();if(it.wait){await new Promise(function(r){setTimeout(r,it.wait);});continue;}var mv=it.mv;beep(it.ms?220:330,.07);vib(it.ms?0:14);await turn(mv.a,mv.i,mv.d,it.ms||(Q.length>2?90:200));}run=false;busy=false;locked=false;stat();ui();if(armed&&started&&eng.isSolved())win();if(replaying){replaying=false;hintMsg='';$('win').classList.add('on');ui();}}
var $=function(i){return document.getElementById(i);},lastTip='',NM={U:'Atas',D:'Bawah',L:'Kiri',R:'Kanan',F:'Depan',B:'Belakang',M:'Tengah kiri-kanan',E:'Tengah atas-bawah',S:'Tengah depan-belakang'};
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---- akun lokal (disimpan di perangkat ini) ----
var ME=null;
function users(){try{return JSON.parse(localStorage.getItem('rmk_users')||'{}');}catch(e){return {};}}
function putUsers(u){try{localStorage.setItem('rmk_users',JSON.stringify(u));}catch(e){}}
function hsh(salt,pw){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');});}
async function verify(name,pw){var u=users()[name.toLowerCase()];return !!u&&(await hsh(u.salt,pw))===u.hash;}
function setMe(name){ME=name;try{if(name)localStorage.setItem('rmk_cur',name.toLowerCase());else localStorage.removeItem('rmk_cur');}catch(e){}
  KEY=name?'rmk_u_'+name.toLowerCase():'rmk_v1';S=load();applyQ();if(THEMES)applyTheme();if(S.music)startMusic();else stopMusic();if(eng.N!==(S.size||3)&&cur!=='practice'&&!run&&!busy)resetState();$('who').textContent=name?'Masuk sebagai '+name:'Belum masuk (tamu)';ui();}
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
    $('wRec').innerHTML=CH.p[0]+': '+fmt(a.t)+' · '+a.m+' gerakan<br>'+CH.p[1]+': '+fmt(b.t)+' · '+b.m+' gerakan';$('wAgain').textContent='TANTANG LAGI';checkAch({mode:'duel'});
    [523,659,784,1047].forEach(function(f,i){setTimeout(function(){beep(f,.25,.08);},i*160);});}
  $('win').classList.add('on');ui();vib([60,40,60,40,140]);}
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
  $('lD').onclick=function(){if(run||busy||!l.s)return;resetState();locked=true;l.s.split(' ').forEach(function(n){Q.push({mv:RubikEngine.parse(n,eng.N),ms:450});});drain();};}
var cu=null;try{cu=localStorage.getItem('rmk_cur');}catch(e){}
var uu=users();if(cu&&uu[cu])setMe(uu[cu].name);else setMe(null);
$('zIn').onclick=function(){distT=Math.max(6.5,distT-1.5);};$('zOut').onclick=function(){distT=Math.min(16,distT+1.5);};
var imm=false;
function setImm(on){imm=on;$('game').classList.toggle('imm',on);
  try{if(on&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(function(){});
    else if(!on&&document.fullscreenElement)document.exitFullscreen();}catch(e){}ui();}
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&imm)setImm(false);});
$('fsBtn').onclick=function(){setImm(!imm);};
var trail=[],hintsUsed=0,hintMsg='',hintT=0,hiMat=new THREE.MeshLambertMaterial({color:0xffd23f,emissive:0xff9800,emissiveIntensity:.9,side:THREE.DoubleSide});
function vib(ms){try{if(ms&&S.vib!==false&&navigator.vibrate)navigator.vibrate(ms);}catch(e){}}
function trailApply(m){var t=trail[trail.length-1];if(t&&t.a===m.a&&t.i===m.i&&t.d===-m.d)trail.pop();else trail.push(m);}
function hint(){if(!armed||CH||DY||SC||paused||locked||run||busy||!trail.length)return;
  var m=RubikEngine.invert(trail[trail.length-1]),idx=eng.inLayer(m.a,m.i),nm=RubikEngine.nameOf(m,eng.N);hintsUsed++;beep(700,.12,.05);
  hintMsg='💡 Putar lapisan yang menyala: '+nm+' ('+(nm.indexOf("'")>0?'berlawanan':'searah')+' jarum jam dilihat dari sisi itu)';
  idx.forEach(function(i){cubies[i].children[0].material=hiMat;});clearTimeout(hintT);
  hintT=setTimeout(function(){cubies.forEach(function(c){c.children[0].material=bodyMat;});hintMsg='';ui();},5000);ui();}
// ---- tantangan harian ----
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function seedOf(k){return parseInt(k.replace(/-/g,''),10)*7919%2147483647;}
function renderDy(){var b=$('dyBox'),k=dayKey(),D=S.daily||{},y=new Date();y.setDate(y.getDate()-1);
  var alive=D.last===k||D.last===dayKey(y),done=D.last===k&&D.best;
  b.innerHTML='<h3>📅 Tantangan Harian · '+k+'</h3><p style="margin:0 0 8px">3×3 · 20 gerakan acak, sama untuk semua pemain hari ini. Tanpa petunjuk.</p>'
   +(done?'<p style="margin:0 0 8px">Terbaik hari ini: <b>'+fmt(D.best.time)+' · '+D.best.moves+' gerakan</b></p>':'')
   +(alive&&D.streak?'<p style="margin:0 0 8px">Beruntun: <b>'+D.streak+' hari</b>'+(done?'':' (selesaikan hari ini agar berlanjut)')+'</p>':'')
   +'<button class="btn main" id="dGo" style="width:100%">'+(done?'MAIN LAGI HARI INI':'MAIN HARI INI')+'</button>'
   +'<h3>🔗 Kode Acakan</h3><p style="margin:0 0 8px">Bagikan acakan yang sama ke teman: '+szs(S.size||3)+' · level '+LEVELS[S.level].n+'.</p>'
   +'<button class="btn" id="kMake" style="width:100%;margin-bottom:8px">BUAT & BAGIKAN KODE</button><p id="kOut" style="margin:0 0 8px"></p>'
   +'<input class="in" id="kIn" placeholder="Tempel kode, mis. RMK-3-20-1K2J3L" maxlength="24" autocapitalize="characters"><button class="btn" id="kGo" style="width:100%">MAIN DENGAN KODE</button><p id="kMsg" style="color:#ff9b9b;min-height:20px;margin:6px 0 0"></p>';
  $('dGo').onclick=function(){if(run||busy)return;DY={seed:seedOf(k),key:k};CH=null;SC=null;go('game');resetState();setTimeout(shuffle,500);};
  $('kMake').onclick=function(){var code='RMK-'+(S.size||3)+'-'+scrCount(LEVELS[S.level])+'-'+Math.floor(Math.random()*2147483647).toString(36).toUpperCase();
    $('kIn').value=code;$('kOut').innerHTML='Kode kamu: <b>'+code+'</b> (tekan MAIN DENGAN KODE untuk mencoba)';
    try{if(navigator.share)navigator.share({text:'Coba acakan Rubik ini di RUBIK MASTER KIRANA, kode: '+code});else if(navigator.clipboard)navigator.clipboard.writeText(code);}catch(e){}};
  $('kGo').onclick=function(){var m=/^RMK-([2-7PKM])-(\d{1,2})-([0-9A-Z]{1,8})$/.exec($('kIn').value.trim().toUpperCase());
    if(!m||+m[2]<5||+m[2]>80){$('kMsg').textContent='Kode tidak valid.';return;}if(run||busy)return;
    SC={size:(/\d/.test(m[1])?+m[1]:m[1]),count:+m[2],seed:parseInt(m[3],36)%2147483647,code:m[0]};DY=null;CH=null;go('game');resetState();setTimeout(shuffle,500);};}
function dyWin(tm){var k=DY.key,D=S.daily||{},y=new Date();y.setDate(y.getDate()-1);
  if(D.last!==k){D={last:k,streak:(D.last===dayKey(y)?(D.streak||0)+1:1),best:{time:tm,moves:moves}};S.plays++;}
  else if(tm<D.best.time||(tm===D.best.time&&moves<D.best.moves))D.best={time:tm,moves:moves};
  S.daily=D;save();checkAch({mode:'daily',streak:D.streak,time:tm,size:3,moves:moves,hints:0});celebrate=true;$('wTime').textContent=fmt(tm);$('wMoves').textContent=moves;
  $('wTitle').textContent='HARIAN SELESAI!';$('wLv').textContent='📅 '+k;$('wRec').textContent='Beruntun: '+D.streak+' hari · terbaik hari ini '+fmt(D.best.time);$('wAgain').textContent='COBA LAGI';
  $('win').classList.add('on');vib([60,40,60,40,140]);[523,659,784,1047].forEach(function(f,i){setTimeout(function(){beep(f,.25,.08);},i*160);});ui();}
function scWin(tm){checkAch({mode:'code',time:tm,size:SC.size,moves:moves,hints:0});celebrate=true;$('wTime').textContent=fmt(tm);$('wMoves').textContent=moves;
  $('wTitle').textContent='SELESAI!';$('wLv').textContent='Kode '+SC.code;$('wRec').textContent='Bagikan kode ini agar teman bisa menyaingi waktumu.';$('wAgain').textContent='COBA LAGI';
  $('win').classList.add('on');vib([60,40,60,40,140]);[523,659,784,1047].forEach(function(f,i){setTimeout(function(){beep(f,.25,.08);},i*160);});ui();}
// ---- tema warna ----
var THEMES={klasik:{n:'Klasik',c:{U:0xffffff,D:0xffd400,L:0xff7a00,R:0xd80f1e,F:0x00a550,B:0x0a4bd8}},
 pastel:{n:'Pastel',c:{U:0xfafafa,D:0xfff2a8,L:0xffc08a,R:0xff8a9b,F:0x9be5b0,B:0x9cc8ff}},
 kontras:{n:'Kontras tinggi',c:{U:0xffffff,D:0xf0e442,L:0xe69f00,R:0xd55e00,F:0x009e73,B:0x0072b2}},
 neon:{n:'Neon',c:{U:0xffffff,D:0xfff200,L:0xff6a00,R:0xff1744,F:0x00ff85,B:0x00b0ff}},
 kustom:{n:'Kustom',c:null}};
function themeCols(){var t=S.theme||'klasik';return t==='kustom'?Object.assign({},THEMES.klasik.c,S.custom||{}):(THEMES[t]||THEMES.klasik).c;}
function applyTheme(){var c=themeCols();for(var k in c)COL[k]=c[k];
  cubies.forEach(function(g){g.children.forEach(function(m,i){if(i&&m.userData.c){var k=COL[m.userData.c];m.material=stMat[k]||(stMat[k]=new THREE.MeshLambertMaterial({color:k}));}});});}
function hex(n){return '#'+('000000'+n.toString(16)).slice(-6);}
function renderTheme(){var b=$('themeBox'),t=S.theme||'klasik',h='<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
  Object.keys(THEMES).forEach(function(k){var c=k==='kustom'?themeCols():THEMES[k].c;
    h+='<button class="btn'+(t===k?' sel2':'')+'" data-th="'+k+'" style="min-height:58px;font-size:12px;padding:4px"><span style="display:flex;gap:2px;justify-content:center;margin-bottom:4px">'+['U','D','L','R','F','B'].map(function(f){return '<span style="width:12px;height:12px;border-radius:3px;background:'+hex(c[f])+'"></span>';}).join('')+'</span>'+THEMES[k].n+'</button>';});
  h+='</div>';
  if(t==='kustom'){var cc=themeCols();h+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">'+['U','D','L','R','F','B'].map(function(f){return '<label style="font-size:12px;text-align:center">'+f+'<input type="color" data-cf="'+f+'" value="'+hex(cc[f])+'" style="width:100%;height:40px;border:0;background:none;padding:0"></label>';}).join('')+'</div>';}
  b.innerHTML=h;
  b.querySelectorAll('[data-th]').forEach(function(x){x.onclick=function(){S.theme=x.dataset.th;if(S.theme==='kustom'&&!S.custom)S.custom={};save();applyTheme();renderTheme();};});
  b.querySelectorAll('[data-cf]').forEach(function(x){x.oninput=function(){S.custom=S.custom||{};S.custom[x.dataset.cf]=parseInt(x.value.slice(1),16);applyTheme();};x.onchange=function(){save();renderTheme();};});}
// ---- pencapaian ----
var ACH=[{id:'note',n:'Penulis cilik',d:'Tulis satu Catatan Kirana',t:function(c){return c.mode==='note';}},
 {id:'first',n:'Langkah pertama',d:'Selesaikan satu permainan',t:function(c){return c.mode==='normal'||c.mode==='daily'||c.mode==='code';}},
 {id:'ten',n:'Pemain setia',d:'Selesaikan 10 permainan',t:function(c){return (c.mode==='normal'||c.mode==='daily'||c.mode==='code')&&S.plays>=10;}},
 {id:'s2',n:'Penakluk 2×2',d:'Selesaikan Rubik 2×2',t:function(c){return c.mode==='normal'&&c.size===2;}},
 {id:'s4',n:'Penakluk 4×4',d:'Selesaikan Rubik 4×4',t:function(c){return c.mode==='normal'&&c.size===4;}},
 {id:'s5',n:'Legenda 5×5',d:'Selesaikan Rubik 5×5',t:function(c){return c.mode==='normal'&&c.size===5;}},
 {id:'s6',n:'Penakluk 6×6',d:'Selesaikan Rubik 6×6',t:function(c){return c.mode==='normal'&&c.size===6;}},
 {id:'s7',n:'Raksasa 7×7',d:'Selesaikan Rubik 7×7',t:function(c){return c.mode==='normal'&&c.size===7;}},
 {id:'pk',n:'Pemburu segitiga',d:'Selesaikan Pyraminx',t:function(c){return c.mode==='normal'&&c.size==='P';}},
 {id:'sk',n:'Penakluk Skewb',d:'Selesaikan Skewb',t:function(c){return c.mode==='normal'&&c.size==='K';}},
 {id:'mg',n:'Raja dodekahedron',d:'Selesaikan Megaminx',t:function(c){return c.mode==='normal'&&c.size==='M';}},
 {id:'sub2',n:'Cepat',d:'3×3 selesai di bawah 2 menit, tanpa petunjuk',t:function(c){return c.mode==='normal'&&c.size===3&&!c.hints&&c.time<120000;}},
 {id:'sub1',n:'Kilat',d:'3×3 selesai di bawah 1 menit, tanpa petunjuk',t:function(c){return c.mode==='normal'&&c.size===3&&!c.hints&&c.time<60000;}},
 {id:'pro',n:'Ahli sejati',d:'Selesaikan level Ahli tanpa petunjuk',t:function(c){return c.mode==='normal'&&c.lv==='ahli'&&!c.hints;}},
 {id:'d3',n:'Rajin 3 hari',d:'Tantangan Harian 3 hari beruntun',t:function(c){return c.mode==='daily'&&c.streak>=3;}},
 {id:'d7',n:'Rajin 7 hari',d:'Tantangan Harian 7 hari beruntun',t:function(c){return c.mode==='daily'&&c.streak>=7;}},
 {id:'code',n:'Pemburu kode',d:'Selesaikan acakan dari kode',t:function(c){return c.mode==='code';}},
 {id:'duel',n:'Sportif',d:'Selesaikan satu duel dua pemain',t:function(c){return c.mode==='duel';}}];
var toastT=0;
function toast(m,q){var t=$('toast');t.textContent=m;t.classList.add('on');if(!q){vib([40,30,80]);[880,1175,1568].forEach(function(f,i){setTimeout(function(){beep(f,.18,.06);},i*110);});}clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on');},4000);}
function checkAch(c){S.ach=S.ach||{};var nw=[];ACH.forEach(function(a){if(!S.ach[a.id]&&a.t(c)){S.ach[a.id]=Date.now();nw.push(a.n);}});
  if(nw.length){save();setTimeout(function(){toast('🏆 Pencapaian: '+nw.join(', '));},900);}}
function achHtml(){var A=S.ach||{},n=ACH.filter(function(a){return A[a.id];}).length,h='<h3>Pencapaian ('+n+'/'+ACH.length+')</h3>';
  ACH.forEach(function(a){h+='<div class="row"><span>'+(A[a.id]?'🏆 ':'🔒 ')+'<b>'+a.n+'</b><br><small style="opacity:.7">'+a.d+'</small></span></div>';});return h;}
// ---- pustaka algoritma ----
var PT='L',ALG=[
 {t:'Dasar',a:[{n:'Sexy move',s:"R U R' U'",d:'Dipakai berulang untuk memasang sudut lapisan pertama.'},
  {n:'Sisipkan sisi ke kanan',s:"U R U' R' U' F' U F",d:'Lapisan kedua: sisi di atas pindah ke slot kanan depan.'},
  {n:'Sisipkan sisi ke kiri',s:"U' L' U L U F U' F'",d:'Lapisan kedua: sisi di atas pindah ke slot kiri depan.'}]},
 {t:'OLL (membuat warna atas seragam)',a:[{n:'Garis',s:"F R U R' U' F'",d:'Pola garis menjadi silang.'},{n:'Hook (L)',s:"F U R U' R' F'",d:'Pola L menjadi silang.'},
  {n:'Sune',s:"R U R' U R U2 R'",d:'Mengorientasikan sudut (satu sudut menghadap atas).'},{n:'Anti-Sune',s:"R' U' R U' R' U2 R",d:'Kebalikan Sune.'},{n:'Bentuk T',s:"R U R' U' R' F R F'",d:'Pola T pada warna atas.'}]},
 {t:'PLL (menukar posisi lapisan atas)',a:[{n:'T-perm',s:"R U R' U' R' F R2 U' R' U' R U R' F'",d:'Menukar dua sudut dan dua sisi.'},{n:'Y-perm',s:"F R U' R' U' R U R' F' R U R' U' R' F R F'",d:'Menukar dua sudut berseberangan.'},
  {n:'Jb-perm',s:"R U R' F' R U R' U' R' F R2 U' R' U'",d:'Menukar dua sudut dan dua sisi bersebelahan.'},{n:'Ua-perm',s:"M2 U M U2 M' U M2",d:'Memutar tiga sisi searah jarum jam.'},{n:'Ub-perm',s:"M2 U' M U2 M' U' M2",d:'Memutar tiga sisi berlawanan arah.'},
  {n:'H-perm',s:"M2 U M2 U2 M2 U M2",d:'Menukar dua pasang sisi berseberangan.'},{n:'Z-perm',s:"M' U M2 U M2 U M' U2 M2",d:'Menukar dua pasang sisi bersebelahan.'}]}];
function expand(s){var r=[];s.split(' ').forEach(function(t){if(t[t.length-1]==='2'){var m=RubikEngine.parse(t.slice(0,-1),3);r.push(m,m);}else r.push(RubikEngine.parse(t,3));});return r;}
function demoAlg(s){if(run||busy)return;resetState();locked=true;var mv=expand(s);
  for(var i=mv.length-1;i>=0;i--)Q.push({mv:RubikEngine.invert(mv[i]),ms:60});Q.push({wait:900});mv.forEach(function(m){Q.push({mv:m,ms:420});});drain();}
function renderAlg(){var h='<p style="font-size:12px;opacity:.75;margin:0 0 6px">Tekan PERAGAKAN: kubus diatur ke kasusnya, lalu algoritma menyelesaikannya.</p>';
  ALG.forEach(function(g){h+='<h3>'+g.t+'</h3>';g.a.forEach(function(a){h+='<div class="row" style="display:block"><b>'+a.n+'</b><div style="font-family:monospace;font-size:13px;margin:2px 0 6px">'+a.s+'</div><button class="btn" data-alg="'+a.s+'" style="min-height:40px;width:100%">PERAGAKAN</button><div style="opacity:.7;font-size:12px;margin-top:4px">'+a.d+'</div></div>';});});
  $('lesson').innerHTML=h;$('lesson').querySelectorAll('[data-alg]').forEach(function(b){b.onclick=function(){demoAlg(b.dataset.alg);};});}
function renderPractice(){$('tabL').classList.toggle('sel2',PT==='L');$('tabA').classList.toggle('sel2',PT==='A');if(PT==='L')renderLesson();else renderAlg();}
$('tabL').onclick=function(){if(run||busy)return;PT='L';resetState();renderPractice();};
$('tabA').onclick=function(){if(run||busy)return;PT='A';resetState();renderPractice();};
applyTheme();
// ---- musik latar (sintesis, tanpa file) ----
var musT,musStep,MCH=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
function tone(f,d,v,ty){if(!AC||AC.state==='closed')return;try{var o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
function musicTick(){if(!S.music||document.hidden)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){return;}
  musStep=musStep||0;var ch=MCH[Math.floor(musStep/8)%4],i=musStep%8;
  if(i===0)tone(ch[0]/2,1.6,.05,'triangle');
  if(i%2===0||Math.random()<.4)tone(ch[(Math.random()*3)|0]*(Math.random()<.5?2:1),.9,.035,'sine');musStep++;}
function startMusic(){if(musT||!S.music)return;musT=setInterval(musicTick,300);}
function stopMusic(){if(musT)clearInterval(musT);musT=0;}
document.addEventListener('pointerdown',function(){if(S.music)startMusic();},true);
// ---- bagikan ke WhatsApp ----
var SHARE_URL='https://kirana-cantik-creator.github.io/rubik-master-kirana/';
function waShare(t){var u='https://wa.me/?text='+encodeURIComponent(t),w=null;try{w=window.open(u,'_blank');}catch(e){}if(!w)location.href=u;}
$('menuShare').onclick=$('aShare').onclick=function(){waShare('Ayo main RUBIK MASTER KIRANA! 🧩 Rubik 2×2 sampai 7×7, Pyraminx, Skewb, dan Megaminx, gratis di HP: '+SHARE_URL);};
$('wShare').onclick=function(){waShare('🏆 '+$('wTitle').textContent+' · '+$('wLv').textContent+' · ⏱ '+$('wTime').textContent+' · '+$('wMoves').textContent+' gerakan. Coba kalahkan aku di RUBIK MASTER KIRANA: '+SHARE_URL);};
// ---- peringkat online (Firebase Realtime Database via REST) ----
var BD={size:null,lv:null};
function cfg(){return window.RMK_CONFIG||{};}
function dbUrl(){return (cfg().firebaseDb||'').replace(/\/$/,'');}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
function playerName(){return ME||S.nick||'';}
function safeName(n){return n.replace(/[^A-Za-z0-9_-]/g,'_').slice(0,16);}
async function submitScore(size,lv,tm,mv){var u=dbUrl(),n=playerName();if(!u)return;
  if(!n){toast('Isi nama di Rekor > Peringkat Online agar skor terkirim');return;}
  var url=u+'/lb/'+size+'_'+lv+'/'+safeName(n)+'.json';
  try{var g=await fetch(url);if(!g.ok)throw new Error('baca '+g.status);var cur=await g.json();if(cur&&cur.time<=tm)return;
    var pr=await fetch(url,{method:'PUT',body:JSON.stringify({name:n,time:tm,moves:mv,date:Date.now()})});if(!pr.ok)throw new Error('tulis '+pr.status);toast('🌐 Skor terkirim ke peringkat online');}
  catch(e){toast('Skor belum terkirim ('+String(e.message||e).slice(0,30)+'). Cek di Peringkat Online > Cek koneksi',1);}}
async function renderBoard(){var b=$('bdBox');BD.size=BD.size||(S.size||3);BD.lv=BD.lv||S.level;
  if(!dbUrl()){b.innerHTML='<p>Peringkat online belum diaktifkan. Pemilik game perlu mengisi alamat Firebase di <b>js/config.js</b> (lihat PANDUAN_FIREBASE.md).</p>';return;}
  var h='<p style="margin:0 0 8px">'+(ME?'Nama: <b>'+esc(ME)+'</b>':'<input class="in" id="bdNick" placeholder="Nama untuk peringkat (huruf/angka)" maxlength="16" value="'+esc(S.nick||'')+'">')+'</p><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">'
   +SIZES.map(function(z){return '<button class="btn'+(BD.size===z?' sel2':'')+'" data-bz="'+z+'" style="min-height:38px;padding:0 10px;font-size:12px">'+szs(z)+'</button>';}).join('')+'</div><div style="display:flex;gap:6px;margin-bottom:10px">'
   +Object.keys(LEVELS).map(function(k){return '<button class="btn'+(BD.lv===k?' sel2':'')+'" data-bl="'+k+'" style="min-height:38px;flex:1;font-size:12px">'+LEVELS[k].n+'</button>';}).join('')+'</div><div id="bdList">Memuat…</div><button class="btn" id="bdDiag" style="width:100%;margin-top:10px">🔧 CEK KONEKSI</button><div id="bdDiagOut" style="margin-top:8px;font-size:13px;line-height:1.5"></div>';
  b.innerHTML=h;
  b.querySelectorAll('[data-bz]').forEach(function(x){x.onclick=function(){var v=x.dataset.bz;BD.size=/^\d$/.test(v)?+v:v;renderBoard();};});
  b.querySelectorAll('[data-bl]').forEach(function(x){x.onclick=function(){BD.lv=x.dataset.bl;renderBoard();};});
  $('bdDiag').onclick=diagBoard;var ni=$('bdNick');if(ni)ni.onchange=function(){S.nick=safeName(ni.value.trim());ni.value=S.nick;save();};
  try{var r=await fetch(dbUrl()+'/lb/'+BD.size+'_'+BD.lv+'.json?orderBy=%22time%22&limitToFirst=10'),d=await (async function(){if(!r.ok)throw new Error('http '+r.status);return r.json();})(),rows=Object.keys(d||{}).map(function(k){return d[k];}).filter(function(x){return x&&typeof x.time==='number';}).sort(function(a,c){return a.time-c.time||a.moves-c.moves;});
    $('bdList').innerHTML=rows.length?rows.map(function(x,i){return '<div class="row"><span>'+(i+1)+'. <b>'+esc(x.name)+'</b></span><b>'+fmt(x.time)+' · '+(x.moves|0)+'</b></div>';}).join(''):'<p style="opacity:.7">Belum ada skor. Jadilah yang pertama!</p>';}
  catch(e){var bl=$('bdList');if(bl)bl.textContent='Gagal memuat. Tekan 🔧 CEK KONEKSI di bawah untuk mencari penyebabnya.';}}
// ---- unduh APK / pasang aplikasi (hanya di versi web) ----
var APK_URL='https://github.com/kirana-cantik-creator/rubik-master-kirana/releases/download/terbaru/RubikMasterKirana.apk',pwaEv=null;
function inApp(){try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())||(window.matchMedia&&(window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches));}catch(e){return false;}}
function getApk(){toast('⬇ Mengunduh APK. Setelah selesai, buka file-nya dan izinkan “Instal dari sumber tidak dikenal”.');var w=null;try{w=window.open(APK_URL,'_blank');}catch(e){}if(!w)location.href=APK_URL;}
$('menuApk').onclick=$('aApk').onclick=getApk;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();pwaEv=e;$('aPwa').style.display='flex';});
window.addEventListener('appinstalled',function(){$('aPwa').style.display='none';});
$('aPwa').onclick=function(){if(pwaEv){pwaEv.prompt();pwaEv=null;$('aPwa').style.display='none';}};
if(inApp()){$('menuApk').style.display='none';$('installBox').style.display='none';}
// ---- Catatan Kirana ----
var NTQ='',lastNoteKey='',TIPS=[`Mulai dari silang putih di sisi atas (U), lalu pasang sudut-sudutnya satu per satu.`,
 `Pelajari notasi: huruf saja = searah jarum jam, tanda ' = berlawanan arah jarum jam.`,
 `Tombol 💡 membantu saat buntu, tetapi skor yang memakainya tidak masuk peringkat.`,
 `Satu jari memutar pandangan. Dua jari: satu mengunci, satu menggeser stiker.`,
 `4×4 dan 5×5: susun dulu bagian pusat dan sisinya (cara reduksi), lalu perlakukan seperti 3×3.`,
 `Pyraminx: cocokkan dulu ujung (tip) dengan pusatnya, baru susun satu sisi.`,
 `Latih Sune dan T-perm di Latihan > Algoritma sampai hafal.`,
 `Main Tantangan Harian tiap hari supaya rangkaian hari beruntunmu terus bertambah.`];
function notes(){S.notes=S.notes||[];S.notes.forEach(function(n){if(n.x===undefined)n.x=n.b||'';n.id=String(n.id);});return S.notes;}
function ntDate(t){var d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();}
function ntId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,5);}
function renderNotes(){var b=$('ntBox'),q=NTQ.toLowerCase(),L=notes().slice().sort(function(a,c){return c.d-a.d;});
  if(q)L=L.filter(function(n){return (n.t+' '+n.x+' '+(n.tag||'')).toLowerCase().indexOf(q)>=0;});
  b.innerHTML='<button class="btn main" id="ntNew" style="width:100%;margin-bottom:8px">＋ CATATAN BARU</button><input class="in" id="ntQ" placeholder="Cari catatan… (tekan Enter)" value="'+esc(NTQ)+'">'
   +'<details style="margin:8px 0"><summary style="font-size:14px;font-weight:700">💡 Tips Kirana ('+TIPS.length+')</summary>'+TIPS.map(function(t,i){return '<p style="margin:8px 0">'+(i+1)+'. '+esc(t)+'</p>';}).join('')+'</details>'+(L.length?L.map(function(n){return '<button class="lv" data-n="'+esc(n.id)+'"><b>'+esc(n.t||'Tanpa judul')+'</b><small>'+esc((n.x||'').slice(0,80))+'</small><small style="color:var(--yel)">'+ntDate(n.d)+(n.tag?' · '+esc(n.tag):'')+'</small></button>';}).join(''):'<p style="opacity:.7">'+(NTQ?'Tidak ada yang cocok.':'Belum ada catatan. Tulis tips, algoritma favorit, atau target Anda.')+'</p>');
  $('ntNew').onclick=function(){editNote(null);};
  var qi=$('ntQ');qi.onchange=function(){NTQ=qi.value.trim();renderNotes();};
  b.querySelectorAll('[data-n]').forEach(function(x){x.onclick=function(){editNote(x.dataset.n);};});}
function editNote(id){var n=id?notes().filter(function(x){return x.id===id;})[0]:null,b=$('ntBox');
  n=n||{t:'',x:'',tag:szs(S.size||3)+' · '+LEVELS[S.level].n};
  b.innerHTML='<input class="in" id="nT" maxlength="60" placeholder="Judul" value="'+esc(n.t)+'"><textarea class="in ta" id="nX" maxlength="2000" placeholder="Tulis catatan…">'+esc(n.x)+'</textarea><input class="in" id="nG" maxlength="30" placeholder="Label (opsional)" value="'+esc(n.tag||'')+'">'
   +'<select class="in" id="nA"><option value="">Sisipkan algoritma…</option>'+ALG.map(function(g){return g.a.map(function(a){return '<option value="'+esc(a.s)+'">'+esc(a.n+': '+a.s)+'</option>';}).join('');}).join('')+'</select>'
   +'<div class="grid"><button class="btn main" id="nS">SIMPAN</button><button class="btn" id="nB">KEMBALI</button><button class="btn" id="nW">📲 BAGIKAN</button>'+(id?'<button class="btn" id="nD" style="color:#ff9b9b">HAPUS</button>':'')+'</div>';
  $('nA').onchange=function(){if(this.value){var t=$('nX');t.value+=(t.value&&!/\s$/.test(t.value)?'\n':'')+this.value;this.value='';}};
  $('nS').onclick=function(){var t=$('nT').value.trim(),x=$('nX').value.trim(),L=notes();if(!t&&!x){toast('Catatan masih kosong',1);return;}
    if(id){var o=L.filter(function(q){return q.id===id;})[0];if(o){o.t=t;o.x=x;o.tag=$('nG').value.trim();o.d=Date.now();}}
    else{if(L.length>=100){toast('Maksimal 100 catatan',1);return;}L.push({id:ntId(),t:t,x:x,tag:$('nG').value.trim(),d:Date.now()});checkAch({mode:'note'});}
    save();toast('📝 Catatan tersimpan',1);renderNotes();};
  $('nB').onclick=renderNotes;
  $('nW').onclick=function(){waShare('📝 '+($('nT').value||'Catatan')+'\n'+$('nX').value+'\n— Catatan Kirana, RUBIK MASTER KIRANA: '+SHARE_URL);};
  if($('nD'))$('nD').onclick=function(){if(this.dataset.s!=='1'){this.dataset.s='1';this.textContent='TEKAN LAGI';return;}
    S.notes=notes().filter(function(q){return q.id!==id;});save();toast('Catatan dihapus',1);renderNotes();};}
$('wNote').onclick=function(){var k=$('wLv').textContent+$('wTime').textContent+$('wMoves').textContent;if(k===lastNoteKey){toast('Sudah tersimpan di Catatan Kirana',1);return;}
  lastNoteKey=k;var L=notes();if(L.length>=100)L.pop();
  L.push({id:ntId(),t:'Hasil '+$('wLv').textContent,x:$('wTitle').textContent+' · '+$('wLv').textContent+'\n⏱ '+$('wTime').textContent+' · '+$('wMoves').textContent+' gerakan\nTanggal: '+ntDate(Date.now())+(REP&&REP.sol.length?'\nSolusi: '+REP.sol.map(function(m){return RubikEngine.nameOf(m,REP.size);}).join(' '):''),tag:'Hasil',d:Date.now()});
  save();toast('📝 Tersimpan di Catatan Kirana',1);};
// ---- Timer Rubik Fisik ----
var TM,TMT={'2':'2×2','3':'3×3','4':'4×4','5':'5×5',P:'Pyraminx',K:'Skewb'};
function rndi(n){return Math.floor(Math.random()*n);}
function genScr(t){var mods=['',"'",'2'],i,f;
  if(t==='P'||t==='K'){var L=t==='P'?['U','L','R','B']:['R','L','U','B'],n=t==='P'?11:9,a=[],last='';
    for(i=0;i<n;i++){do{f=L[rndi(4)];}while(f===last);last=f;a.push(f+(Math.random()<.5?'':"'"));}
    if(t==='P')['u','l','r','b'].forEach(function(x){var r=rndi(3);if(r)a.push(x+(r===2?"'":''));});return a.join(' ');}
  var N=+t,F,len;if(N===2){F=['U','R','F'];len=9;}else if(N===3){F=['U','D','L','R','F','B'];len=20;}
  else{F=['U','D','L','R','F','B','Uw','Dw','Lw','Rw','Fw','Bw'];len=N===4?40:60;}
  var ax={U:0,D:0,L:1,R:1,F:2,B:2},seq=[],pf='',a1=-1,a2=-1,m,x;
  for(i=0;i<len;i++){do{m=F[rndi(F.length)];x=ax[m[0]];}while(m[0]===pf||(x===a1&&x===a2));seq.push(m+mods[rndi(3)]);pf=m[0];a2=a1;a1=x;}
  return seq.join(' ');}
function fmtT(ms){if(ms===Infinity)return 'DNF';var m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000),c=Math.floor(ms%1000/10);return (m?m+':'+(s<10?'0':''):'')+s+'.'+(c<10?'0':'')+c;}
function eff(s){return s.pen==='DNF'?Infinity:s.t+(s.pen===2?2000:0);}
function avgN(L,n){if(L.length<n)return null;var A=L.slice(-n).map(eff),dn=A.filter(function(x){return x===Infinity;}).length;if(dn>1)return Infinity;A.sort(function(a,b){return a-b;});A=A.slice(1,-1);return A.reduce(function(a,b){return a+b;},0)/A.length;}
function tmSolves(){S.tmS=S.tmS||{};S.tmS[TM.type]=S.tmS[TM.type]||[];return S.tmS[TM.type];}
function tmLast(){var L=tmSolves();return L[L.length-1];}
function tmSet(t,c){var e=$('tmTime');if(e){e.textContent=t;e.style.color=c||'#fff';}}
function tmShowLast(){var s=tmLast();tmSet(s?(s.pen==='DNF'?'DNF':fmtT(eff(s))+(s.pen===2?'+':'')):'0.00');}
function tmReset(){if(!TM)return;clearTimeout(TM.hold);cancelAnimationFrame(TM.raf);if(TM.st!=='done')TM.st='idle';TM.insp=false;}
function tmStatsHtml(){var L=tmSolves(),e=L.map(eff),fin=e.filter(function(x){return x<Infinity;}),best=fin.length?Math.min.apply(null,fin):null,a5=avgN(L,5),a12=avgN(L,12),mean=fin.length?fin.reduce(function(a,b){return a+b;},0)/fin.length:null;
  function cell(k,v){return '<div style="text-align:center"><div style="opacity:.7;font-size:11px">'+k+'</div><b>'+(v===null?'—':fmtT(v))+'</b></div>';}
  return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0">'+cell('Terbaik',best)+cell('ao5',a5)+cell('ao12',a12)+cell('Rata-rata',mean)+'</div><div style="text-align:center;opacity:.7;font-size:12px">'+L.length+' percobaan</div>';}
function tmRefresh(){$('tmStats').innerHTML=tmStatsHtml();var L=tmSolves();
  $('tmList').innerHTML=L.slice(-8).reverse().map(function(s,i){return '<div class="row"><span>'+(L.length-i)+'. <b>'+(s.pen==='DNF'?'DNF':fmtT(eff(s))+(s.pen===2?'+':''))+'</b></span><small style="opacity:.6;max-width:55%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'+esc(s.sc||'')+'</small></div>';}).join('');tmShowLast();}
function tmHold(){TM.st='hold';tmSet(TM.insp?$('tmTime').textContent:'0.00','#ff5252');TM.hold=setTimeout(function(){if(TM.st==='hold'){TM.st='ready';$('tmTime').style.color='#3ddc84';vib(10);}},400);}
function tmDown(e){e.preventDefault();try{e.target.setPointerCapture(e.pointerId);}catch(x){}var s=TM.st;
  if(s==='run'){tmStop();return;}
  if(s==='done'){TM.st='idle';TM.scr=genScr(TM.type);$('tmSc').textContent=TM.scr;tmSet('0.00');return;}
  if(s==='idle'){if(S.tmInsp!==false){TM.insp=true;TM.iStart=performance.now();TM.w8=0;TM.w12=0;TM.st='insp';tmSet('15','#ffd23f');}else{TM.insp=false;tmHold();}return;}
  if(s==='insp')tmHold();}
function tmUp(e){var s=TM.st;if(s==='hold'){clearTimeout(TM.hold);TM.st=TM.insp?'insp':'idle';return;}
  if(s==='ready'){var o=TM.insp?(performance.now()-TM.iStart)/1000-15:0;TM.pen=o>2?'DNF':(o>0?2:0);TM.insp=false;TM.st='run';TM.t0=performance.now();vib(12);tmTick();}}
function tmTick(){if(TM.st!=='run')return;tmSet(fmtT(performance.now()-TM.t0));TM.raf=requestAnimationFrame(tmTick);}
function tmStop(){var t=performance.now()-TM.t0;cancelAnimationFrame(TM.raf);TM.st='done';
  var L=tmSolves();L.push({t:Math.round(t),pen:TM.pen||0,sc:TM.scr,d:Date.now()});if(L.length>300)L.shift();save();vib([30,30,60]);beep(520,.15,.07);tmRefresh();}
function renderTimer(){var b=$('tmBox');TM=TM||{type:'3',st:'idle',insp:false};if(!TM.scr)TM.scr=genScr(TM.type);
  b.innerHTML='<div style="display:flex;flex-wrap:wrap;gap:6px">'+Object.keys(TMT).map(function(k){return '<button class="btn'+(TM.type===k?' sel2':'')+'" data-tt="'+k+'" style="min-height:40px;padding:0 10px;font-size:13px">'+TMT[k]+'</button>';}).join('')+'</div>'
   +'<h3>Acakan</h3><div id="tmSc" style="font-family:monospace;font-size:15px;line-height:1.6;word-spacing:4px">'+esc(TM.scr)+'</div>'
   +'<div class="grid" style="margin-top:8px"><button class="btn" id="tmNew">↻ ACAKAN BARU</button><button class="btn" id="tmInsp">Inspeksi: '+(S.tmInsp===false?'MATI':'15 detik')+'</button></div>'
   +'<div id="tmArea"><div id="tmTime">0.00</div></div><div style="text-align:center;font-size:12px;opacity:.7">Tahan sampai hijau, lepas untuk mulai, ketuk untuk berhenti</div>'
   +'<div id="tmStats"></div><div class="grid"><button class="btn" id="tmP2">+2</button><button class="btn" id="tmDnf">DNF</button><button class="btn" id="tmDel">HAPUS TERAKHIR</button><button class="btn" id="tmNote">📝 CATAT</button><button class="btn" id="tmShare" style="grid-column:1/3">📲 BAGIKAN HASIL</button></div><div id="tmList"></div><button class="btn" id="tmAll" style="width:100%;margin-top:8px;color:#ff9b9b">HAPUS SEMUA</button>';
  b.querySelectorAll('[data-tt]').forEach(function(x){x.onclick=function(){TM.type=x.dataset.tt;TM.scr=genScr(TM.type);TM.st='idle';renderTimer();};});
  var a=$('tmArea');a.addEventListener('pointerdown',tmDown);a.addEventListener('pointerup',tmUp);a.addEventListener('pointercancel',tmUp);
  $('tmNew').onclick=function(){if(TM.st==='run')return;TM.scr=genScr(TM.type);$('tmSc').textContent=TM.scr;};
  $('tmInsp').onclick=function(){S.tmInsp=(S.tmInsp===false);save();renderTimer();};
  $('tmP2').onclick=function(){var s=tmLast();if(!s)return;s.pen=(s.pen===2?0:2);save();tmRefresh();};
  $('tmDnf').onclick=function(){var s=tmLast();if(!s)return;s.pen=(s.pen==='DNF'?0:'DNF');save();tmRefresh();};
  $('tmDel').onclick=function(){tmSolves().pop();save();tmRefresh();};
  $('tmNote').onclick=function(){var s=tmLast();if(!s){toast('Belum ada hasil',1);return;}var L=notes(),a5=avgN(tmSolves(),5);
    L.push({id:ntId(),t:'Timer '+TMT[TM.type]+' '+(s.pen==='DNF'?'DNF':fmtT(eff(s))),x:'Waktu: '+(s.pen==='DNF'?'DNF':fmtT(eff(s)))+(s.pen===2?' (+2)':'')+'\nAcakan: '+s.sc+(a5!==null?'\nao5: '+fmtT(a5):'')+'\nTanggal: '+ntDate(s.d),tag:'Timer Fisik',d:Date.now()});save();toast('📝 Tersimpan di Catatan Kirana',1);};
  $('tmShare').onclick=function(){var s=tmLast();if(!s)return;waShare('⏱ '+TMT[TM.type]+': '+(s.pen==='DNF'?'DNF':fmtT(eff(s)))+' di Timer Rubik Fisik, RUBIK MASTER KIRANA: '+SHARE_URL);};
  $('tmAll').onclick=function(){if(this.dataset.s!=='1'){this.dataset.s='1';this.textContent='TEKAN LAGI UNTUK HAPUS SEMUA';return;}S.tmS=S.tmS||{};S.tmS[TM.type]=[];save();this.dataset.s='';this.textContent='HAPUS SEMUA';tmRefresh();};
  tmRefresh();}
setInterval(function(){if(cur!=='timer'||!TM||!TM.insp||TM.st==='run'||TM.st==='done'||TM.st==='idle')return;var r=15-(performance.now()-TM.iStart)/1000,txt=r>0?String(Math.ceil(r)):(r>-2?'+2':'DNF');
  tmSet(txt,TM.st==='ready'?'#3ddc84':TM.st==='hold'?'#ff5252':(r<=3?'#ff9b9b':'#ffd23f'));
  if(!TM.w8&&r<=7){TM.w8=1;beep(660,.2,.08);}if(!TM.w12&&r<=3){TM.w12=1;beep(880,.3,.1);}},100);
// ---- pemecah otomatis ----
var solverInit=false;
function facelets3(e){var key={};e.cubies.forEach(function(c){key[c.pos.join(',')]=c;});
  var F=[['U',[0,1,0],function(r,c){return [-2+2*c,2,-2+2*r];}],['R',[1,0,0],function(r,c){return [2,2-2*r,2-2*c];}],['F',[0,0,1],function(r,c){return [-2+2*c,2-2*r,2];}],
    ['D',[0,-1,0],function(r,c){return [-2+2*c,-2,2-2*r];}],['L',[-1,0,0],function(r,c){return [-2,2-2*r,-2+2*c];}],['B',[0,0,-1],function(r,c){return [2-2*c,2-2*r,-2];}]],s='';
  F.forEach(function(f){for(var r=0;r<3;r++)for(var c=0;c<3;c++){var p=f[2](r,c),cu=key[p.join(',')],st=cu.stickers.filter(function(q){return q.n.join(',')===f[1].join(',');})[0];s+=st.c;}});return s;}
// ---- pemecah 2x2 (pencarian dua arah, optimal <= 11 gerakan) ----
function solve2(e){
  var E=RubikEngine,base=E.create(2),slots=[],sk={};
  base.cubies.forEach(function(c){c.stickers.forEach(function(s){var k=c.pos.join(',')+'|'+s.n.join(',');sk[k]=slots.length;slots.push({p:c.pos.slice(),n:s.n.slice()});});});
  function cur(en){var col=new Array(24);en.cubies.forEach(function(c){c.stickers.forEach(function(s){col[sk[c.pos.join(',')+'|'+s.n.join(',')]]=s.c;});});return col;}
  var MV=[['R','x',1,-1],['U','y',1,-1],['F','z',1,-1]],perms=[],names=[],seq=[];
  MV.forEach(function(m){[[1,''],[-1,"'"],[2,'2']].forEach(function(q){
    var t=E.create(2);t.cubies.forEach(function(c){c.stickers.forEach(function(s){s.id=sk[c.pos.join(',')+'|'+s.n.join(',')];});});
    var n=q[0]===2?2:1,d=q[0]===-1?-m[3]:m[3];for(var i=0;i<n;i++)t.rotate(m[1],m[2],d);
    var p=new Array(24);t.cubies.forEach(function(c){c.stickers.forEach(function(s){p[s.id]=sk[c.pos.join(',')+'|'+s.n.join(',')];});});
    perms.push(p);names.push(m[0]+q[1]);});});
  var INV=[1,0,2,4,3,5,7,6,8];INV=[1,0,2,4,3,5,7,6,8]; // indeks gerakan kebalikan: R<->R', R2 sendiri
  INV=[1,0,2,4,3,5,7,6,8];
  function ap(st,p){var o=new Array(24);for(var i=0;i<24;i++)o[p[i]]=st[i];return o;}
  var st=cur(e),ref=e.cubies.filter(function(c){return c.pos.join()==='-1,-1,-1';})[0],cc={};
  ref.stickers.forEach(function(s){cc[s.n.join()]=s.c;});var cL=cc['-1,0,0'],cD=cc['0,-1,0'],cB=cc['0,0,-1'];
  function third(a,b){var r=null;e.cubies.forEach(function(c){if(c===ref)return;var cs=c.stickers.map(function(s){return s.c;});if(cs.indexOf(a)>=0&&cs.indexOf(b)>=0)r=cs.filter(function(x){return x!==a&&x!==b;})[0];});return r;}
  var face={'-1,0,0':cL,'0,-1,0':cD,'0,0,-1':cB,'1,0,0':third(cD,cB),'0,1,0':third(cL,cB),'0,0,1':third(cL,cD)};
  var tg=slots.map(function(s){return face[s.n.join()];});
  function key(a){return a.join('');}
  var F={},B={},kf=key(st),kb=key(tg);F[kf]=null;B[kb]=null;var fs=[st],bs=[tg],meet=null;
  if(kf===kb)return [];
  for(var depth=0;depth<7&&!meet;depth++){
    var next=[];for(var i=0;i<fs.length&&!meet;i++){var s=fs[i],ks=key(s);for(var m=0;m<9;m++){var t=ap(s,perms[m]),kt=key(t);if(F[kt]!==undefined)continue;F[kt]={k:ks,m:m};next.push(t);if(B[kt]!==undefined){meet=kt;break;}}}
    fs=next;if(meet)break;
    next=[];for(i=0;i<bs.length&&!meet;i++){s=bs[i];ks=key(s);for(m=0;m<9;m++){t=ap(s,perms[m]);kt=key(t);if(B[kt]!==undefined)continue;B[kt]={k:ks,m:m};next.push(t);if(F[kt]!==undefined){meet=kt;break;}}}
    bs=next;}
  if(!meet)return null;
  var a=[],k=meet;while(F[k]){a.unshift(names[F[k].m]);k=F[k].k;}
  k=meet;while(B[k]){a.push(names[INV[B[k].m]]);k=B[k].k;}
  return a;}

function loadCubejs(){if(window.Cube&&window.Cube.initSolver)return;var sc=document.createElement('script');sc.text=$('cubejsSrc').textContent;document.head.appendChild(sc);}
async function solveAuto(){if(run||busy||paused)return;
  if(CH||DY||SC){toast('Pemecah dimatikan di mode tantangan',1);return;}
  var N=eng.N;if(N!==2&&N!==3){toast('Pemecah tersedia untuk 2×2 dan 3×3',1);return;}
  if(eng.isSolved()){toast('Kubus sudah tersusun',1);return;}
  var toks;
  if(N===3){toast('🤖 Menyiapkan pemecah… tunggu beberapa detik',1);await new Promise(function(r){setTimeout(r,80);});
    try{loadCubejs();if(!solverInit){window.Cube.initSolver();solverInit=true;}toks=window.Cube.fromString(facelets3(eng)).solve().trim().split(/\s+/);}catch(e){toast('Pemecah gagal dimuat',1);return;}}
  else{toks=solve2(eng);if(!toks){toast('Solusi tidak ditemukan',1);return;}}
  var mvs=[];toks.forEach(function(t){var m=RubikEngine.parse(t[0],3),a={R:['x',N-1,-1],U:['y',N-1,-1],F:['z',N-1,-1],L:['x',0,1],D:['y',0,1],B:['z',0,1]}[t[0]],n=t[1]==='2'?2:1,d=t[1]==="'"?-a[2]:a[2];for(var i=0;i<n;i++)mvs.push({a:a[0],i:a[1],d:d});});
  armed=false;hist.length=0;redo.length=0;trail=[];tStop();clearTimeout(hintT);
  hintMsg='🤖 Solusi ('+toks.length+' langkah, tidak masuk rekor): '+toks.join(' ');locked=true;
  mvs.forEach(function(m){Q.push({mv:m,ms:380});});drain();}
// ---- Pemecah otomatis (2×2 dan 3×3) ----
function facePos(f,r,c){var a=[-2,0,2],b=[2,0,-2];
  if(f==='U')return {p:[a[c],2,a[r]],n:[0,1,0]};if(f==='R')return {p:[2,b[r],b[c]],n:[1,0,0]};if(f==='F')return {p:[a[c],b[r],2],n:[0,0,1]};
  if(f==='D')return {p:[a[c],-2,b[r]],n:[0,-1,0]};if(f==='L')return {p:[-2,b[r],a[c]],n:[-1,0,0]};return {p:[b[c],b[r],-2],n:[0,0,-1]};}
function facelets(e){var m={},raw=[],map={},F='URFDLB'.split('');
  e.cubies.forEach(function(c){c.stickers.forEach(function(s){m[c.pos.join()+'|'+s.n.join()]=s.c;});});
  F.forEach(function(f){for(var r=0;r<3;r++)for(var c=0;c<3;c++){var q=facePos(f,r,c);raw.push(m[q.p.join()+'|'+q.n.join()]);}});
  F.forEach(function(f,i){map[raw[i*9+4]]=f;});return raw.map(function(x){return map[x];}).join('');}
function solve2(e0){var E=RubikEngine,base=E.create(2),slots=[],skey={},CODE={U:0,D:1,L:2,R:3,F:4,B:5};
  base.cubies.forEach(function(c){c.stickers.forEach(function(s){skey[c.pos.join()+'|'+s.n.join()]=slots.length;slots.push(1);});});
  function stateOf(e){var a=new Array(24);e.cubies.forEach(function(c){c.stickers.forEach(function(s){a[skey[c.pos.join()+'|'+s.n.join()]]=CODE[s.c];});});return a;}
  function permOf(fn){var q=E.create(2),id=0;q.cubies.forEach(function(c){c.stickers.forEach(function(s){s.id=id++;});});fn(q);var p=new Array(24);
    q.cubies.forEach(function(c){c.stickers.forEach(function(s){p[skey[c.pos.join()+'|'+s.n.join()]]=s.id;});});return p;}
  function ap(s,p){var r=new Array(24);for(var j=0;j<24;j++)r[j]=s[p[j]];return r;}
  var MV=[];[['U','y'],['R','x'],['F','z']].forEach(function(f){[[-1,''],[1,"'"],[2,'2']].forEach(function(m){
    var t=m[0];MV.push({f:f[0],a:f[1],t:t,name:f[0]+m[1],perm:permOf(function(q){q.rotate(f[1],1,t===2?-1:t);if(t===2)q.rotate(f[1],1,-1);})});});});
  var gens=[permOf(function(q){q.rotate('x',0,1);q.rotate('x',1,1);}),permOf(function(q){q.rotate('y',0,1);q.rotate('y',1,1);})];
  var solved=stateOf(E.create(2)),rots=[solved],seen={};seen[solved.join('')]=1;
  for(var qi=0;qi<rots.length;qi++){gens.forEach(function(g){var n=ap(rots[qi],g),k=n.join('');if(!seen[k]){seen[k]=1;rots.push(n);}});}
  var dl=['-1,-1,-1|-1,0,0','-1,-1,-1|0,-1,0','-1,-1,-1|0,0,-1'].map(function(k){return skey[k];}),s0=stateOf(e0),T=null;
  rots.forEach(function(r){if(!T&&dl.every(function(j){return r[j]===s0[j];}))T=r;});
  if(!T)return null;if(s0.join('')===T.join(''))return [];
  var back={},layer=[{s:T,p:[]}],d,hit=null;back[T.join('')]=[];
  for(d=1;d<=5;d++){var nx=[];layer.forEach(function(n){MV.forEach(function(m,mi){if(n.p.length&&MV[n.p[n.p.length-1]].f===m.f)return;var s=ap(n.s,m.perm),k=s.join('');if(back[k])return;var p=n.p.concat(mi);back[k]=p;nx.push({s:s,p:p});});});layer=nx;}
  var fw=null;layer=[{s:s0,p:[]}];var vis={};vis[s0.join('')]=1;if(back[s0.join('')])fw={pf:[],pb:back[s0.join('')]};
  for(d=1;d<=6&&!fw;d++){var nx2=[];layer.forEach(function(n){if(fw)return;MV.forEach(function(m,mi){if(fw)return;if(n.p.length&&MV[n.p[n.p.length-1]].f===m.f)return;var s=ap(n.s,m.perm),k=s.join('');if(vis[k])return;vis[k]=1;var p=n.p.concat(mi);
    if(back[k]){fw={pf:p,pb:back[k]};return;}nx2.push({s:s,p:p});});});layer=nx2;}
  if(!fw)return null;
  var inv=function(i){return Math.floor(i/3)*3+[1,0,2][i%3];},idx=fw.pf.concat(fw.pb.slice().reverse().map(inv)),out=[];
  idx.forEach(function(i){var m=MV[i];if(m.t===2){out.push({a:m.a,i:1,d:-1},{a:m.a,i:1,d:-1});}else out.push({a:m.a,i:1,d:m.t});});
  return out;}

var SOLV={w:null,cb:null,C:null,noW:false};
function solverSrc(){var e=document.getElementById('solverSrc');return e?e.textContent:'';}
function solveMain(f,cb,src){setTimeout(function(){try{if(!SOLV.C){(new Function(src)).call(window);SOLV.C=window.Cube;SOLV.C.initSolver();}cb(null,SOLV.C.fromString(f).solve());}catch(x){cb(String(x));}},60);}
function runSolver(f,cb){var src=solverSrc();if(!src){cb('pustaka pemecah tidak ada');return;}
  if(!SOLV.noW){try{if(!SOLV.w){var blob=new Blob([src+"\n;var __ready=false;self.onmessage=function(e){try{if(!__ready){Cube.initSolver();__ready=true;}self.postMessage({ok:1,s:Cube.fromString(e.data).solve()});}catch(x){self.postMessage({ok:0,e:String(x)});}};"],{type:'text/javascript'});
      SOLV.w=new Worker(URL.createObjectURL(blob));
      SOLV.w.onmessage=function(m){var c=SOLV.cb;SOLV.cb=null;if(c){if(m.data.ok)c(null,m.data.s);else c(m.data.e);}};
      SOLV.w.onerror=function(){var c=SOLV.cb;SOLV.cb=null;try{SOLV.w.terminate();}catch(x){}SOLV.w=null;SOLV.noW=true;if(c)solveMain(f,c,src);};}
    SOLV.cb=cb;SOLV.w.postMessage(f);return;}catch(x){SOLV.w=null;SOLV.noW=true;}}
  solveMain(f,cb,src);}
var solT=0;
function applyAuto(mvs,txt){armed=false;locked=true;tStop();started=false;hist.length=0;redo.length=0;trail=[];
  hintMsg='🤖 Solusi ('+mvs.length+' langkah): '+txt;clearTimeout(solT);solT=setTimeout(function(){hintMsg='';ui();},90000);
  mvs.forEach(function(m){Q.push({mv:m,ms:380});});ui();if(!run)drain();}
$('solveBtn').onclick=function(){if(run||busy||paused||CH||DY||SC||(eng.N!==2&&eng.N!==3))return;if(eng.isSolved()){toast('Kubus sudah tersusun',1);return;}
  var n=eng.N;hintMsg='🤖 Menyiapkan pemecah…'+(n===3?' (pertama kali bisa beberapa detik)':'');ui();
  if(n===2){setTimeout(function(){var s=solve2(eng);if(!s){hintMsg='';ui();toast('Tidak menemukan solusi',1);return;}
    applyAuto(s,s.map(function(m){return RubikEngine.nameOf(m,2);}).join(' '));},40);return;}
  runSolver(facelets(eng),function(err,sol){if(err){hintMsg='';ui();toast('Pemecah gagal: '+err,1);return;}applyAuto(expand(sol),sol);});};
async function diagBoard(){var o=$('bdDiagOut'),u=dbUrl();o.textContent='Memeriksa…';
  if(!u){o.textContent='❌ Alamat Firebase belum diisi di js/config.js.';return;}
  var warn=/^https:\/\/.+(firebasedatabase\.app|firebaseio\.com)$/.test(u)?'':'⚠️ Bentuk alamat tampak tidak biasa ('+u+'). Pastikan diawali https:// dan diakhiri firebasedatabase.app atau firebaseio.com. ';
  try{var r=await fetch(u+'/lb/3_pemula.json?orderBy=%22time%22&limitToFirst=1'),t=await r.text(),msg;
    if(r.ok)msg='✅ Terhubung. Membaca data berhasil'+(t==='null'?' (belum ada skor).':'.');
    else if(/index/i.test(t))msg='❌ Aturan belum memuat ".indexOn": ["time"]. Tempel ulang aturan dari panduan lalu tekan Publish.';
    else if(r.status===401||/permission/i.test(t))msg='❌ Aturan database menolak baca (Permission denied). Di Firebase buka Realtime Database > Rules, tempel aturan dari panduan, lalu Publish.';
    else msg='❌ Gagal (kode '+r.status+'): '+t.slice(0,120);
    o.textContent=warn+msg;}
  catch(e){o.textContent=warn+'❌ Tidak bisa terhubung. Periksa internet atau alamat database. '+String(e).slice(0,80);}}
var REP=null,lastScr=[],replaying=false;
$('wRep').onclick=function(){if(!REP||run||busy||!REP.sol.length)return;var R=REP;$('win').classList.remove('on');celebrate=false;resetState();
  if(eng.N!==R.size){toast('Tidak bisa memutar ulang di model ini',1);return;}
  locked=true;replaying=true;hintMsg='▶ Putar ulang ('+R.sol.length+' langkah): '+R.sol.map(function(m){return RubikEngine.nameOf(m,R.size);}).join(' ');
  R.scr.forEach(function(m){Q.push({mv:m,ms:35});});Q.push({wait:700});
  var ms=Math.max(140,Math.min(420,Math.round(14000/R.sol.length)));R.sol.forEach(function(m){Q.push({mv:m,ms:ms});});ui();drain();};
var armed=false,celebrate=false,AC=null;
function beep(f,d,v){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=v||.06;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
function win(){armed=false;tStop();locked=true;var tm=Math.round(tNow());REP={size:eng.N,scr:lastScr.slice(),sol:hist.slice()};if(CH){chWin(tm);return;}if(DY){dyWin(tm);return;}if(SC){scWin(tm);return;}var lv=S.level,kk=bk(lv),b=S.best[kk],rec=hintsUsed===0&&(!b||tm<b.time||(tm===b.time&&moves<b.moves));
  if(rec)S.best[kk]={time:tm,moves:moves,date:Date.now()};
  S.plays++;S.history.push({level:lv,size:S.size||3,time:tm,moves:moves,date:Date.now()});if(S.history.length>20)S.history.shift();save();checkAch({mode:'normal',size:S.size||3,lv:lv,time:tm,moves:moves,hints:hintsUsed});if(!hintsUsed)submitScore(S.size||3,lv,tm,moves);
  document.getElementById('wLv').textContent=szs(S.size||3)+' · '+LEVELS[lv].n;document.getElementById('wTime').textContent=fmt(tm);document.getElementById('wMoves').textContent=moves;
  document.getElementById('wRec').textContent=rec?'🎉 Rekor baru!':(hintsUsed?'Petunjuk dipakai '+hintsUsed+'× (tidak masuk rekor)':'');document.getElementById('wTitle').textContent='SELAMAT!';document.getElementById('wAgain').textContent='MAIN LAGI';
  document.getElementById('win').classList.add('on');celebrate=true;ui();vib([60,40,60,40,140]);
  var cols=['#ff4d4d','#ffd23f','#3ddc84','#3da5ff','#b66bff','#ff7a00'];
  for(var i=0;i<45;i++){var d=document.createElement('div');d.className='cf';d.style.left=Math.random()*100+'vw';d.style.background=cols[i%6];d.style.animationDuration=(2+Math.random()*2.5)+'s';d.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(d);setTimeout(function(x){x.remove();}.bind(null,d),5500);}
  [523,659,784,1047].forEach(function(f,i){setTimeout(function(){beep(f,.25,.08);},i*160);});}
document.getElementById('wAgain').onclick=function(){$('win').classList.remove('on');celebrate=false;locked=false;
  if(CH){if(CH.next){CH.next=false;CH.idx=1;}else{CH.idx=0;CH.res=[];CH.seed=Math.floor(Math.random()*2147483647);}}
  shuffle();};
document.getElementById('wMenu').onclick=function(){document.getElementById('win').classList.remove('on');celebrate=false;go('menu');};
function canAct(){return !paused&&!locked&&!(busy&&!run)&&Q.length<=6;}
function userMove(n){if(!canAct())return;redo.length=0;lastTip=RubikEngine.nameOf(n,eng.N);trailApply(n);hintMsg='';hist.push(n);moves++;started=true;tStart();Q.push({mv:n});if(!run)drain();ui();}
function undo(){if(!canAct()||!hist.length)return;var n=hist.pop();redo.push(n);trailApply(inv(n));moves--;Q.push({mv:inv(n)});if(!run)drain();ui();}
function redoMove(){if(!canAct()||!redo.length)return;var n=redo.pop();hist.push(n);trailApply(n);moves++;Q.push({mv:n});if(!run)drain();ui();}
function resetState(){Q.length=0;hist.length=0;redo.length=0;moves=0;tEl=0;tRun=false;started=false;paused=false;locked=false;armed=false;celebrate=false;document.getElementById('win').classList.remove('on');
  eng=RubikEngine.create(curSize());buildCube(eng);trail=[];hintsUsed=0;hintMsg='';ui();stat();}
var SIZES=[2,3,4,5,6,7,'P','K','M'];
function szs(z){return typeof z==='number'?z+'×'+z:({P:'Pyraminx',K:'Skewb',M:'Megaminx'})[z];}
function curSize(){return (cur==='practice'||DY)?3:(SC?SC.size:(S.size||3));}
function scrCount(l){return Math.max(5,Math.round(l.scramble*({2:.7,3:1,4:2,5:2.8,6:3.2,7:3.8,P:.9,K:.9,M:2.4}[S.size||3])));}
function bk(lv){return (S.size||3)===3?lv:lv+'@'+S.size;}
function setSize(n){S.size=n;save();if(run||busy)return;resetState();}
function shuffle(){if(run||busy||paused)return;resetState();var cnt=DY?20:(SC?SC.count:scrCount(LEVELS[S.level])),seq,t,rnd=CH?mul(CH.seed):DY?mul(DY.seed):SC?mul(SC.seed):Math.random,N=eng.N;
  do{seq=[];var last=null;for(var i=0;i<cnt;i++){var mv;do{mv=eng.poly?{a:'m',i:Math.floor(rnd()*eng.moves.length),d:rnd()<.5?1:-1}:{a:'xyz'[Math.floor(rnd()*3)],i:Math.floor(rnd()*N),d:rnd()<.5?1:-1};}while(last&&last.a===mv.a&&last.i===mv.i);last=mv;seq.push(mv);}
    t=RubikEngine.create(N);seq.forEach(function(m){t.rotate(m.a,m.i,m.d);});}while(t.isSolved());
  locked=true;armed=true;trail=seq.slice();lastScr=seq.slice();hintsUsed=0;seq.forEach(function(x){Q.push({mv:x,ms:80});});drain();}

[['ACAK',shuffle],['RESET',function(){if(run||busy)return;resetState();}],['↶ UNDO',undo],['↷ REDO',redoMove],['⏸ JEDA',function(){if(run||busy)return;paused=!paused;if(paused)tStop();else if(started)tStart();ui();}],['💡',hint],['🤖',solveAuto]].forEach(function(a){
  var b=document.createElement('button');b.className='btn';b.textContent=a[0];b.onclick=a[1];document.getElementById('ctl').appendChild(b);});
setInterval(function(){if(!run&&!busy&&cur==='game'&&eng.N!==curSize())resetState();if(cur!=='game'&&tRun){tStop();autoP=true;}else if(cur==='game'&&autoP&&!paused){autoP=false;if(started)tStart();}ui();},250);ui();
document.getElementById('engTest').onclick=async function(){
  if(busy)return;busy=true;var b=this;b.disabled=true;
  var seq=["R","U","R'","U'"],n=0;for(var r=0;r<6;r++)for(var s=0;s<4;s++){var mv=RubikEngine.parse(seq[s],eng.N);n++;b.textContent='Memutar… '+n+'/24';await turn(mv.a,mv.i,mv.d,160);}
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
function lockUI(on){var e=document.getElementById('lockI');if(e)e.style.display=(on&&cur==='game')?'block':'none';}
canvas.addEventListener('contextmenu',function(e){e.preventDefault();});
function pick(e){var r=canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),camera);
  var hit=ray.intersectObjects(orient.children.filter(function(o){return o!==pv;}),true)[0];
  if(!hit||!hit.face)return null;var c=hit.object.parent;if(cubies.indexOf(c)<0)return null;if(eng.poly)return {sx:e.clientX,sy:e.clientY,idx:cubies.indexOf(c),pt:orient.worldToLocal(hit.point.clone())};
  var q=new THREE.Quaternion();orient.getWorldQuaternion(q).invert();
  var n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld).applyQuaternion(q);
  var big=['x','y','z'].reduce(function(a,k){return Math.abs(n[k])>Math.abs(n[a])?k:a;},'x'),nn=new THREE.Vector3();nn[big]=Math.sign(n[big]);
  return {sx:e.clientX,sy:e.clientY,pos:c.position.clone(),n:nn};}
function scr(v){return orient.localToWorld(v.clone()).project(camera);}
function swipePoly(d,dx,dy){var best=null,bd=-1e9,P=d.pt,p0=scr(P);
  eng.moves.forEach(function(mv,j){var L=eng.inLayer('m',j);if(L.indexOf(d.idx)<0)return;var ax=new THREE.Vector3(mv.axis[0],mv.axis[1],mv.axis[2]);
    [1,-1].forEach(function(s){var v=new THREE.Vector3().crossVectors(ax,P).multiplyScalar(s);if(v.length()<1e-6)return;v.normalize().multiplyScalar(.3);
      var p1=scr(P.clone().add(v)),sx=(p1.x-p0.x)*innerWidth/2,sy=-(p1.y-p0.y)*innerHeight/2,dot=(sx*dx+sy*dy)/(Math.hypot(sx,sy)||1)-0.0001*L.length;
      if(dot>bd){bd=dot;best={a:'m',i:j,d:s};}});});
  if(best)userMove(best);}
function swipe(e){var d=layerDrag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(Math.hypot(dx,dy)<16)return;layerDrag=null;if(eng.poly){swipePoly(d,dx,dy);return;}
  var best=null,bd=-1e9,p0=scr(d.pos);
  ['x','y','z'].forEach(function(k){if(d.n[k])return;[1,-1].forEach(function(s){var t=new THREE.Vector3();t[k]=s;
    var p1=scr(d.pos.clone().add(t)),sx=(p1.x-p0.x)*innerWidth/2,sy=-(p1.y-p0.y)*innerHeight/2,dot=(sx*dx+sy*dy)/(Math.hypot(sx,sy)||1);
    if(dot>bd){bd=dot;best=t;}});});
  var a=new THREE.Vector3().crossVectors(d.n,best),k=['x','y','z'].filter(function(c){return a[c];})[0];
  if(!k)return;var s=a[k]>0?1:-1,layer=d.pos[k];
  var N=eng.N,li=Math.round((Math.round(d.pos[k]*2)+N-1)/2);if(li<0||li>=N)return;userMove({a:k,i:li,d:s});}
var ptrs=new Map(),lastPinch=0,qx=new THREE.Quaternion(),qy=new THREE.Quaternion(),idle=0;
var viewable=function(){return cur==='menu'||cur==='game'||cur==='practice';};
canvas.addEventListener('pointerdown',function(e){canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});lastPinch=0;idle=0;layerDrag=(ptrs.size===2&&S.direct&&cur==='game'&&!paused&&!locked)?pick(e):null;if(layerDrag)layerDrag.id=e.pointerId;lockUI(ptrs.size>=2);});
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
function up(e){ptrs.delete(e.pointerId);lastPinch=0;layerDrag=null;lockUI(ptrs.size>=2);}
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
