// Lab bölümündeki iki Three.js sahnesi: akıllı ev maketi ve Nico ağ haritası.
// Sadece ekranda görünürken çizilir. Hareket azaltma açıksa tek kare çizilir.
(function(){
  var lab=document.querySelector('.labrow');if(!lab)return;
  var EN=document.documentElement.lang==='en';
  document.documentElement.classList.add('has3d');
  // Three.js 600 KB: sayfa açılırken değil, bölüme yaklaşınca yüklenir
  var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();
    var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.integrity='sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';s.crossOrigin='anonymous';
    s.onload=main;s.onerror=function(){document.documentElement.classList.remove('has3d');};document.head.appendChild(s);
  },{rootMargin:'1200px'});
  io.observe(lab);

function main(){
  var T=window.THREE;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EM=0x1c71d8,INK=0xffffff;

  function stage(id,setup){
    var box=document.getElementById(id);if(!box)return;
    var cv=box.querySelector('canvas'),R;
    try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){box.style.display='none';return;}
    R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setClearColor(0,0);
    var S=setup(box,R),seen=false;
    function size(){var w=box.clientWidth,h=box.clientHeight;R.setSize(w,h,false);S.resize(w,h);if(!seen||calm)S.draw(performance.now()/1000);}
    new ResizeObserver(size).observe(box);
    new IntersectionObserver(function(es){seen=es[0].isIntersecting;}).observe(box);
    (function loop(){requestAnimationFrame(loop);if(seen&&!calm)S.draw(performance.now()/1000);})();
  }
  function tag(box,txt,cls){var d=document.createElement('span');d.className='l3-tag'+(cls?' '+cls:'');d.textContent=txt;box.appendChild(d);return d;}
  // Etiket kutunun kenarından taşmaz
  function place(el,v,cam,w,h){var p=v.clone().project(cam),t=el._w||(el._w=el.offsetWidth/2+8);el.style.transform='translate('+Math.max(t,Math.min(w-t,(p.x+1)/2*w)).toFixed(1)+'px,'+((1-p.y)/2*h).toFixed(1)+'px)';el.style.opacity=p.z<1?'':'0';}

  // ---------- Akıllı ev maketi ----------
  stage('home3d',function(box,R){
    var scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,100),house=new T.Group();
    cam.position.set(10,9,10);cam.lookAt(0,.4,0);scene.add(house);
    var faint=new T.LineBasicMaterial({color:INK,transparent:true,opacity:.28}),
        lit=new T.LineBasicMaterial({color:EM});
    var H=1.3,rooms=[
      {n:EN?'Living room':'Salon',d:EN?'Lights and motion sensor':'Işıklar ve hareket sensörü',x0:-3,x1:0,z0:-2,z1:2,dev:[-1.4,.4]},
      {n:EN?'Kitchen':'Mutfak',d:EN?'Smart plug and energy metering':'Akıllı priz ve enerji ölçümü',x0:0,x1:3,z0:-2,z1:0,dev:[1.6,-1.1]},
      {n:EN?'Bedroom':'Yatak odası',d:EN?'Temperature and humidity':'Sıcaklık ve nem',x0:0,x1:1.8,z0:0,z1:2,dev:[.9,1.2]},
      {n:EN?'Study':'Çalışma',d:EN?'Homelab and network':'Homelab ve ağ',x0:1.8,x1:3,z0:0,z1:2,dev:[2.4,.9]}
    ];
    function boxLines(x0,x1,y0,y1,z0,z1,mat){
      var g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0),l=new T.LineSegments(new T.EdgesGeometry(g),mat);
      l.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return l;
    }
    var floors=[],devs=[],beams=[];
    rooms.forEach(function(r,i){
      r.walls=boxLines(r.x0,r.x1,0,H,r.z0,r.z1,faint);house.add(r.walls);
      var f=new T.Mesh(new T.PlaneGeometry(r.x1-r.x0-.04,r.z1-r.z0-.04),new T.MeshBasicMaterial({color:EM,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
      f.rotation.x=-Math.PI/2;f.position.set((r.x0+r.x1)/2,.01,(r.z0+r.z1)/2);f.userData.i=i;house.add(f);floors.push(f);r.floor=f;
      var d=new T.Mesh(new T.SphereGeometry(.07,12,10),new T.MeshBasicMaterial({color:EM}));d.position.set(r.dev[0],.9,r.dev[1]);house.add(d);devs.push(d);
      var bm=new T.Mesh(new T.CylinderGeometry(.02,.25,.9,16,1,true),new T.MeshBasicMaterial({color:EM,transparent:true,opacity:0,depthWrite:false}));
      bm.position.set(r.dev[0],.45,r.dev[1]);house.add(bm);beams.push(bm);
      r.tag=tag(box,r.n);
    });
    // Eşyalar: kanepe, tezgah, yatak, masa ve küçük raf
    [[-2.6,-1.2,0,.35,-1.6,-.9],[-1.9,-.9,0,.4,.8,1.6],[.2,2.8,0,.45,-1.9,-1.6],[.2,1.2,0,.3,1,1.9],[2,2.9,0,.35,1.6,1.9],[2.55,2.9,0,.8,.1,.5]]
      .forEach(function(b){house.add(boxLines(b[0],b[1],b[2],b[3],b[4],b[5],faint));});
    // Çatı: iki eğik yüzün çizgileri
    var roof=new T.BufferGeometry().setFromPoints([
      new T.Vector3(-3,H,-2),new T.Vector3(-3,H+1.1,0),new T.Vector3(-3,H+1.1,0),new T.Vector3(-3,H,2),
      new T.Vector3(3,H,-2),new T.Vector3(3,H+1.1,0),new T.Vector3(3,H+1.1,0),new T.Vector3(3,H,2),
      new T.Vector3(-3,H+1.1,0),new T.Vector3(3,H+1.1,0)]);
    var roofL=new T.LineSegments(roof,new T.LineBasicMaterial({color:INK,transparent:true,opacity:.12}));roofL.position.y=.5;house.add(roofL);
    // Zemin noktaları
    var pts=[];for(var x=-5;x<=5;x+=.5)for(var z=-4;z<=4;z+=.5)pts.push(x,-.01,z);
    var gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    house.add(new T.Points(gg,new T.PointsMaterial({color:INK,size:1.6,sizeAttenuation:false,transparent:true,opacity:.18})));

    var cap=box.querySelector('[data-home]'),hover=-1,active=0,last=0,ray=new T.Raycaster(),m=new T.Vector2(),W=1,Hh=1;
    box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();m.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
      ray.setFromCamera(m,cam);var hit=ray.intersectObjects(floors)[0];hover=hit?hit.object.userData.i:-1;});
    box.addEventListener('pointerleave',function(){hover=-1;});
    return{
      resize:function(w,h){W=w;Hh=h;var a=w/h,s=w<520?5.4:4.6;cam.left=-s*a;cam.right=s*a;cam.top=s;cam.bottom=-s;cam.updateProjectionMatrix();},
      draw:function(now){
        if(hover<0&&now-last>2.8){active=(active+1)%rooms.length;last=now;}
        var cur=hover>=0?hover:active;
        house.rotation.y=Math.sin(now*.15)*.18;
        rooms.forEach(function(r,i){
          var on=i===cur,f=r.floor.material;f.opacity+=((on?.16:0)-f.opacity)*.12;
          r.walls.material=on?lit:faint;
          beams[i].material.opacity+=((on?.18:0)-beams[i].material.opacity)*.12;
          devs[i].scale.setScalar(on?1.3+.25*Math.sin(now*4):1);
          house.updateMatrixWorld();place(r.tag,devs[i].getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.35,0)),cam,W,Hh);
          r.tag.classList.toggle('on',on);
        });
        if(cap)cap.textContent=rooms[cur].n+' · '+rooms[cur].d;
        R.render(scene,cam);
      }
    };
  });

  // ---------- Nico ağ haritası ----------
  stage('nico3d',function(box,R){
    var scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,100),net=new T.Group();
    cam.position.set(0,1.2,9.5);cam.lookAt(0,0,0);scene.add(net);
    var names=EN?['homelab','muskzbot','ESP32 · living room','ESP32 · kitchen','phone','sensor hub']:['homelab','muskzbot','ESP32 · salon','ESP32 · mutfak','telefon','sensör hub'];
    var nodes=[{n:'Nico',p:new T.Vector3(0,0,0),hub:1}];
    for(var i=0;i<names.length;i++){
      var y=1-(i+.5)/names.length*2,r=Math.sqrt(1-y*y),a=i*2.39996;
      nodes.push({n:names[i],p:new T.Vector3(Math.cos(a)*r*3.4,y*2.4,Math.sin(a)*r*3.4)});
    }
    var edges=[];for(i=1;i<nodes.length;i++)edges.push([0,i]);
    [[1,2],[1,4],[3,4],[1,6],[6,3]].forEach(function(e){edges.push(e);});
    var lp=[];edges.forEach(function(e){var a=nodes[e[0]].p,b=nodes[e[1]].p;lp.push(a.x,a.y,a.z,b.x,b.y,b.z);});
    var lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));
    net.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:INK,transparent:true,opacity:.16})));
    var dotG=new T.SphereGeometry(1,16,12);
    nodes.forEach(function(nd){
      nd.m=new T.Mesh(dotG,new T.MeshBasicMaterial({color:nd.hub?EM:INK}));nd.m.scale.setScalar(nd.hub?.26:.09);nd.m.position.copy(nd.p);net.add(nd.m);
      nd.flash=0;nd.tag=tag(box,nd.n,nd.hub?'hub':'');
    });
    var halo=new T.Mesh(new T.RingGeometry(.42,.44,64),new T.MeshBasicMaterial({color:EM,transparent:true,opacity:.5,side:T.DoubleSide}));net.add(halo);
    var halo2=halo.clone();halo2.material=halo.material.clone();net.add(halo2);
    // Uzak toz
    var dust=[];for(i=0;i<420;i++){var u=Math.random()*2-1,t=Math.random()*6.283,rr=7+Math.random()*4,q=Math.sqrt(1-u*u);dust.push(Math.cos(t)*q*rr,u*rr,Math.sin(t)*q*rr);}
    var dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dust,3));
    scene.add(new T.Points(dg,new T.PointsMaterial({color:INK,size:1.4,sizeAttenuation:false,transparent:true,opacity:.25})));
    // Paketler: rastgele kenarlarda iki yönde akar, varınca hedef nokta parlar
    var pk=[],pg=new T.SphereGeometry(.045,10,8),pm=new T.MeshBasicMaterial({color:0x8eb8ec});
    function launch(q){q.e=edges[Math.floor(Math.random()*edges.length)];q.dir=Math.random()<.5;q.u=0;q.v=.35+Math.random()*.5;q.wait=Math.random()*1.5;}
    for(i=0;i<18;i++){var q={m:new T.Mesh(pg,pm)};launch(q);q.u=Math.random();net.add(q.m);pk.push(q);}
    var W=1,H=1,mx=0,my=0,prev=0,tv=new T.Vector3();
    box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;});
    return{
      resize:function(w,h){W=w;H=h;cam.aspect=w/h;cam.position.z=w<520?11.5:9.5;cam.updateProjectionMatrix();},
      draw:function(now){
        var dt=Math.min(.05,now-prev||.016);prev=now;
        net.rotation.y+=dt*.12;net.rotation.x+=((my*.5)-net.rotation.x)*.05;
        cam.position.x+=((mx*2)-cam.position.x)*.05;cam.lookAt(0,0,0);
        pk.forEach(function(q){
          if(q.wait>0){q.wait-=dt;q.m.visible=false;return;}
          q.m.visible=true;q.u+=dt*q.v;
          var a=nodes[q.e[q.dir?0:1]],b=nodes[q.e[q.dir?1:0]];
          if(q.u>=1){b.flash=1;launch(q);return;}
          q.m.position.lerpVectors(a.p,b.p,q.u);
        });
        var ph=(now%2.4)/2.4;
        halo.scale.setScalar(1+ph*1.6);halo.material.opacity=.5*(1-ph);
        var ph2=((now+1.2)%2.4)/2.4;halo2.scale.setScalar(1+ph2*1.6);halo2.material.opacity=.5*(1-ph2);
        halo.lookAt(cam.position);halo2.lookAt(cam.position);
        net.updateMatrixWorld();
        nodes.forEach(function(nd){
          nd.flash=Math.max(0,nd.flash-dt*1.8);
          if(!nd.hub){nd.m.scale.setScalar(.09+nd.flash*.08);nd.m.material.color.setHex(nd.flash>.05?EM:INK);}
          place(nd.tag,nd.m.getWorldPosition(tv).add(new T.Vector3(0,nd.hub?.45:.22,0)),cam,W,H);
          nd.tag.classList.toggle('on',nd.flash>.05||nd.hub);
        });
        R.render(scene,cam);
      }
    };
  });
}
})();
