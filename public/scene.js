// Ana sayfa filmi: kaydırdıkça ilerleyen tek bir sahne, hepsi aynı noktalar.
// Dünya -> Adana -> noktalar bir devre kartına dizilir -> kart katmanlarına ayrılır
// -> yollar kod satırlarına açılır -> noktalar sayfanın geri kalanında araziye dönüşür.
(function(){
  var film=document.getElementById('film');
  if(!film||!window.LAND)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.documentElement;
  root.classList.add('film-on');

  var cv=document.getElementById('film-cv'),ctx=cv.getContext('2d');
  var caps=[].slice.call(film.querySelectorAll('[data-in]'));
  var hint=document.getElementById('film-skip'),bar=document.getElementById('film-bar');
  var pin=film.querySelector('.film-pin'),swipe=matchMedia('(max-width:760px),(max-height:560px)');
  var hs=document.querySelector('.hs-outer'),hsTrack=hs&&hs.querySelector('.bento');
  var D=Math.min(2,devicePixelRatio||1),W=0,H=0,M=0,narrow=false;
  var RAD=Math.PI/180,L=window.LAND,N=L.length/2;
  var lat=new Float32Array(N),lon=new Float32Array(N),seed=new Float32Array(N);
  for(var i=0;i<N;i++){lat[i]=L[2*i]*RAD;lon[i]=L[2*i+1]*RAD;seed[i]=((i*9301+49297)%233280)/233280;}
  var AD={lat:37*RAD,lon:35.32*RAD};

  var s=7;function rnd(){s=(s*16807)%2147483647;return(s-1)/2147483646;}
  var stars=[];for(i=0;i<220;i++)stars.push([rnd(),rnd(),rnd()]);

  var zx=new Float32Array(N),zy=new Float32Array(N),zv=new Float32Array(N);
  var bx=new Float32Array(N),by=new Float32Array(N),bl=new Uint8Array(N);
  var cx2=new Float32Array(N),cy2=new Float32Array(N),codeCol=new Uint8Array(N);
  var tCols=0,tRows=0,codeSz=3;

  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function clamp(v){return v<0?0:v>1?1:v;}
  function seg(p,a,b){return clamp((p-a)/(b-a));}
  function lerp(a,b,t){return a+(b-a)*t;}
  function proj(la,lo,lat0,lon0){var cl=Math.cos(la),c=Math.sin(lat0)*Math.sin(la)+Math.cos(lat0)*cl*Math.cos(lo-lon0);return[cl*Math.sin(lo-lon0),-(Math.cos(lat0)*Math.sin(la)-Math.sin(lat0)*cl*Math.cos(lo-lon0)),c];}

  // ---------- Kart: 60x36 birim, elle yerleştirilmiş dört katman ----------
  // 0: serigrafi ve bileşenler, 1: üst bakır, 2: GND düzlemi, 3: alt bakır
  var BW=60,BH=36,T8=Math.tan(Math.PI/8),lines=[],nets=[],vias=[];
  function line(l,pts){lines.push({l:l,p:pts});}
  function net(l,pts){line(l,pts);var tot=0,acc=[0];for(var k=1;k<pts.length;k++){tot+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);acc.push(tot);}
    nets.push({l:l,p:pts,acc:acc,tot:tot,u:rnd()*1.5,v:.28+rnd()*.22});}
  function rect(l,x,y,w,h){line(l,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]);}
  function circle(l,x,y,r){var p=[];for(var a=0;a<=12;a++)p.push([x+Math.cos(a*Math.PI/6)*r,y+Math.sin(a*Math.PI/6)*r]);line(l,p);}
  var EDGE=[[1.6,0],[BW-1.6,0],[BW,1.6],[BW,BH-1.6],[BW-1.6,BH],[1.6,BH],[0,BH-1.6],[0,1.6],[1.6,0]];
  function via(x,y){vias.push([x,y]);circle(0,x,y,.35);}
  // Paralel yol demeti: dirsekler 45 derece, aralık sabit kalacak şekilde kaydırılır
  function bus(l,x0,y0,x1,y1,n,bend){
    var dy=y1-y0,sg=dy<0?-1:1;
    for(var k=0;k<n;k++){var b=bend-sg*k*T8;net(l,[[x0,y0+k],[b,y0+k],[b+Math.abs(dy),y1+k],[x1,y1+k]]);}
  }
  (function build(){
    var k;
    for(k=0;k<4;k++)line(k,EDGE);
    [[2.2,2.2],[57.8,2.2],[2.2,33.8],[57.8,33.8]].forEach(function(h){circle(0,h[0],h[1],.9);circle(3,h[0],h[1],.9);});
    // U1: ESP32, U2: MCU, U3: sürücü
    rect(0,13,13,10,10);rect(0,13.7,13.7,8.6,8.6);circle(0,14.8,14.8,.4);
    rect(0,40,8,8,8);rect(0,40.7,8.7,6.6,6.6);circle(0,41.7,9.7,.35);
    rect(0,40,24,9,5);circle(0,41.2,27.8,.35);
    for(k=0;k<8;k++){
      line(0,[[11.8,14.5+k],[13,14.5+k]]);line(0,[[23,14.5+k],[24.2,14.5+k]]);
      line(0,[[14.5+k,11.8],[14.5+k,13]]);line(0,[[14.5+k,23],[14.5+k,24.2]]);
    }
    for(k=0;k<6;k++){
      line(0,[[38.8,9.5+k],[40,9.5+k]]);line(0,[[48,9.5+k],[49.2,9.5+k]]);
      line(0,[[41.5+k,6.8],[41.5+k,8]]);line(0,[[41.5+k,16],[41.5+k,17.2]]);
    }
    for(k=0;k<7;k++){line(0,[[41.5+k,22.8],[41.5+k,24]]);line(0,[[41.5+k,29],[41.5+k,30.2]]);}
    // Kenar konnektörleri
    rect(0,1,9.5,3.4,17);for(k=0;k<8;k++)rect(0,2,10.9+k*1.9,1.4,.9);
    rect(0,55.6,8.6,3.4,14);for(k=0;k<8;k++)rect(0,56.6,9.85+k*1.6,1.4,.9);
    // ESP32 anteni
    var an=[[5,8]];for(k=0;k<6;k++){var ax=5+k*1.5;an.push([ax,k%2?6.5:2.5]);an.push([ax+1.5,k%2?6.5:2.5]);}
    an.push([14,8],[14.5,8.5],[14.5,11.8]);net(1,an);
    // J1 -> U1
    for(k=0;k<8;k++){var ya=11.35+k*1.9,yb=14.5+k,d=Math.abs(yb-ya),xb=11-d;net(1,[[3.4,ya],[xb,ya],[11,yb],[11.8,yb]]);}
    // U1 -> U2 ve U1 -> U3
    bus(1,24.2,14.5,38.8,10.5,4,28.5);
    bus(1,24.2,18.5,31,20.5,4,27);
    for(k=0;k<4;k++){var y3=20.5+k,xe=44.5-k;
      if(k<2)net(1,[[31,y3],[xe-.8,y3],[xe,y3+.8],[xe,22.8]]);else{net(1,[[31,y3],[33,y3]]);via(33.4,y3);}}
    // U1 üstü -> U2 üstü ve U1 altı -> U3 altı: iç içe dirsekler
    for(k=0;k<5;k++){var yt=1.5+k*.9,xl=15.5+k,xr=46.5-k;net(1,[[xl,11.8],[xl,yt+.8],[xl+.8,yt],[xr-.8,yt],[xr,yt+.8],[xr,6.8]]);}
    for(k=0;k<6;k++){var yd=33.4-k*.9;net(1,[[14.5+k,24.2],[14.5+k,yd-.8],[15.3+k,yd],[46.7-k,yd],[47.5-k,yd-.8],[47.5-k,30.2]]);}
    // U2 -> J2
    for(k=0;k<6;k++){var r1=9.5+k,r2=10.3+k*1.6;net(1,[[49.2,r1],[53.8-(r2-r1),r1],[53.8,r2],[56.6,r2]]);}
    // 0402'ler
    [[27,9],[30,9],[35,17.5],[51,24.5],[51,26.5],[8,27.5],[31,27],[34,27]].forEach(function(c){rect(0,c[0],c[1],2,1);line(0,[[c[0]+.6,c[1]],[c[0]+.6,c[1]+1]]);line(0,[[c[0]+1.4,c[1]],[c[0]+1.4,c[1]+1]]);});
    // Alt bakır
    [8,9.2,10.4].forEach(function(x,q){via(x,31);via(54-q*1.2,31);net(3,[[x,31],[x,20-q],[x+9,11-q],[52.6-q*1.2,11-q],[54-q*1.2,12.4-q],[54-q*1.2,31]]);});
    for(k=0;k<5;k++)net(3,[[22+k*1.2,31],[22+k*1.2,24-k*.5],[30+k*1.2,16-k*.5],[30+k*1.2,14]]);
    net(3,[[33.4,22.5],[36,25.1],[36,30]]);net(3,[[33.4,23.5],[34.8,24.9],[34.8,30]]);
  })();

  // Noktaları dağıt: çizgiler boyunca eşit aralık, GND düzleminde ızgara
  var BP=(function(){
    var pts=[],x,y;
    for(y=2;y<BH;y+=1.6)for(x=2;x<BW;x+=1.6){
      if(x<17&&y<8.5)continue; // anten altında bakır olmaz
      if(!vias.some(function(v){return Math.hypot(v[0]-x,v[1]-y)<1.3;}))pts.push([x,y,2]);
    }
    var tot=0;lines.forEach(function(q){q.w=q.l===2?.35:q.l===3?.8:1;for(var k=1;k<q.p.length;k++)tot+=q.w*Math.hypot(q.p[k][0]-q.p[k-1][0],q.p[k][1]-q.p[k-1][1]);});
    var step=tot/(N-pts.length),d=step/2;
    lines.forEach(function(q){for(var k=1;k<q.p.length;k++){
      var a=q.p[k-1],b=q.p[k],len=q.w*Math.hypot(b[0]-a[0],b[1]-a[1]);
      while(d<len){pts.push([a[0]+(b[0]-a[0])*d/len,a[1]+(b[1]-a[1])*d/len,q.l]);d+=step;}
      d-=len;}});
    while(pts.length<N)pts.push(pts[pts.length-9].slice());
    pts.length=N;
    return pts.sort(function(a,b){return(Math.round(a[1])-Math.round(b[1]))||(a[0]-b[0]);});
  })();

  // Kart -> ekran. tl: eğilme (0-1), ex: katmanların ayrılması (0-1)
  var view={},mx=0,my=0,smx=0,smy=0,o2=[0,0];
  addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;},{passive:true});
  function setView(tl,ex){
    var S=narrow?W*.9/BW:Math.min(W*.54/BW,H*.74/BH);
    view.S=S*(1-.1*tl);view.cx=narrow?W/2:W*.655;view.cy=narrow?H*.35:H*.5;
    var t=tl*(.98+smy*.12),yw=tl*(-.5+smx*.22);
    view.ct=Math.cos(t);view.st=Math.sin(t);view.cyw=Math.cos(yw);view.syw=Math.sin(yw);view.ex=ex;
  }
  function bproj(x,y,l){
    var X=x-BW/2,Y=y-BH/2,z=(1.5-l)*(.25+view.ex*8.5);
    var x1=X*view.cyw-Y*view.syw,y1=X*view.syw+Y*view.cyw;
    var ys=y1*view.ct-z*view.st,f=1/(1-(y1*view.st+z*view.ct)/150);
    o2[0]=view.cx+x1*view.S*f;o2[1]=view.cy+ys*view.S*f;return o2;
  }

  // Safari'nin adres çubuğu açılıp kapanırken tuval ölçüsü değişmez (lvh), o yüzden sahne zıplamaz
  function resize(){if(cv.clientWidth!==W||cv.clientHeight!==H)layout();}
  function layout(){
    W=cv.clientWidth;H=cv.clientHeight;narrow=W<760&&H>W;cv.width=W*D;cv.height=H*D;M=Math.min(W,H);
    var R=M*2.2,i,k;
    for(i=0;i<N;i++){var q=proj(lat[i],lon[i],AD.lat,AD.lon);zx[i]=W/2+q[0]*R;zy[i]=H/2+q[1]*R;zv[i]=q[2];}
    var order=[];for(i=0;i<N;i++)order.push(i);
    order.sort(function(a,b){return(zy[a]-zy[b])||(zx[a]-zx[b]);});
    for(k=0;k<N;k++){var id=order[k];bx[id]=BP[k][0];by[id]=BP[k][1];bl[id]=BP[k][2];}
    // Kod satırları
    var left=W*(narrow?.06:.1),maxw=W*(narrow?.88:.8),cs=Math.max(4,M/80),line;
    function code(cs){var lh=cs*2.2,cap=Math.floor(maxw/cs*.8),col=0,ind=0,len;line=0;s=23;len=Math.floor(cap*(.25+rnd()*.7));
      for(var k=0;k<N;k++){var id2=order[k];
        if(col>=len){line++;col=0;ind=Math.max(0,Math.min(4,ind+(rnd()<.35?1:rnd()<.5?-1:0)));len=Math.max(4,Math.floor((cap-ind*4)*(.15+rnd()*.85)));if(rnd()<.1)line++;}
        var word=Math.floor(col/5);cx2[id2]=left+(ind*4+col+word)*cs;cy2[id2]=line*lh;codeCol[id2]=(word%4===0&&col%5<3)?1:0;col++;}
      return line*lh;}
    var hgt=code(cs);while(hgt>H*.78&&cs>2){cs*=.93;hgt=code(cs);}
    var top=(H-hgt)/2;for(k=0;k<N;k++)cy2[k]+=top;
    codeSz=Math.max(1.5,cs*.72);
    tCols=Math.round(Math.sqrt(N*2.2));tRows=Math.ceil(N/tCols);
    // Yatay kayan projeler için yükseklik
    if(hs&&hsTrack&&swipe.matches){hs.style.height=hsTrack.style.transform='';hs._extra=0;hs._tx=null;}
    else if(hs&&hsTrack){var l0=hsTrack.getBoundingClientRect().left-(hs._tx||0),extra=Math.max(0,l0+hsTrack.scrollWidth-W+16);hs.style.height=(H+extra)+'px';hs._extra=extra;}
  }

  function filmP(){var r=film.getBoundingClientRect(),total=film.offsetHeight-pin.offsetHeight;return clamp(-r.top/total);}
  function restQ(){var end=film.offsetTop+film.offsetHeight-H,max=root.scrollHeight-H;return clamp((scrollY-end)/Math.max(1,max-end));}

  function terrain(i,q,now,out){
    var c=i%tCols,r=Math.floor(i/tCols),x=(c/(tCols-1)-.5)*3.2;
    var travel=q*12+now*.02,zrow=((r/tRows)*6-travel%6+6)%6,zd=.6+zrow,wz=zrow+travel;
    var y=-.55+.22*Math.sin(x*1.7+wz*.9+now*.25)*Math.cos(wz*.35-now*.1)+.08*Math.sin(x*5+wz*2);
    out[0]=W/2+x/zd*W*.42;out[1]=H*.42-y/zd*H*.75;
    out[2]=clamp(zrow/.4)*clamp((6-zrow)/1.5)*clamp(1.4/zd);out[3]=Math.max(1,2.6/zd);out[4]=y>-.36?1:0;
  }

  function path(pts,l){ctx.beginPath();trace(pts,l);}
  function trace(pts,l){for(var k=0;k<pts.length;k++){var o=bproj(pts[k][0],pts[k][1],l);if(k)ctx.lineTo(o[0],o[1]);else ctx.moveTo(o[0],o[1]);}}
  function at(n,d){for(var k=1;k<n.acc.length;k++)if(d<=n.acc[k]||k===n.acc.length-1){var f=clamp((d-n.acc[k-1])/((n.acc[k]-n.acc[k-1])||1));return[lerp(n.p[k-1][0],n.p[k][0],f),lerp(n.p[k-1][1],n.p[k][1],f)];}}
  function pulse(n,a,b){a=Math.max(0,a);b=Math.min(n.tot,b);if(b<=a)return;var p=[at(n,a)];for(var k=0;k<n.acc.length;k++)if(n.acc[k]>a&&n.acc[k]<b)p.push(n.p[k]);p.push(at(n,b));trace(p,n.l);}

  var LA=[.55,.48,.16,.34],NAME=['SILK','TOP','GND','BOT'];
  function drawBoard(on,live,dt){
    ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=1;
    for(var l=3;l>=0;l--){
      if(view.ex>.02){path(EDGE,l);ctx.fillStyle='rgba(11,26,39,'+(.5*on*view.ex).toFixed(3)+')';ctx.fill();} // üst katman alttakini hafifçe örter
      ctx.strokeStyle='rgba(201,224,238,'+(LA[l]*on).toFixed(3)+')';
      ctx.beginPath();lines.forEach(function(q){if(q.l===l)trace(q.p,l);});ctx.stroke(); // katman başına tek çizim
      if(live>0){
        ctx.strokeStyle='rgba(255,122,61,'+(live*on).toFixed(3)+')';ctx.lineWidth=narrow?1.4:2;
        ctx.beginPath();nets.forEach(function(n){if(n.l===l){var d=n.u*(n.tot+7);pulse(n,d-7,d);}});ctx.stroke();
        ctx.lineWidth=1;
      }
    }
    if(view.ex>.05){ // via'lar katmanları birbirine bağlar
      ctx.strokeStyle='rgba(255,122,61,'+(.55*on*view.ex).toFixed(3)+')';ctx.setLineDash([2,4]);
      vias.forEach(function(v){bproj(v[0],v[1],0);var x=o2[0],y=o2[1];bproj(v[0],v[1],3);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(o2[0],o2[1]);ctx.stroke();});ctx.setLineDash([]);
      if(!narrow){ctx.font='500 11px "JetBrains Mono Variable",ui-monospace,monospace';ctx.textBaseline='middle';ctx.fillStyle='rgba(201,224,238,'+(.6*on*view.ex).toFixed(3)+')';
        for(l=0;l<4;l++){bproj(BW+1.4,BH-1,l);ctx.fillText(NAME[l],o2[0],o2[1]);}}
    }
    nets.forEach(function(n){n.u+=dt*n.v*(30/Math.max(18,n.tot));if(n.u>1.5)n.u=0;});
  }

  // Renkler önceden hazır: karede binlerce kez renk metni üretilmez
  var INKS=[],last=-1;for(i=0;i<64;i++)INKS.push('rgba(201,224,238,'+(i/63).toFixed(3)+')');for(i=0;i<32;i++)INKS.push('rgba(255,122,61,'+(i/31).toFixed(3)+')');
  var tmp=[0,0,0,0,0],p=-1,q=0,prev=0;
  function frame(ms){
    requestAnimationFrame(frame);
    var now=ms/1000,gap=Math.min(.25,Math.max(0,now-prev)),dt=Math.min(.05,gap);prev=now;
    // Kaydırma yumuşatılır: fare tekeri adım adım değil, akarak ilerler
    var raw=filmP(),rq=restQ(),kf=1-Math.exp(-gap*9),i;
    if(p<0){p=raw;q=rq;}
    p+=(raw-p)*kf;if(Math.abs(raw-p)<.0002)p=raw;
    q+=(rq-q)*kf;smx+=(mx-smx)*kf*.5;smy+=(my-smy)*kf*.5;
    ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);

    var sa=1-seg(p,.25,.42);
    if(sa>0)for(i=0;i<stars.length;i++){var st=stars[i],z=1+p*3*st[2];ctx.fillStyle='rgba(201,224,238,'+(sa*(.15+.45*st[2])).toFixed(3)+')';ctx.fillRect((st[0]-.5)*W*z+W/2,(st[1]-.5)*H*z+H/2,1+st[2]*1.2,1+st[2]*1.2);}

    var mG=seg(p,.47,.58),mC=seg(p,.75,.84),mT=seg(p,.9,1);
    setView(ease(seg(p,.57,.68)),ease(seg(p,.6,.7))*(1-ease(seg(p,.73,.79))));
    var on=seg(p,.53,.59)*(1-seg(p,.75,.79));
    if(on>0)drawBoard(on,seg(p,.58,.63),dt);

    var R,lat0,lon0,gcx,gcy;
    if(mG<=0){
      var a=ease(seg(p,.02,.26)),b=ease(seg(p,.24,.45));
      R=lerp(lerp(M*(narrow?.36:.38),M*.44,a),M*2.2,b);
      gcx=lerp(narrow?W/2:W*.7,W/2,a);gcy=lerp(narrow?H*.36:H*.47,narrow?lerp(H*.42,H/2,b):H/2,a);
      var spin=now*.06*(1-seg(p,.03,.24));lon0=lerp(-1.2+spin,AD.lon,ease(seg(p,.04,.28)));lat0=lerp(.3,AD.lat,ease(seg(p,.04,.3)));
    }
    last=-1;
    for(i=0;i<N;i++){
      var x2,y2,sz,al,em=false;
      if(mG<=0){var qq=proj(lat[i],lon[i],lat0,lon0);if(qq[2]<.02)continue;x2=gcx+qq[0]*R;y2=gcy+qq[1]*R;if(x2<-10||x2>W+10||y2<-10||y2>H+10)continue;sz=(1+1.6*qq[2])*(1+seg(p,.24,.45)*1.4);al=.18+.74*qq[2];}
      else if(mT>=1){terrain(i,q,now,tmp);x2=tmp[0];y2=tmp[1];sz=tmp[3];al=.42*tmp[2];em=tmp[4]&&seed[i]<.1;}
      else{
        var t1=ease(clamp(mG*1.4-seed[i]*.4)),t2=ease(clamp(mC*1.4-seed[i]*.4)),t3=ease(clamp(mT*1.4-seed[i]*.4));
        var vis=zv[i]>0,sx=vis?zx[i]:W/2+(seed[i]-.5)*W*1.4,sy=vis?zy[i]:H/2+(seed[(i+7)%N]-.5)*H*1.4;
        bproj(bx[i],by[i],bl[i]);
        x2=lerp(lerp(sx,o2[0],t1),cx2[i],t2);y2=lerp(lerp(sy,o2[1],t1),cy2[i],t2);
        sz=lerp(lerp(3,narrow?1.2:2,t1),codeSz,t2);
        al=lerp(lerp(vis?.75:.6*t1,bl[i]===2?.36:.85-on*.2,t1),.55,t2);em=codeCol[i]&&t2>.5&&t3<.5;
        if(t3>0){terrain(i,q,now,tmp);x2=lerp(x2,tmp[0],t3);y2=lerp(y2,tmp[1],t3);sz=lerp(sz,tmp[3],t3);al=lerp(al,.42*tmp[2],t3);if(t3>.9&&tmp[4]&&seed[i]<.1)em=true;}
      }
      if(al<.01)continue;
      var ci=em?64+Math.round(Math.max(al,p>=1?.4:.6)*31):Math.round(Math.min(1,al)*63);if(ci!==last)ctx.fillStyle=INKS[last=ci];
      ctx.fillRect(x2-sz/2,y2-sz/2,sz,sz);
    }

    // Adana işareti
    var mk=seg(p,.18,.25)*(1-seg(p,.46,.5));
    if(mk>0&&mG<=0){var aq=proj(AD.lat,AD.lon,lat0,lon0);if(aq[2]>0){var ax=gcx+aq[0]*R,ay=gcy+aq[1]*R,ph=(now%2.4)/2.4;
      ctx.strokeStyle='rgba(255,122,61,'+(mk*(1-ph)).toFixed(2)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(ax,ay,6+ph*30,0,7);ctx.stroke();
      ctx.fillStyle='rgba(255,122,61,'+mk.toFixed(2)+')';ctx.beginPath();ctx.arc(ax,ay,5+seg(p,.24,.45)*5,0,7);ctx.fill();}}

    caps.forEach(function(c){var a=+c.dataset.in,b=+c.dataset.out,f=.03,o=ease(Math.min(seg(p,a,a+f),1-seg(p,b-f,b)));
      c.style.opacity=o.toFixed(3);c.style.transform='translateY('+((1-o)*(p<a+f?20:-20)).toFixed(1)+'px)';c.style.visibility=o>0?'visible':'hidden';});
    if(bar)bar.style.transform='scaleX('+p.toFixed(4)+')';
    if(hint){hint.style.opacity=p>.95?0:1;hint.style.pointerEvents=p>.95?'none':'';}

    // Projeler: bölüm sabitlenip kartlar yana kayıyor
    if(hs&&hsTrack&&hs._extra){var hr=hs.getBoundingClientRect(),want=-clamp(-hr.top/Math.max(1,hs.offsetHeight-H))*hs._extra;
      hs._tx=hs._tx==null?want:hs._tx+(want-hs._tx)*kf;hsTrack.style.transform='translate3d('+hs._tx.toFixed(1)+'px,0,0)';}
  }

  layout();addEventListener('resize',resize);requestAnimationFrame(frame);
  // Yazı tipleri oturunca ölçüleri yenile; /#is gibi adresler doğru yere insin
  addEventListener('load',function(){
    (document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
      layout();
      var t=location.hash.length>1&&document.getElementById(location.hash.slice(1));
      if(t){t.scrollIntoView();p=-1;}
    });
  });
  if(hint)hint.addEventListener('click',function(e){var t=document.getElementById('kim');if(t){e.preventDefault();t.scrollIntoView();p=-1;}});
})();
