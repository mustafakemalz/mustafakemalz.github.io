// Ana sayfanın sahnesi. Tek bir nokta kümesi bütün projeleri gezdirir:
// dünya -> Adana-Dammam hattı -> Ridge Axis ekranı -> nişangâh -> FragStat ekranı
// -> klavye -> OpenController ekranı -> sayfanın geri kalanında arazi.
// Noktalar sayfadaki .orb ve .scr kutularının yerini okur; düzen CSS'te değişince sahne de uyar.
(function(){
  var root=document.documentElement,orb=document.querySelector('.orb'),secs=[].slice.call(document.querySelectorAll('.st'));
  if(!orb||secs.length!==3||!window.LAND||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  root.classList.add('world');
  var proj=document.querySelector('.proj'),pin=proj.querySelector('.pin'),tabs=[].slice.call(proj.querySelectorAll('.idx button')),tx=secs.map(function(e){return e.querySelector('.tx');}),cv=document.getElementById('world'),ctx=cv.getContext('2d');
  var scr=secs.map(function(s){return s.querySelector('.scr');}),D=Math.min(2,devicePixelRatio||1);
  var RAD=Math.PI/180,L=window.LAND,N=L.length/2,W=0,H=0,V=0,T=[],P=[],segs=[],i;
  var lat=new Float32Array(N),lon=new Float32Array(N),seed=new Float32Array(N),rank=new Uint16Array(N);
  for(i=0;i<N;i++){lat[i]=L[2*i]*RAD;lon[i]=L[2*i+1]*RAD;seed[i]=((i*9301+49297)%233280)/233280;}
  var AD=[37*RAD,35.32*RAD],DM=[26.43*RAD,50.1*RAD],MID=[31.5*RAD,42.5*RAD];

  function clamp(v){return v<0?0:v>1?1:v;}
  function seg(p,a,b){return clamp((p-a)/(b-a));}
  function lerp(a,b,t){return a+(b-a)*t;}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function hash(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);}
  var q3=[0,0,0];
  function ball(la,lo,la0,lo0){var cl=Math.cos(la),d=lo-lo0;q3[0]=cl*Math.sin(d);q3[1]=-(Math.cos(la0)*Math.sin(la)-Math.sin(la0)*cl*Math.cos(d));q3[2]=Math.sin(la0)*Math.sin(la)+Math.cos(la0)*cl*Math.cos(d);}

  // Dünyadaki sıra (kuzeyden güneye) her şeklin satır sırasına eşlenir; noktalar uçarken birbirine dolanmaz
  (function(){var o=[];for(i=0;i<N;i++)o.push(i);o.sort(function(a,b){return Math.round((lat[b]-lat[a])*30)||(lon[a]-lon[b]);});o.forEach(function(id,k){rank[id]=k;});})();
  function rows(p){return p.sort(function(a,b){return Math.round((a[1]-b[1])*22)||(a[0]-b[0]);});}
  // Izgara bozulmasın diye nokta eksiltilmez: sığan en sık aralık seçilir, artan noktalar var olanların üstüne biner
  function fit(make,n){var s=.6,p;do{p=make(s);s*=1.01;}while(p.length>n);var m=p.length;for(var k=0;p.length<n;k++)p.push(p[Math.floor(k*7.3)%m]);return p;}

  // FragStat: ELO grafiği; her 12 noktadan biri üstünde gezen nişangâhı çizer
  function curve(u){return .02-u*.34+Math.sin(u*6.3)*.17+Math.sin(u*14.5+1)*.09;}
  var NC=Math.floor(N/12),chart=rows(fit(function(s){var p=[],d=.03*s;for(var x=-1;x<=1;x+=d){var y0=curve(x);for(var k=0;k<3;k++)p.push([x,y0+k*.022,1]);for(var y=y0+.1;y<.94;y+=d*1.6)p.push([x,y,.16+.34*(1-(y-y0)/1.4)]);}return p;},N-NC));
  var hair=[];for(i=0;i<NC;i++){var f=i/NC;if(f<.6){var a=f/.6*Math.PI*2;hair.push([Math.cos(a),Math.sin(a)]);}else{var g=(f-.6)/.4*4,k=Math.floor(g),r=.55+(g-k)*.85,b=k*Math.PI/2;hair.push([Math.cos(b)*r,Math.sin(b)*r]);}}

  // OpenController: gerçek %60 dizilim, 61 tuş
  var keys=[],LAY=[[1,1,1,1,1,1,1,1,1,1,1,1,1,2],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],[1.75,1,1,1,1,1,1,1,1,1,1,1,2.25],[2.25,1,1,1,1,1,1,1,1,1,1,2.75],[1.25,1.25,1.25,6.25,1.25,1.25,1.25,1.25]];
  LAY.forEach(function(r,y){var x=0;r.forEach(function(w){keys.push([x,y,w]);x+=w;});});
  var caps=rows(fit(function(s){var p=[],d=.15*s;keys.forEach(function(k,id){for(var y=k[1]+.16;y<k[1]+.86;y+=d)for(var x=k[0]+.16;x<k[0]+k[2]-.14;x+=d)p.push([x-7.5,y-2.5,id]);});return p;},N));

  // Proje ekranları: her nokta ekranın bir karesinin rengini taşır
  var GC=Math.floor(Math.sqrt(N*1.6)),GR=Math.floor(N/GC),cols=[null,null,null];
  scr.forEach(function(el,k){
    var im=el.querySelector('img');
    function read(){try{var c=document.createElement('canvas');c.width=GC;c.height=GR;var g=c.getContext('2d');g.drawImage(im,0,0,GC,GR);var d=g.getImageData(0,0,GC,GR).data,o=[];for(var j=0;j<GC*GR;j++)o.push('rgb('+d[j*4]+','+d[j*4+1]+','+d[j*4+2]+')');cols[k]=o;}catch(e){}}
    if(im.complete&&im.naturalWidth)read();else im.addEventListener('load',read);
  });

  function layout(){
    var w=cv.clientWidth,h=cv.clientHeight;
    if(w!==W||h!==H){W=w;H=h;cv.width=W*D;cv.height=H*D;} // ölçü değişmediyse tuvali silme

    // Üç proje aynı sabit sahnede: her birine kaydırmanın üçte biri düşer
    V=pin.offsetHeight;var top=proj.getBoundingClientRect().top+scrollY,q=Math.max(1,(proj.offsetHeight-V)/3);segs=[];
    for(var k=0;k<3;k++){
      T[k]=top+k*q;P[k]=q;
      segs.push({a:T[k]+q*(k?.14:.24),b:T[k]+q*(k?.44:.54),A:k*2,B:k*2+1});
      segs.push(k<2?{a:T[k]+q*.84,b:T[k]+q*1.02,A:k*2+1,B:k*2+2}:{a:T[k]+q+V*.06,b:T[k]+q+V*.9,A:5,B:6});
    }
  }
  function resize(){if(cv.clientWidth!==W||cv.clientHeight!==H)layout();}

  var mx=0,my=0,sx=0,sy=0,drag=null,spin=.35,vel=0;
  addEventListener('pointermove',function(e){
    if(drag!=null){vel=(drag-e.clientX)*.0045;spin+=vel;drag=e.clientX;}
    if(e.pointerType!=='touch'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;}
  },{passive:true});
  orb.addEventListener('mousedown',function(e){e.preventDefault();}); // sürüklerken yazı seçilmesin
  orb.addEventListener('pointerdown',function(e){drag=e.clientX;vel=0;orb.classList.add('drag');});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){drag=null;orb.classList.remove('drag');});});

  // Bir noktanın o şekildeki yeri: o = [x, y, boy, parlaklık, renk] (renk: 0 beyaz, 1 zümrüt, 2+ ekranın kendi rengi)
  var G={},R=[],now=0,press={},t2=[0,0],nT=Math.round(Math.sqrt(N*2.2)),mT=Math.ceil(N/nT),rest=0;
  var A=[0,0,0,0,0],B=[0,0,0,0,0];
  function kb(x,y,z,r){
    var X=x*press.cy-y*press.sy,Y=x*press.sy+y*press.cy,S=r.width/16.2,ys=Y*press.ct-z*press.st,f=1/(1-(Y*press.st+z*press.ct)/26);
    t2[0]=r.left+r.width/2+X*S*f;t2[1]=r.top+r.height/2+ys*S*f;
  }
  function pose(k,i,o){
    var r,n,p,d;
    if(k===0){
      ball(lat[i],lon[i],G.la,G.lo);o[4]=0;
      if(q3[2]<.02){o[0]=G.x+(seed[i]-.5)*G.w*1.5;o[1]=G.y+(seed[(i+7)%N]-.5)*G.w;o[2]=1.5;o[3]=0;return;}
      o[0]=G.x+q3[0]*G.R;o[1]=G.y+q3[1]*G.R;o[2]=(1+1.5*q3[2])*lerp(1,1.9,G.e);o[3]=.3+.66*q3[2];
      if(G.e>0){d=Math.hypot((o[0]-G.x)/(G.w*.66),(o[1]-G.y)/(G.h*(H>W?.62:.85)));o[3]*=lerp(1,1-seg(d,.62,1.05),G.e);}
    }else if(k===6){
      var c=i%nT,rr=Math.floor(i/nT),x=(c/(nT-1)-.5)*3.2,tr=rest*12+now*.02,zr=((rr/mT)*6-tr%6+6)%6,zd=.6+zr,wz=zr+tr;
      var y=-.55+.22*Math.sin(x*1.7+wz*.9+now*.25)*Math.cos(wz*.35-now*.1)+.08*Math.sin(x*5+wz*2);
      o[0]=W/2+x/zd*W*.42;o[1]=H*.42-y/zd*H*.75;o[2]=Math.max(1,2.6/zd);o[3]=.34*clamp(zr/.4)*clamp((6-zr)/1.5)*clamp(1.4/zd);o[4]=y>-.36&&seed[i]<.1?1:0;
    }else if(k%2){
      r=R[(k-1)/2];n=rank[i];p=GC*GR;
      if(n>=p){n%=p;o[3]=0;}else o[3]=1;
      var cw=r.width/GC,ch=r.height/GR;o[0]=r.left+(n%GC+.5)*cw;o[1]=r.top+(Math.floor(n/GC)+.5)*ch;o[2]=cw*.74;o[4]=2+n;
    }else if(k===2){
      r=R[1];n=rank[i];
      if(n%12===0&&n/12<NC){p=hair[n/12];d=r.height*.17;var u=Math.sin(now*.45)*.78;o[0]=r.left+r.width/2+u*r.width/2+p[0]*d;o[1]=r.top+r.height/2+curve(u)*r.height/2+p[1]*d;o[2]=2.4;o[3]=1;o[4]=1;}
      else{p=chart[Math.min(chart.length-1,n-Math.floor(n/12)-1)];o[0]=r.left+r.width/2+p[0]*r.width/2;o[1]=r.top+r.height/2+p[1]*r.height/2;o[2]=p[2]===1?2.4:1.8;o[3]=p[2]*.95;o[4]=0;}
    }else{
      r=R[2];p=caps[rank[i]];var key=keys[p[2]],pk=keys[press.k],hit=p[2]===press.k;
      d=Math.hypot(key[0]+key[2]/2-pk[0]-pk[2]/2,(key[1]-pk[1])*1.2);
      var wv=Math.exp(-Math.pow((d-press.t*11)/1.4,2))*(1-press.t);
      kb(p[0],p[1],hit?-.4*Math.sin(Math.min(1,press.t*2)*Math.PI):wv*.35,r);
      o[0]=t2[0];o[1]=t2[1];o[2]=Math.max(1.4,r.width/16.2*.085);o[3]=.38+.6*wv;o[4]=hit&&press.t<.7?1:0;if(o[4])o[3]=1;
    }
  }

  function mark(p,name,al,pulse,below){
    ball(p[0],p[1],G.la,G.lo);if(q3[2]<.08||al<=0)return;
    var x=G.x+q3[0]*G.R,y=G.y+q3[1]*G.R;al*=seg(q3[2],.08,.3);
    ctx.globalAlpha=al*(1-pulse);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,5+pulse*24,0,7);ctx.stroke();
    ctx.globalAlpha=al;ctx.beginPath();ctx.arc(x,y,4.5,0,7);ctx.fill();
    ctx.font='500 13px "JetBrains Mono Variable",ui-monospace,monospace';ctx.fillStyle='#070807';var w=ctx.measureText(name).width,ty=y+(below?26:-18);
    ctx.globalAlpha=al*.75;ctx.fillRect(x+10,ty-12,w+10,18);ctx.globalAlpha=al;ctx.fillStyle='#ecefec';ctx.fillText(name,x+15,ty+2);ctx.fillStyle='#10B981';
  }

  var s=-1,prev=0,drawn=false;
  function frame(ms){
    requestAnimationFrame(frame);
    now=ms/1000;var gap=Math.min(.25,Math.max(0,now-prev)),kf=1-Math.exp(-gap*10),i,j;prev=now;
    if(s<0)s=scrollY;s+=(scrollY-s)*kf;if(Math.abs(scrollY-s)<.3)s=scrollY;
    sx+=(mx-sx)*kf*.5;sy+=(my-sy)*kf*.5;
    if(drag==null){spin+=vel-gap*.07;vel*=Math.exp(-gap*3);}
    for(j=0;j<segs.length-1&&s>segs[j+1].a;j++);
    var sg=segs[j],t=seg(s,sg.a,sg.b),from=sg.A,to=sg.B;
    R=scr.map(function(e){return e.getBoundingClientRect();});

    // Ekran görüntüsü, noktalar yerine oturunca üstlerinde belirir
    var full=-1;
    scr.forEach(function(e,k){
      var u=(s-T[k])/P[k],o=seg(u,k?.4:.5,k?.52:.62)*(k<2?1-seg(u,.82,.9):1-seg(s,T[k]+P[k]+V*.03,T[k]+P[k]+V*.16));
      var w=(k?seg(u,-.02,.08):1)*(k<2?1-seg(u,.88,.97):1),wt=w.toFixed(3);
      if(tx[k]._o!==wt){tx[k]._o=wt;tx[k].style.opacity=wt;tx[k].style.visibility=w>0?'visible':'hidden';}
      var act=(k===0||u>=0)&&(k===2||u<1);if(tabs[k]._a!==act){tabs[k]._a=act;act?tabs[k].setAttribute('aria-current','true'):tabs[k].removeAttribute('aria-current');}
      if(o===1)full=k;var v=o.toFixed(3);
      if(e._o!==v){e._o=v;e.style.opacity=v;e.style.visibility=o>0?'visible':'hidden';e.dataset.hold=o===1?'':'1';}
    });

    ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
    if(full>=0&&(t===0||t===1))return; // noktalar görüntünün altında, çizmeye gerek yok

    if(!drawn){drawn=true;root.classList.add('drawn');} // ilk kareye kadar yedek dünya resmi görünür
    if(from===0){
      var ro=orb.getBoundingClientRect(),r1=R[0],e=ease(seg(s,V*.12,T[0]+P[0]*.05)),m=Math.min(ro.width,ro.height);
      var ds=((spin-MID[1]+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
      G.e=e;G.w=r1.width;G.h=r1.height;G.x=lerp(ro.left+ro.width/2,r1.left+r1.width/2,e);G.y=lerp(ro.top+ro.height/2,r1.top+r1.height/2,e);
      G.R=lerp(m*.48,r1.width*1.25,e);G.lo=MID[1]+ds*(1-e)+sx*.12*(1-e);G.la=lerp(.42,MID[0],e)+sy*.1*(1-e);
    }
    if(from===4||to===4){
      var n=now*1.5,yw=-.2+sx*.35,pt=.72+sy*.25;press.k=Math.floor(hash(Math.floor(n))*keys.length);press.t=n%1;
      press.cy=Math.cos(yw);press.sy=Math.sin(yw);press.ct=Math.cos(pt);press.st=Math.sin(pt);
    }
    if(to===6)rest=seg(s,sg.a,root.scrollHeight-V);

    var last=null;
    for(i=0;i<N;i++){
      var x,y,z,al,co;
      if(t<=0){pose(from,i,A);x=A[0];y=A[1];z=A[2];al=A[3];co=A[4];}
      else if(t>=1){pose(to,i,B);x=B[0];y=B[1];z=B[2];al=B[3];co=B[4];}
      else{
        var tt=ease(clamp(t*1.4-seed[i]*.4));pose(from,i,A);pose(to,i,B);
        var sw=Math.sin(tt*Math.PI)*(seed[(i+31)%N]-.5)*Math.min(140,W*.12);
        x=lerp(A[0],B[0],tt)+sw;y=lerp(A[1],B[1],tt)-sw*.6;z=lerp(A[2],B[2],tt);al=lerp(A[3],B[3],tt);co=tt>.55?B[4]:A[4];
      }
      if(al<.015||x<-9||x>W+9||y<-9||y>H+9)continue;
      var st=co===0?'#ecefec':co===1?'#10B981':((cols[((tt>.55||t>=1)&&to%2?to:from%2?from:to)-1>>1]||0)[co-2]||'#ecefec');
      if(st!==last)ctx.fillStyle=last=st;
      ctx.globalAlpha=al;ctx.fillRect(x-z/2,y-z/2,z,z);
    }

    // Adana'dan müşteriye giden hat
    if(from===0&&t<1){
      var on=1-seg(t,0,.4),go=ease(seg(s,T[0]-V*.35,T[0]+P[0]*.16)),ph=(now%2.4)/2.4;
      ctx.strokeStyle=ctx.fillStyle='#10B981';
      if(go>0&&on>0){
        var pts=[],om=Math.acos(Math.sin(AD[0])*Math.sin(DM[0])+Math.cos(AD[0])*Math.cos(DM[0])*Math.cos(AD[1]-DM[1]));
        for(var a=0;a<=40;a++){var u=a/40,f1=Math.sin((1-u)*om),f2=Math.sin(u*om),X=f1*Math.cos(AD[0])*Math.cos(AD[1])+f2*Math.cos(DM[0])*Math.cos(DM[1]),Y=f1*Math.cos(AD[0])*Math.sin(AD[1])+f2*Math.cos(DM[0])*Math.sin(DM[1]),Z=f1*Math.sin(AD[0])+f2*Math.sin(DM[0]);
          ball(Math.atan2(Z,Math.hypot(X,Y)),Math.atan2(Y,X),G.la,G.lo);pts.push([G.x+q3[0]*G.R,G.y+q3[1]*G.R-Math.sin(u*Math.PI)*G.R*.07]);}
        ctx.globalAlpha=on*.9;ctx.lineWidth=2;ctx.beginPath();var end=Math.floor(go*40);for(a=0;a<=end;a++)a?ctx.lineTo(pts[a][0],pts[a][1]):ctx.moveTo(pts[a][0],pts[a][1]);ctx.stroke();
        if(go===1){var pp=pts[Math.floor((now*.45%1)*40)];ctx.globalAlpha=on;ctx.fillStyle='#ecefec';ctx.beginPath();ctx.arc(pp[0],pp[1],3.5,0,7);ctx.fill();ctx.fillStyle='#10B981';}
        mark(DM,'Dammam',on*seg(go,.9,1),ph,true);
      }
      mark(AD,'Adana',on,ph,false);
    }
    ctx.globalAlpha=1;
  }

  tabs.forEach(function(b,k){b.addEventListener('click',function(){scrollTo(0,T[k]+P[k]*.68);});});
  layout();addEventListener('resize',resize);requestAnimationFrame(frame);
  addEventListener('load',function(){(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
    layout();var h=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(h){h.scrollIntoView();s=-1;}
  });});
  if(window.ResizeObserver)new ResizeObserver(layout).observe(document.body);
})();
