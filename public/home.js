// Girişteki noktalı dünya: hafifçe salınır, tutup çevrilebilir, Adana-Dammam hattını gösterir.
// Sadece ekrandayken çizilir. Hareket azaltma açıksa tek kare.
(function(){
  var orb=document.querySelector('.orb');if(!orb||!window.LAND)return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv=document.createElement('canvas'),g=cv.getContext('2d');orb.appendChild(cv);
  var RAD=Math.PI/180,L=window.LAND,N=L.length/2,D=Math.min(2,devicePixelRatio||1),S=0,i;
  var la=new Float32Array(N),lo=new Float32Array(N);for(i=0;i<N;i++){la[i]=L[2*i]*RAD;lo[i]=L[2*i+1]*RAD;}
  var AD=[37*RAD,35.32*RAD],DM=[26.43*RAD,50.1*RAD],LA0=.5,LO0=36*RAD;
  var INK=[];for(i=0;i<32;i++)INK.push('rgba(201,224,238,'+(i/31).toFixed(3)+')');
  var q=[0,0,0],c0,s0,spin=0,vel=0,drag=null,seen=true,run=false,t0=0,prev=0;
  function ball(a,o,lo0){var c=Math.cos(a),d=o-lo0;q[0]=c*Math.sin(d);q[1]=-(c0*Math.sin(a)-s0*c*Math.cos(d));q[2]=s0*Math.sin(a)+c0*c*Math.cos(d);}

  // Hattın noktaları bir kez hesaplanır
  var arc=[];(function(){
    function v(p){return[Math.cos(p[0])*Math.cos(p[1]),Math.cos(p[0])*Math.sin(p[1]),Math.sin(p[0])];}
    var a=v(AD),b=v(DM),om=Math.acos(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]);
    for(var k=0;k<=40;k++){var u=k/40,f=Math.sin((1-u)*om),h=Math.sin(u*om),x=f*a[0]+h*b[0],y=f*a[1]+h*b[1],z=f*a[2]+h*b[2];arc.push([Math.atan2(z,Math.hypot(x,y)),Math.atan2(y,x),1+.09*Math.sin(u*Math.PI)]);}
  })();

  function size(){var w=orb.clientWidth;if(w===S)return;S=w;cv.width=cv.height=S*D;draw(performance.now()/1000);}
  function city(p,name,lo0,R,below){
    ball(p[0],p[1],lo0);if(q[2]<.1)return;var x=S/2+q[0]*R,y=S/2+q[1]*R;
    g.fillStyle='#ff7a3d';g.beginPath();g.arc(x,y,S*.008+1.5,0,7);g.fill();
    g.font='600 '+Math.round(Math.max(13,S*.021))+'px "Inter Variable",sans-serif';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#0b1a27';g.fillStyle='#eaf1f5';
    var ty=y+(below?S*.045+4:-S*.022);g.textAlign=below?'left':'right';g.strokeText(name,x,ty);g.fillText(name,x,ty);
  }
  function draw(t){
    var R=S*.47,lo0=LO0+spin+(calm?0:Math.sin(t*.22)*.3),last=-1;c0=Math.cos(LA0);s0=Math.sin(LA0);
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,S,S);
    g.fillStyle='#10273a';g.beginPath();g.arc(S/2,S/2,R*1.02,0,7);g.fill();
    var k=S/620;
    for(i=0;i<N;i++){ball(la[i],lo[i],lo0);if(q[2]<.03)continue;var c=Math.round((.22+.72*q[2])*31),z=(1.1+1.7*q[2])*k;if(c!==last)g.fillStyle=INK[last=c];g.fillRect(S/2+q[0]*R-z/2,S/2+q[1]*R-z/2,z,z);}
    var go=calm?1:Math.min(1,Math.max(0,(t-t0-.5)/1.4));go=1-Math.pow(1-go,3);
    if(go>0){
      g.strokeStyle='#ff7a3d';g.lineWidth=Math.max(2,S*.004);g.lineCap='round';g.beginPath();var pen=false,n=Math.floor(go*40);
      for(i=0;i<=n;i++){ball(arc[i][0],arc[i][1],lo0);if(q[2]<.05){pen=false;continue;}var x=S/2+q[0]*R*arc[i][2],y=S/2+q[1]*R*arc[i][2];if(pen)g.lineTo(x,y);else g.moveTo(x,y);pen=true;}
      g.stroke();
    }
    city(AD,'Adana',lo0,R,false);if(go===1)city(DM,'Dammam',lo0,R,true);
  }
  function loop(ms){
    if(!seen){run=false;return;}requestAnimationFrame(loop);
    var t=ms/1000,dt=Math.min(.05,Math.max(0,t-prev));prev=t;if(!t0)t0=t;
    if(drag==null){spin+=vel;vel*=Math.exp(-dt*3);if(Math.abs(vel)<.001){spin=Math.atan2(Math.sin(spin),Math.cos(spin));spin*=Math.exp(-dt*.7);}} // bırakınca yavaşça Adana'ya döner
    draw(t);document.documentElement.classList.add('drawn');
  }
  new ResizeObserver(size).observe(orb);size();
  if(calm){document.documentElement.classList.add('drawn');document.fonts&&document.fonts.ready.then(function(){draw(0);});return;}
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen&&!run){run=true;requestAnimationFrame(loop);}}).observe(orb);
  orb.addEventListener('mousedown',function(e){e.preventDefault();});
  orb.addEventListener('pointerdown',function(e){drag=e.clientX;vel=0;orb.classList.add('drag');});
  addEventListener('pointermove',function(e){if(drag==null)return;vel=(drag-e.clientX)*2.1/S;spin+=vel;drag=e.clientX;},{passive:true});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){drag=null;orb.classList.remove('drag');});});
})();

// Projeler: üstüne gelinen ya da tıklanan panel genişler
(function(){
  var ps=[].slice.call(document.querySelectorAll('.fp')),fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function open(p){ps.forEach(function(e){var on=e===p;e.classList.toggle('on',on);e.querySelector('.fh').setAttribute('aria-expanded',on);});}
  ps.forEach(function(p){
    var t,b=p.querySelector('.fh');
    b.addEventListener('click',function(){var kb=document.activeElement===b;open(p);if(kb)p.querySelector('.fd a').focus({preventScroll:true});});
    if(fine){p.addEventListener('pointerenter',function(){t=setTimeout(function(){open(p);},110);});p.addEventListener('pointerleave',function(){clearTimeout(t);});}
  });
})();
