// Filmdeki devre kartı sahnesinin 3D hali (Three.js).
// Kaydırdıkça: kamera yukarıdan bakar, çipler pad'lerine iner, yollar zümrüt yanar,
// sonra kamera kartın üstünden alçaktan geçer. Three.js yüklenmezse film 2D kartı çizer.
(function(){
  var T=window.THREE,film=document.getElementById('film'),base=document.getElementById('film-cv');
  if(!T||!film||!base||!document.documentElement.classList.contains('film-on'))return;

  var cv=document.createElement('canvas');
  cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:0';
  base.parentNode.insertBefore(cv,base.nextSibling);
  var R;
  try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){cv.remove();return;}
  R.setPixelRatio(Math.min(2,devicePixelRatio||1));
  R.setClearColor(0x000000,0);

  var EM=0x10b981,INK=0xecefec;
  var scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.05,80);
  scene.fog=new T.Fog(0x070807,10,26);
  scene.add(new T.HemisphereLight(0xffffff,0x050806,.55));
  var sun=new T.DirectionalLight(0xffffff,.85);sun.position.set(5,10,4);scene.add(sun);
  var glow=new T.PointLight(EM,0,9);glow.position.set(0,1.2,0);scene.add(glow);

  // Basit tekrarlanabilir rastgele sayı
  var sd=42;function rnd(){sd=(sd*16807)%2147483647;return(sd-1)/2147483646;}
  function clamp(v){return v<0?0:v>1?1:v;}
  function seg(p,a,b){return clamp((p-a)/(b-a));}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function out(t){return 1-Math.pow(1-t,3);}

  // ---------- Kart ----------
  var BW=10,BD=6.4;
  var board=new T.Mesh(new T.BoxGeometry(BW,.16,BD),new T.MeshStandardMaterial({color:0x0b130f,roughness:.75,metalness:.1}));
  board.position.y=-.08;scene.add(board);
  var edge=new T.LineSegments(new T.EdgesGeometry(board.geometry),new T.LineBasicMaterial({color:0x2c3d33}));
  edge.position.copy(board.position);scene.add(edge);

  var metal=new T.MeshStandardMaterial({color:0xc9cec9,roughness:.32,metalness:.85});
  var dark=new T.MeshStandardMaterial({color:0x101210,roughness:.45,metalness:.2});
  var hole=new T.MeshBasicMaterial({color:0x020302});
  function ring(x,z,r1,r2){
    var m=new T.Mesh(new T.RingGeometry(r1,r2,24),metal);m.rotation.x=-Math.PI/2;m.position.set(x,.002,z);scene.add(m);
    var h=new T.Mesh(new T.CircleGeometry(r1,20),hole);h.rotation.x=-Math.PI/2;h.position.set(x,.003,z);scene.add(h);
  }
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){ring(c[0]*(BW/2-.35),c[1]*(BD/2-.35),.13,.24);});

  // Çip üstü yazıları
  function labelTex(txt,w,h){
    var c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
    var g=c.getContext('2d');g.fillStyle='rgba(236,239,236,.62)';
    g.font='600 '+Math.round(c.height*.16)+'px ui-monospace,Menlo,monospace';g.textAlign='center';g.textBaseline='middle';
    g.fillText(txt,c.width/2,c.height/2);
    g.beginPath();g.arc(c.height*.14,c.height*.14,c.height*.05,0,7);g.fill();
    var t=new T.CanvasTexture(c);t.anisotropy=4;return t;
  }

  // ---------- Bileşenler ----------
  var chips=[],pins=[],rects=[];
  function chip(o,i){
    var g=new T.Group();g.position.set(o.x,0,o.z);
    var body=new T.Mesh(new T.BoxGeometry(o.w,o.h,o.d),dark);body.position.y=o.h/2+.03;g.add(body);
    var top=new T.Mesh(new T.PlaneGeometry(o.w*.94,o.d*.94),new T.MeshBasicMaterial({map:labelTex(o.lab,o.w,o.d),transparent:true}));
    top.rotation.x=-Math.PI/2;top.position.y=o.h+.031;g.add(top);
    var pg=new T.BoxGeometry(.07,.035,.2),pad=new T.BoxGeometry(.1,.008,.26);
    function side(n,len,fx,fz,nx,nz){
      for(var k=0;k<n;k++){
        var u=(n===1?0:(k/(n-1)-.5))*len,px=fx+(nz?u:0),pz=fz+(nx?u:0);
        var pn=new T.Mesh(pg,metal);pn.position.set(px+nx*.1,.03,pz+nz*.1);if(nx)pn.rotation.y=Math.PI/2;g.add(pn);
        var pd=new T.Mesh(pad,metal);pd.position.set(o.x+px+nx*.12,.004,o.z+pz+nz*.12);if(nx)pd.rotation.y=Math.PI/2;scene.add(pd);
        pins.push({x:o.x+px+nx*.24,z:o.z+pz+nz*.24,nx:nx,nz:nz,c:i});
      }
    }
    if(o.qfp){side(o.n,o.w*.78,0,-o.d/2,0,-1);side(o.n,o.w*.78,0,o.d/2,0,1);side(o.n,o.d*.78,-o.w/2,0,-1,0);side(o.n,o.d*.78,o.w/2,0,1,0);}
    else{side(o.n,o.w*.78,0,-o.d/2,0,-1);side(o.n,o.w*.78,0,o.d/2,0,1);}
    scene.add(g);chips.push({g:g,at:o.at});rects.push([o.x,o.z,o.w/2+.5,o.d/2+.5]);
  }
  [
    {lab:'MZ-ESP32',x:-2.3,z:-.3,w:1.9,d:1.9,h:.2,qfp:1,n:9,at:.08},
    {lab:'MZ-MCU',x:2.5,z:.7,w:1.4,d:1.4,h:.18,qfp:1,n:7,at:.14},
    {lab:'U3',x:-.1,z:-2,w:1.3,d:.6,h:.16,n:4,at:.2},
    {lab:'U4',x:.5,z:2.1,w:1.3,d:.6,h:.16,n:4,at:.24},
    {lab:'U5',x:3.7,z:-1.8,w:.9,d:.5,h:.15,n:3,at:.28}
  ].forEach(chip);

  // 0805 dirençler ve kondansatörler
  var cap=new T.BoxGeometry(.08,.09,.13),res=new T.BoxGeometry(.18,.08,.13);
  var beige=new T.MeshStandardMaterial({color:0x2a2a26,roughness:.6});
  function freeAt(x,z){for(var k=0;k<rects.length;k++){var r=rects[k];if(Math.abs(x-r[0])<r[2]&&Math.abs(z-r[1])<r[3])return false;}return true;}
  for(var n=0,tries=0;n<18&&tries<400;tries++){
    var x=(rnd()-.5)*(BW-1.4),z=(rnd()-.5)*(BD-1.2);if(!freeAt(x,z))continue;
    var g=new T.Group(),rot=rnd()<.5;g.position.set(x,0,z);if(rot)g.rotation.y=Math.PI/2;
    var b=new T.Mesh(res,beige);b.position.y=.05;g.add(b);
    [-1,1].forEach(function(s){var e=new T.Mesh(cap,metal);e.position.set(s*.13,.05,0);g.add(e);});
    scene.add(g);chips.push({g:g,at:.3+rnd()*.14});rects.push([x,z,.35,.35]);n++;
  }

  // ---------- Yollar ----------
  var traceMat=new T.MeshStandardMaterial({color:0x0b5a40,emissive:EM,emissiveIntensity:.15,roughness:.5,metalness:.3});
  var unit=new T.BoxGeometry(1,.012,1);unit.translate(.5,0,0);
  var traces=[],used={};
  function route(a,b){
    var p1={x:a.x+a.nx*.35,z:a.z+a.nz*.35},q1={x:b.x+b.nx*.35,z:b.z+b.nz*.35};
    var dx=q1.x-p1.x,dz=q1.z-p1.z,d=Math.min(Math.abs(dx),Math.abs(dz));
    var p2={x:p1.x+Math.sign(dx)*d,z:p1.z+Math.sign(dz)*d};
    return[{x:a.x,z:a.z},p1,p2,q1,{x:b.x,z:b.z}];
  }
  for(var t=0;t<120&&traces.length<36;t++){
    var A=pins[Math.floor(rnd()*pins.length)],B=pins[Math.floor(rnd()*pins.length)];
    if(A.c===B.c)continue;var ka=A.x+','+A.z,kb=B.x+','+B.z;if(used[ka]||used[kb])continue;used[ka]=used[kb]=1;
    var pts=route(A,B),w=rnd()<.2?.09:.045,segs=[],total=0;
    for(var k=0;k<pts.length-1;k++){
      var s=pts[k],e=pts[k+1],L=Math.hypot(e.x-s.x,e.z-s.z);if(L<.001)continue;
      var m=new T.Mesh(unit,traceMat);m.position.set(s.x,.006,s.z);m.rotation.y=-Math.atan2(e.z-s.z,e.x-s.x);m.scale.set(.0001,1,w);
      scene.add(m);segs.push({m:m,L:L,o:total});total+=L;
    }
    if(rnd()<.5)ring(pts[2].x,pts[2].z,.04,.08);
    traces.push({segs:segs,total:total,pts:pts,d:traces.length*.007});
  }

  // Veri paketleri: yolların üstünde akan küçük ışıklar
  var pk=[],pg=new T.SphereGeometry(.035,10,8),pm=new T.MeshBasicMaterial({color:0x6ee7b7});
  for(t=0;t<26;t++){var mm=new T.Mesh(pg,pm);mm.visible=false;scene.add(mm);pk.push({m:mm,tr:traces[t%traces.length],u:rnd(),v:.12+rnd()*.2});}
  function along(tr,u,out){
    var d=u*tr.total,acc=0,p=tr.pts;
    for(var k=0;k<p.length-1;k++){var L=Math.hypot(p[k+1].x-p[k].x,p[k+1].z-p[k].z);
      if(acc+L>=d||k===p.length-2){var f=L?(d-acc)/L:0;out.set(p[k].x+(p[k+1].x-p[k].x)*f,.03,p[k].z+(p[k+1].z-p[k].z)*f);return;}acc+=L;}
  }

  // Serigrafi: kart adı ve köşe yazısı
  (function(){
    var c=document.createElement('canvas');c.width=2048;c.height=Math.round(2048*BD/BW);var g=c.getContext('2d');
    g.fillStyle='rgba(236,239,236,.5)';g.font='600 46px ui-monospace,Menlo,monospace';
    g.fillText('MUSKZ-01  REV A',90,c.height-80);g.textAlign='right';g.fillText('ADANA · 2026',c.width-90,c.height-80);
    var m=new T.Mesh(new T.PlaneGeometry(BW,BD),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.y=.001;scene.add(m);
  })();

  // ---------- Kamera yolu ----------
  var V=T.Vector3;
  var camPath=new T.CatmullRomCurve3([new V(0,12,.01),new V(.5,8.5,5.5),new V(-6,3.4,4.2),new V(-3.2,1.05,1.8),new V(1.2,.85,-.6),new V(5.2,1.7,-2.4)]);
  var lookPath=new T.CatmullRomCurve3([new V(0,0,0),new V(0,0,.2),new V(-1.2,0,0),new V(-.6,0,-.3),new V(2.4,.1,.6),new V(2.6,0,.7)]);
  var look=new V(),mx=0,my=0;
  addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;},{passive:true});

  function size(){var w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?55:38;cam.updateProjectionMatrix();}
  size();addEventListener('resize',size);

  function filmP(){var r=film.getBoundingClientRect(),total=film.offsetHeight-innerHeight;return clamp(-r.top/total);}
  var tmp=new V();
  function frame(){
    requestAnimationFrame(frame);
    var p=filmP(),on=seg(p,.53,.57)*(1-seg(p,.75,.79));
    cv.style.opacity=on.toFixed(3);
    if(on<=0)return;
    var lt=seg(p,.53,.79),now=performance.now()/1000;

    chips.forEach(function(c){var d=out(clamp((lt-c.at)/.1));c.g.position.y=(1-d)*3.2;c.g.visible=d>0;c.g.rotation.z=(1-d)*.3;});
    traces.forEach(function(tr){
      var r=clamp((lt-.34-tr.d)/.14)*tr.total;
      tr.segs.forEach(function(s){var f=Math.max(0,Math.min(s.L,r-s.o));s.m.scale.x=Math.max(.0001,f);s.m.visible=f>0;});
    });
    var lit=seg(lt,.5,.66);
    traceMat.emissiveIntensity=.12+lit*(.75+.15*Math.sin(now*2));
    glow.intensity=lit*1.3;glow.position.set(Math.sin(now*.4)*3,1.2,Math.cos(now*.3)*2);
    pk.forEach(function(q){q.m.visible=lit>.4;if(!q.m.visible)return;q.u=(q.u+q.v*.016)%1;along(q.tr,q.u,q.m.position);});

    var k=ease(seg(lt,.05,.98));
    camPath.getPoint(k,cam.position);lookPath.getPoint(k,look);
    cam.position.x+=mx*.6;cam.position.y-=my*.3;
    cam.lookAt(look);
    R.render(scene,cam);
  }
  window.__pcb3d=true;
  requestAnimationFrame(frame);
})();
