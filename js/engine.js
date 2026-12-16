(function(root){
// Mesin Rubik NxN (N=2..5). Koordinat memakai skala 2x dan berpusat di tengah: p = 2*indeks-(N-1).
// Gerakan = {a:'x'|'y'|'z', i:indeks lapisan 0..N-1, d:+1|-1}, d=+1 putaran 90° kaidah tangan kanan terhadap sumbu positif.
var CBN={'1,0,0':'R','-1,0,0':'L','0,1,0':'U','0,-1,0':'D','0,0,1':'F','0,0,-1':'B'};
var AX={x:0,y:1,z:2};
function rot1(v,a){var x=v[0],y=v[1],z=v[2];return a==='x'?[x,-z,y]:a==='y'?[z,y,-x]:[-y,x,z];}
function rot(v,a,d){var n=d>0?1:3;for(var i=0;i<n;i++)v=rot1(v,a);return v;}
function create(N){
  if(typeof N==='string')return createPoly(N);
  N=N||3;var M=N-1,cubies=[],id=0;
  for(var x=0;x<N;x++)for(var y=0;y<N;y++)for(var z=0;z<N;z++){
    if(!(x===0||x===M||y===0||y===M||z===0||z===M))continue;
    var p=[2*x-M,2*y-M,2*z-M],st=[];
    if(p[0]===M)st.push({n:[1,0,0],c:'R'});if(p[0]===-M)st.push({n:[-1,0,0],c:'L'});
    if(p[1]===M)st.push({n:[0,1,0],c:'U'});if(p[1]===-M)st.push({n:[0,-1,0],c:'D'});
    if(p[2]===M)st.push({n:[0,0,1],c:'F'});if(p[2]===-M)st.push({n:[0,0,-1],c:'B'});
    cubies.push({id:id++,pos:p,stickers:st});
  }
  return {N:N,cubies:cubies,
    inLayer:function(axis,i){var k=AX[axis],t=2*i-M,r=[];cubies.forEach(function(c,j){if(c.pos[k]===t)r.push(j);});return r;},
    rotate:function(axis,i,dir){var k=AX[axis],t=2*i-M;
      cubies.forEach(function(c){if(c.pos[k]!==t)return;c.pos=rot(c.pos,axis,dir);c.stickers.forEach(function(s){s.n=rot(s.n,axis,dir);});});},
    isSolved:function(){var seen={};
      for(var i=0;i<cubies.length;i++)for(var j=0;j<cubies[i].stickers.length;j++){
        var s=cubies[i].stickers[j],k=s.n.join(',');if(seen[k]===undefined)seen[k]=s.c;else if(seen[k]!==s.c)return false;}
      return true;}};
}

// ===== Puzzle poligon: Pyraminx (P), Skewb (K), Megaminx (M) =====
function v3add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function v3sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function v3mul(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
function v3dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function v3cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function v3unit(a){var l=Math.sqrt(v3dot(a,a));return [a[0]/l,a[1]/l,a[2]/l];}
function v3avg(L){var s=[0,0,0];L.forEach(function(p){s=v3add(s,p);});return v3mul(s,1/L.length);}
function rodr(v,k,th){var c=Math.cos(th),s=Math.sin(th),kd=v3dot(k,v),kc=v3cross(k,v);
  return [v[0]*c+kc[0]*s+k[0]*kd*(1-c),v[1]*c+kc[1]*s+k[1]*kd*(1-c),v[2]*c+kc[2]*s+k[2]*kd*(1-c)];}
function nkey(n){return Math.round(n[0]*500)+','+Math.round(n[1]*500)+','+Math.round(n[2]*500);}
function pkey(p){return Math.round(p[0]*1000)+','+Math.round(p[1]*1000)+','+Math.round(p[2]*1000);}
var POLYNAMES={P:['u','U','l','L','r','R','b','B'],K:['A','B','C','D','E','F','G','H'],M:['1','2','3','4','5','6','7','8','9','10','11','12']};
function specPyra(){
  var s=1.4,Vt=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(function(v){return v3mul(v,s);}),fc=['F','R','L','D'],st=[],kp={};
  for(var k=0;k<4;k++){var ids=[0,1,2,3].filter(function(j){return j!==k;}),A=Vt[ids[0]],B=Vt[ids[1]],C=Vt[ids[2]],n=v3unit(v3mul(Vt[k],-1));
    var P=function(a,b,c){return v3add(v3add(v3mul(A,a/3),v3mul(B,b/3)),v3mul(C,c/3));};
    for(var a=0;a<=2;a++)for(var b=0;b<=2-a;b++){var c=2-a-b,key;
      if(a===2)key='T'+ids[0];else if(b===2)key='T'+ids[1];else if(c===2)key='T'+ids[2];
      else{var q=[];if(a)q.push(ids[0]);if(b)q.push(ids[1]);if(c)q.push(ids[2]);key='E'+Math.min(q[0],q[1])+'-'+Math.max(q[0],q[1]);}
      st.push({poly:[P(a+1,b,c),P(a,b+1,c),P(a,b,c+1)],n:n,c:fc[k],key:key});}
    for(a=0;a<=1;a++)for(b=0;b<=1-a;b++){c=1-a-b;
      st.push({poly:[P(a,b+1,c+1),P(a+1,b,c+1),P(a+1,b+1,c)],n:n,c:fc[k],key:'X'+(a?ids[0]:b?ids[1]:ids[2])});}}
  var mv=[],t3=Math.sqrt(3);
  for(var v=0;v<4;v++){var ax=v3unit(Vt[v]);mv.push({axis:ax,thr:s*5/(3*t3),ang:2*Math.PI/3},{axis:ax,thr:s/(3*t3),ang:2*Math.PI/3});}
  return {st:st,kp:kp,moves:mv,inR:s/t3};}
function specSkewb(){
  var s=1.35,F=[[[0,1,0],'U'],[[0,-1,0],'D'],[[1,0,0],'R'],[[-1,0,0],'L'],[[0,0,1],'F'],[[0,0,-1],'B']],st=[],kp={};
  F.forEach(function(f,fi){var n=f[0],u=Math.abs(n[2])<1?v3unit(v3cross(n,[0,0,1])):[1,0,0],v=v3cross(n,u),ck='C'+fi;kp[ck]=v3mul(n,s);
    st.push({poly:[v3add(n,u),v3add(n,v),v3sub(n,u),v3sub(n,v)].map(function(p){return v3mul(p,s);}),n:n,c:f[1],key:ck});
    [1,-1].forEach(function(su){[1,-1].forEach(function(sv){var cp=v3add(n,v3add(v3mul(u,su),v3mul(v,sv))),key='K'+Math.round(cp[0])+','+Math.round(cp[1])+','+Math.round(cp[2]);
      kp[key]=v3mul(cp,s);st.push({poly:[cp,v3add(n,v3mul(u,su)),v3add(n,v3mul(v,sv))].map(function(p){return v3mul(p,s);}),n:n,c:f[1],key:key});});});});
  var mv=[];[1,-1].forEach(function(x){[1,-1].forEach(function(y){[1,-1].forEach(function(z){mv.push({axis:v3unit([x,y,z]),thr:0,ang:2*Math.PI/3});});});});
  return {st:st,kp:kp,moves:mv,inR:s};}
function specMega(){
  var ph=(1+Math.sqrt(5))/2,ip=1/ph,k=2.3/Math.sqrt(3),V=[];
  [-1,1].forEach(function(a){[-1,1].forEach(function(b){[-1,1].forEach(function(c){V.push([a,b,c]);});});});
  [-1,1].forEach(function(a){[-1,1].forEach(function(b){V.push([0,a*ip,b*ph]);V.push([a*ip,b*ph,0]);V.push([a*ph,0,b*ip]);});});
  V=V.map(function(p){return v3mul(p,k);});
  var NS=[];[-1,1].forEach(function(a){[-1,1].forEach(function(b){NS.push([0,a*ph,b],[a*ph,b,0],[b,0,a*ph]);});});
  NS=NS.map(v3unit);var letters='UDLRFBabcdef',col={},ci=0;
  NS.forEach(function(n,i){if(col[i]!==undefined)return;var j=NS.findIndex(function(m){return v3dot(m,n)<-0.999;});col[i]=letters[ci++];col[j]=letters[ci++];});
  var st=[],kp={},mv=[],lerp=function(a,b,t){return v3add(a,v3mul(v3sub(b,a),t));};
  NS.forEach(function(n,fi){
    var mx=Math.max.apply(null,V.map(function(p){return v3dot(p,n);})),Fv=V.filter(function(p){return v3dot(p,n)>mx-1e-6;}),c=v3avg(Fv),
        u=v3unit(v3sub(Fv[0],c)),w=v3cross(n,u);
    Fv.sort(function(p,q){return Math.atan2(v3dot(v3sub(p,c),w),v3dot(v3sub(p,c),u))-Math.atan2(v3dot(v3sub(q,c),w),v3dot(v3sub(q,c),u));});
    var I=Fv.map(function(p){return lerp(c,p,0.45);}),ck='C'+fi;kp[ck]=c;
    st.push({poly:I,n:n,c:col[fi],key:ck});
    for(var i=0;i<5;i++){var P0=Fv[i],P1=Fv[(i+1)%5],Pm=Fv[(i+4)%5],E1=lerp(P0,P1,0.32),E2=lerp(P0,P1,0.68),Em2=lerp(Pm,P0,0.68),
        ek='E'+pkey(v3mul(v3add(P0,P1),0.5)),vk='V'+pkey(P0);
      kp[ek]=v3mul(v3add(P0,P1),0.5);kp[vk]=P0;
      st.push({poly:[E1,E2,I[(i+1)%5],I[i]],n:n,c:col[fi],key:ek});
      st.push({poly:[P0,E1,I[i],Em2],n:n,c:col[fi],key:vk});}});
  NS.forEach(function(n,fi){var dsc=Object.keys(kp).map(function(q){return v3dot(kp[q],n);}).sort(function(a,b){return b-a;}),d=dsc[0],nx=dsc.filter(function(x){return x<d-1e-6;})[0];
    mv.push({axis:n,thr:(d+nx)/2,ang:2*Math.PI/5});});
  return {st:st,kp:kp,moves:mv,inR:v3dot(V[0],NS[0])>0?Math.max.apply(null,V.map(function(p){return v3dot(p,NS[0]);})):1};}
function createPoly(kind){
  var sp=kind==='P'?specPyra():kind==='K'?specSkewb():specMega(),map={},order=[];
  sp.st.forEach(function(s){if(!map[s.key]){map[s.key]={key:s.key,stickers:[]};order.push(map[s.key]);}
    map[s.key].stickers.push({n:s.n.slice(),n0:s.n.slice(),c:s.c,poly:s.poly});});
  var cubies=order.map(function(p,i){var pos=sp.kp[p.key]?sp.kp[p.key].slice():v3avg(p.stickers.map(function(s){return v3avg(s.poly);}));return {id:i,pos:pos,pos0:pos.slice(),stickers:p.stickers};});
  var moves=sp.moves;
  function layer(i){var m=moves[i],r=[];cubies.forEach(function(c,j){if(v3dot(c.pos,m.axis)>m.thr)r.push(j);});return r;}
  return {N:kind,poly:true,inR:sp.inR,cubies:cubies,moves:moves,
    inLayer:function(a,i){return layer(i);},
    rotate:function(a,i,d){var m=moves[i],th=d*m.ang;layer(i).forEach(function(j){var c=cubies[j];c.pos=rodr(c.pos,m.axis,th);c.stickers.forEach(function(s){s.n=rodr(s.n,m.axis,th);});});},
    isSolved:function(){var seen={};for(var i=0;i<cubies.length;i++)for(var j=0;j<cubies[i].stickers.length;j++){var s=cubies[i].stickers[j],k=nkey(s.n);if(seen[k]===undefined)seen[k]=s.c;else if(seen[k]!==s.c)return false;}return true;}};
}
// Notasi standar (searah jarum jam dilihat dari sisi itu). Lapisan dalam: 2R, 3L, ...; lapisan tengah ganjil: M, E, S.
function parse(s,N){var pr=s.indexOf("'")>0,M=N-1,T={U:['y',M,-1],D:['y',0,1],R:['x',M,-1],L:['x',0,1],F:['z',M,-1],B:['z',0,1],M:['x',M/2,1],E:['y',M/2,1],S:['z',M/2,-1]}[s[0]];
  return {a:T[0],i:T[1],d:pr?-T[2]:T[2]};}
function nameOf(m,N){if(m.a==='m')return POLYNAMES[N][m.i]+(m.d<0?'':"'");var M=N-1,a=m.a,i=m.i,f=a==='x'?['L','R']:a==='y'?['D','U']:['B','F'],depth,base,sign;
  if(2*i===M){var l={x:'M',y:'E',z:'S'}[a],sg={x:1,y:1,z:-1}[a];return l+(m.d===sg?'':"'");}
  if(i<M/2){depth=i+1;base=f[0];sign=1;}else{depth=N-i;base=f[1];sign=-1;}
  return (depth>1?depth:'')+base+(m.d===sign?'':"'");}
function invert(m){return {a:m.a,i:m.i,d:-m.d};}
function selfTest(){
  var R=[];function t(n,ok){R.push({name:n,ok:!!ok});}
  [2,3,4,5,6,7].forEach(function(N){
    var e=create(N),cnt=e.cubies.length,st=e.cubies.reduce(function(a,c){return a+c.stickers.length;},0);
    t(N+'×'+N+': '+cnt+' kubus, '+st+' stiker, awal tersusun',st===6*N*N&&cnt===N*N*N-(N-2)*(N-2)*(N-2)&&e.isSolved());
    var ch=true,x4=true,inv=true;
    ['x','y','z'].forEach(function(a){for(var i=0;i<N;i++)[1,-1].forEach(function(d){
      var q=create(N);q.rotate(a,i,d);if(q.isSolved())ch=false;for(var k=0;k<3;k++)q.rotate(a,i,d);if(!q.isSolved())x4=false;
      var w=create(N);w.rotate(a,i,d);w.rotate(a,i,-d);if(!w.isSolved())inv=false;});});
    t(N+'×'+N+': tiap lapisan mengubah susunan',ch);t(N+'×'+N+': putaran x4 dan +invers kembali awal',x4&&inv);
    var q=create(N),h=[];for(var n=0;n<150;n++){var m={a:'xyz'[Math.floor(Math.random()*3)],i:Math.floor(Math.random()*N),d:Math.random()<.5?1:-1};h.push(m);q.rotate(m.a,m.i,m.d);}
    var keys={},valid=true;q.cubies.forEach(function(c){keys[c.pos.join(',')]=1;c.stickers.forEach(function(s){if(!CBN[s.n.join(',')])valid=false;});});
    var scr=!q.isSolved();for(n=h.length-1;n>=0;n--)q.rotate(h[n].a,h[n].i,-h[n].d);
    t(N+'×'+N+': acakan sah dan bisa dibatalkan',scr&&valid&&Object.keys(keys).length===cnt&&q.isSolved());
  });
  var e=create(3),P=function(s){e.rotate.apply(e,(function(m){return [m.a,m.i,m.d];})(parse(s,3)));};
  for(var i=0;i<6;i++)"R U R' U'".split(' ').forEach(P);t("3×3: (R U R' U') x6 kembali awal",e.isSolved());
  e=create(3);var ok=true;for(i=1;i<=105;i++){"R U".split(' ').forEach(P);if(i<105&&e.isSolved())ok=false;}t('3×3: urutan R U = 105',ok&&e.isSolved());
  e=create(3);["R","L'","M'"].forEach(P);t("3×3: R L' M' = rotasi seluruh kubus",e.isSolved());
  var rt=true;['U','D','L','R','F','B','M','E','S'].forEach(function(s){[s,s+"'"].forEach(function(x){if(nameOf(parse(x,3),3)!==x)rt=false;});});
  t('notasi parse/nama konsisten (3×3)',rt&&nameOf({a:'x',i:3,d:-1},5)==='2R'&&nameOf({a:'x',i:4,d:-1},5)==='R');

  [['P',14,36,3,[1,5]],['K',14,30,3,[7]],['M',62,132,5,[11]]].forEach(function(T){
    var kd=T[0],e=create(kd),st=e.cubies.reduce(function(a,c){return a+c.stickers.length;},0);
    t(kd+': '+e.cubies.length+' bagian, '+st+' stiker, awal tersusun',e.cubies.length===T[1]&&st===T[2]&&e.isSolved());
    var sz=true;e.moves.forEach(function(m,i){var n=e.inLayer('m',i).length;if(T[4].indexOf(n)<0)sz=false;});
    t(kd+': ukuran lapisan sesuai ('+T[4].join('/')+')',sz);
    var ch=true,xk=true,iv=true;
    e.moves.forEach(function(m,i){[1,-1].forEach(function(d){var q=create(kd);q.rotate('m',i,d);if(q.isSolved())ch=false;for(var k=1;k<T[3];k++)q.rotate('m',i,d);if(!q.isSolved())xk=false;
      var w=create(kd);w.rotate('m',i,d);w.rotate('m',i,-d);if(!w.isSolved())iv=false;});});
    t(kd+': tiap gerakan mengubah susunan',ch);t(kd+': putaran berulang dan +invers kembali awal',xk&&iv);
    var q=create(kd),h=[];for(var n=0;n<120;n++){var m={a:'m',i:Math.floor(Math.random()*q.moves.length),d:Math.random()<.5?1:-1};h.push(m);q.rotate('m',m.i,m.d);}
    var scr=!q.isSolved(),cnt={};q.cubies.forEach(function(c){c.stickers.forEach(function(s){cnt[nkey(s.n)]=1;});});
    for(n=h.length-1;n>=0;n--)q.rotate('m',h[n].i,-h[n].d);
    t(kd+': acakan 120 gerakan bisa dibatalkan',scr&&q.isSolved());
  });
  return R;
}
var API={create:create,parse:parse,nameOf:nameOf,invert:invert,selfTest:selfTest};
if(typeof module!=='undefined')module.exports=API;else root.RubikEngine=API;
})(this);
