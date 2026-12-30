// Girişteki noktalı dünya: sadece kıtalar görünür, yavaşça döner, tutup çevrilebilir.
// Sadece ekrandayken çizilir. Hareket azaltma açıksa tek kare.
(function(){
  var orb=document.querySelector('.orb');if(!orb||!window.LAND)return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv=document.createElement('canvas'),g=cv.getContext('2d');orb.appendChild(cv);
  var RAD=Math.PI/180,L=window.LAND,N=L.length/2,D=Math.min(2,devicePixelRatio||1),S=0,i;
  var la=new Float32Array(N),lo=new Float32Array(N);for(i=0;i<N;i++){la[i]=L[2*i]*RAD;lo[i]=L[2*i+1]*RAD;}
  var AD=[37*RAD,35.32*RAD],LA0=.5,LO0=36*RAD;
  var INK=[];for(i=0;i<32;i++)INK.push('rgba(201,224,238,'+(i/31).toFixed(3)+')');
  var q=[0,0,0],c0,s0,spin=0,vel=0,drag=null,seen=true,run=false,prev=0;
  function ball(a,o,lo0){var c=Math.cos(a),d=o-lo0;q[0]=c*Math.sin(d);q[1]=-(c0*Math.sin(a)-s0*c*Math.cos(d));q[2]=s0*Math.sin(a)+c0*c*Math.cos(d);}

  function size(){var w=orb.clientWidth;if(w===S)return;S=w;cv.width=cv.height=S*D;draw(performance.now()/1000);}
  function city(p,name,lo0,R){
    ball(p[0],p[1],lo0);var al=Math.min(1,Math.max(0,(q[2]-.12)*4));if(!al)return;var x=S/2+q[0]*R,y=S/2+q[1]*R;
    g.globalAlpha=al;g.fillStyle='#ff7a3d';g.beginPath();g.arc(x,y,S*.006+1.5,0,7);g.fill();
    g.font='600 '+Math.round(Math.max(13,S*.019))+'px "Inter Variable",sans-serif';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#0b1a27';g.fillStyle='#eaf1f5';
    g.textAlign='center';g.strokeText(name,x,y-S*.022);g.fillText(name,x,y-S*.022);g.globalAlpha=1;
  }
  function draw(t){
    var R=S*.47,lo0=LO0+spin,last=-1;c0=Math.cos(LA0);s0=Math.sin(LA0);
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,S,S);
    var k=S/620;
    for(i=0;i<N;i++){ball(la[i],lo[i],lo0);if(q[2]<.03)continue;var c=Math.round(Math.min(1,q[2]*1.7)*.92*31),z=(1.1+1.7*q[2])*k;if(c!==last)g.fillStyle=INK[last=c];g.fillRect(S/2+q[0]*R-z/2,S/2+q[1]*R-z/2,z,z);}
    city(AD,'Adana',lo0,R);
  }
  function loop(ms){
    if(!seen){run=false;return;}requestAnimationFrame(loop);
    var t=ms/1000,dt=Math.min(.05,Math.max(0,t-prev));prev=t;
    if(drag==null){spin+=vel-dt*.11;vel*=Math.exp(-dt*3);} // bir tur yaklaşık bir dakika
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
