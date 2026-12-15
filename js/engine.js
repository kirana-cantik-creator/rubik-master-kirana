(function(root){
var COLOR_BY_NORMAL={'1,0,0':'R','-1,0,0':'L','0,1,0':'U','0,-1,0':'D','0,0,1':'F','0,0,-1':'B'};
var AX={x:0,y:1,z:2};
// dir +1 = putaran 90° kaidah tangan kanan terhadap sumbu positif
function rot1(v,a){var x=v[0],y=v[1],z=v[2];return a==='x'?[x,-z,y]:a==='y'?[z,y,-x]:[-y,x,z];}
function rot(v,a,d){var n=d>0?1:3;for(var i=0;i<n;i++)v=rot1(v,a);return v;}
// Notasi standar: searah jarum jam jika dilihat dari sisi tersebut
var MOVES={U:['y',1,-1],D:['y',-1,1],R:['x',1,-1],L:['x',-1,1],F:['z',1,-1],B:['z',-1,1],M:['x',0,1],E:['y',0,1],S:['z',0,-1]}; // M,E,S = lapisan tengah (arah mengikuti L, D, F)
function create(){
  var cubies=[],id=0;
  for(var x=-1;x<=1;x++)for(var y=-1;y<=1;y++)for(var z=-1;z<=1;z++){
    if(!x&&!y&&!z)continue;
    var st=[];
    [[x,0,0],[0,y,0],[0,0,z]].forEach(function(n){if(n[0]||n[1]||n[2])st.push({n:n,c:COLOR_BY_NORMAL[n.join(',')]});});
    cubies.push({id:id++,pos:[x,y,z],stickers:st});
  }
  return {
    cubies:cubies,
    inLayer:function(axis,layer){var k=AX[axis],r=[];cubies.forEach(function(c,i){if(c.pos[k]===layer)r.push(i);});return r;},
    rotate:function(axis,layer,dir){
      var k=AX[axis];
      cubies.forEach(function(c){if(c.pos[k]!==layer)return;
        c.pos=rot(c.pos,axis,dir);c.stickers.forEach(function(s){s.n=rot(s.n,axis,dir);});});
    },
    move:function(name){var f=name[0],m=MOVES[f];var inv=name.indexOf("'")>0,two=name.indexOf('2')>0;
      var d=inv?-m[2]:m[2];this.rotate(m[0],m[1],d);if(two)this.rotate(m[0],m[1],d);},
    isSolved:function(){var seen={};
      for(var i=0;i<cubies.length;i++)for(var j=0;j<cubies[i].stickers.length;j++){
        var s=cubies[i].stickers[j],k=s.n.join(',');if(seen[k]===undefined)seen[k]=s.c;else if(seen[k]!==s.c)return false;}
      return true;}
  };
}
function seq(e,s){s.split(' ').forEach(function(m){e.move(m);});}
function inv(m){return m.length>1?m[0]:m+"'";}
function selfTest(){
  var R=[],names=['U','D','L','R','F','B','M','E','S'],all=[];names.forEach(function(n){all.push(n,n+"'");});
  function t(name,ok){R.push({name:name,ok:!!ok});}
  var e=create();
  t('26 kubus, 54 stiker',e.cubies.length===26&&e.cubies.reduce(function(a,c){return a+c.stickers.length;},0)===54);
  t('keadaan awal tersusun',e.isSolved());
  var a=true,b=true,c=true;
  all.forEach(function(m){var q=create();q.move(m);if(q.isSolved())a=false;
    for(var i=0;i<3;i++)q.move(m);if(!q.isSolved())b=false;
    var w=create();w.move(m);w.move(inv(m));if(!w.isSolved())c=false;});
  t('setiap gerakan mengubah susunan',a);t('gerakan x4 kembali awal',b);t('gerakan + invers kembali awal',c);
  e=create();for(var i=0;i<6;i++)seq(e,"R U R' U'");t("(R U R' U') x6 kembali awal",e.isSolved());
  e=create();var ok=true;for(i=1;i<=105;i++){seq(e,'R U');if(i<105&&e.isSolved())ok=false;}
  t('urutan R U = 105 (benar secara matematis)',ok&&e.isSolved());
  e=create();var h=[];for(i=0;i<200;i++){var m=all[Math.floor(Math.random()*all.length)];h.push(m);e.move(m);}
  var scr=e.isSolved();
  var keys={},valid=true;e.cubies.forEach(function(q){keys[q.pos.join(',')]=1;q.stickers.forEach(function(s){
    if(!COLOR_BY_NORMAL[s.n.join(',')])valid=false;});});
  t('acakan 200 gerakan tetap sah (26 posisi unik, orientasi valid)',!scr&&Object.keys(keys).length===26&&valid);
  for(i=h.length-1;i>=0;i--)e.move(inv(h[i]));t('acakan dibatalkan dengan urutan terbalik',e.isSolved());
  return R;
}
var API={create:create,selfTest:selfTest,MOVES:MOVES};
if(typeof module!=='undefined')module.exports=API;else root.RubikEngine=API;
})(this);
