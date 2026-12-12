// Ana sayfa filmi: kaydırdıkça ilerleyen tek bir sahne.
// Giriş: uzay ve dünya -> Adana'ya iniş -> devre kartı -> kod.
// Sonra noktalar sayfanın sonuna kadar arka planda akan bir araziye dönüşür.
(function(){
  var film=document.getElementById('film');
  if(!film||!window.LAND)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.documentElement.classList.add('film-on');

  var cv=document.getElementById('film-cv'),ctx=cv.getContext('2d');
  var caps=[].slice.call(film.querySelectorAll('[data-in]'));
  var hint=document.getElementById('film-skip'),bar=document.getElementById('film-bar');
  var titles=[].slice.call(document.querySelectorAll('.title'));
  var hs=document.querySelector('.hs-outer'),hsTrack=hs&&hs.querySelector('.bento');
  var D=Math.min(2,devicePixelRatio||1),W=0,H=0,M=0;
  var RAD=Math.PI/180,L=window.LAND,N=L.length/2;
  var lat=new Float32Array(N),lon=new Float32Array(N),seed=new Float32Array(N);
  for(var i=0;i<N;i++){lat[i]=L[2*i]*RAD;lon[i]=L[2*i+1]*RAD;seed[i]=((i*9301+49297)%233280)/233280;}
  var AD={lat:37*RAD,lon:35.32*RAD};

  var s=7;function rnd(){s=(s*16807)%2147483647;return(s-1)/2147483646;}
  var stars=[];for(i=0;i<260;i++)stars.push([rnd(),rnd(),rnd()]);

  var zx=new Float32Array(N),zy=new Float32Array(N),zv=new Float32Array(N);
  var gx=new Float32Array(N),gy=new Float32Array(N),cx2=new Float32Array(N),cy2=new Float32Array(N),codeCol=new Uint8Array(N);
  var tCols=0,tRows=0,codeSz=3,gridSz=2,board=null;

  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function clamp(v){return v<0?0:v>1?1:v;}
  function seg(p,a,b){return clamp((p-a)/(b-a));}
  function lerp(a,b,t){return a+(b-a)*t;}
  function proj(la,lo,lat0,lon0){var cl=Math.cos(la),c=Math.sin(lat0)*Math.sin(la)+Math.cos(lat0)*cl*Math.cos(lo-lon0);return[cl*Math.sin(lo-lon0),-(Math.cos(lat0)*Math.sin(la)-Math.sin(lat0)*cl*Math.cos(lo-lon0)),c];}

  // ---------- Devre kartı: bileşenleri yerleştir, yolları çiz ----------
  function buildBoard(ox,oy,cols,rows,step){
    s=11;
    var occ=new Uint8Array(cols*rows),comps=[],pins=[],traces=[],vias=[],n={U:0,R:0,C:0};
    function free(x,y,w,h){if(x<1||y<1||x+w>=cols-1||y+h>=rows-1)return false;for(var j=y-1;j<=y+h;j++)for(var k=x-1;k<=x+w;k++)if(occ[j*cols+k])return false;return true;}
    function take(x,y,w,h){for(var j=y;j<y+h;j++)for(var k=x;k<x+w;k++)occ[j*cols+k]=1;}
    function px(c){return ox+c*step;}function py(r){return oy+r*step;}
    function place(kind,w,h,tries){
      for(var t=0;t<tries;t++){var x=1+Math.floor(rnd()*(cols-w-2)),y=1+Math.floor(rnd()*(rows-h-2));
        if(free(x,y,w,h)){take(x,y,w,h);var c={k:kind,x:x,y:y,w:w,h:h,d:rnd()*.6,pins:[]};
          if(kind==='U'){n.U++;c.lab='U'+n.U;
            for(var j=1;j<w;j++){c.pins.push([x+j,y,0,-1]);c.pins.push([x+j,y+h,0,1]);}
            for(j=1;j<h;j++){c.pins.push([x,y+j,-1,0]);c.pins.push([x+w,y+j,1,0]);}}
          else if(kind==='S'){n.U++;c.lab='U'+n.U;for(j=1;j<w;j++){c.pins.push([x+j,y,0,-1]);c.pins.push([x+j,y+h,0,1]);}}
          else{var isR=rnd()<.6;n[isR?'R':'C']++;c.lab=(isR?'R':'C')+n[isR?'R':'C'];c.pins.push([x,y+h/2,-1,0]);c.pins.push([x+w,y+h/2,1,0]);}
          comps.push(c);c.pins.forEach(function(p){pins.push({p:p,c:c});});return c;}}
      return null;
    }
    var big=Math.max(6,Math.min(12,Math.floor(Math.min(cols,rows)/4)));
    place('U',big,big,80);place('U',Math.round(big*.7),Math.round(big*.7),80);
    for(i=0;i<3;i++)place('S',Math.max(4,Math.round(big*.6)),Math.max(2,Math.round(big*.3)),60);
    for(i=0;i<16;i++)place(rnd()<.5?'P':'P',2,1,40);
    // Yollar: pinden dışarı çık, 45 derece kır, hedefe düz git
    var used={};
    for(var t=0;t<34;t++){
      var a=pins[Math.floor(rnd()*pins.length)],b=pins[Math.floor(rnd()*pins.length)];
      if(!a||!b||a.c===b.c)continue;var ka=a.p.join(),kb=b.p.join();if(used[ka]||used[kb])continue;used[ka]=used[kb]=1;
      var sx=px(a.p[0]),sy=py(a.p[1]),ex=px(b.p[0]),ey=py(b.p[1]);
      var s1=[sx+a.p[2]*step*1.4,sy+a.p[3]*step*1.4],e1=[ex+b.p[2]*step*1.4,ey+b.p[3]*step*1.4];
      var dx=e1[0]-s1[0],dy=e1[1]-s1[1],d=Math.min(Math.abs(dx),Math.abs(dy)),pts=[[sx,sy],s1];
      if(Math.abs(dx)>Math.abs(dy))pts.push([s1[0]+Math.sign(dx)*(Math.abs(dx)-d),s1[1]]);else pts.push([s1[0],s1[1]+Math.sign(dy)*(Math.abs(dy)-d)]);
      pts.push(e1,[ex,ey]);
      var wide=rnd()<.18;traces.push({p:pts,w:wide?3.2:1.6,d:rnd()*.5});
      if(rnd()<.45){var m=pts[2];vias.push([m[0],m[1],rnd()*.5]);}
    }
    for(t=0;t<14;t++)vias.push([px(1+Math.floor(rnd()*(cols-2))),py(1+Math.floor(rnd()*(rows-2))),rnd()*.5]);
    return{comps:comps,traces:traces,vias:vias,ox:ox,oy:oy,w:(cols-1)*step,h:(rows-1)*step,step:step};
  }

  function layout(){
    W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;M=Math.min(W,H);
    var R=M*2.2;
    for(var i=0;i<N;i++){var q=proj(lat[i],lon[i],AD.lat,AD.lon);zx[i]=W/2+q[0]*R;zy[i]=H/2+q[1]*R;zv[i]=q[2];}
    var step=Math.max(6,Math.sqrt(W*.86*H*.8/N)),cols=Math.floor(W*.86/step),rows=Math.ceil(N/cols);
    var ox=(W-(cols-1)*step)/2,oy=(H-(rows-1)*step)/2;
    var order=[];for(i=0;i<N;i++)order.push(i);
    order.sort(function(a,b){return(zy[a]-zy[b])||(zx[a]-zx[b]);});
    for(var k=0;k<N;k++){var id=order[k];gx[id]=ox+(k%cols)*step;gy[id]=oy+Math.floor(k/cols)*step;}
    gridSz=Math.max(1.2,Math.min(2.4,step*.14));
    board=buildBoard(ox,oy,cols,rows,step);
    // Kod
    var left=W*.1,maxw=W*.8,cs=Math.max(4,M/80),line;
    function code(cs){var lh=cs*2.2,cap=Math.floor(maxw/cs*.8),col=0,ind=0,len;line=0;s=23;len=Math.floor(cap*(.25+rnd()*.7));
      for(var k=0;k<N;k++){var id2=order[k];
        if(col>=len){line++;col=0;ind=Math.max(0,Math.min(4,ind+(rnd()<.35?1:rnd()<.5?-1:0)));len=Math.max(4,Math.floor((cap-ind*4)*(.15+rnd()*.85)));if(rnd()<.1)line++;}
        var word=Math.floor(col/5);cx2[id2]=left+(ind*4+col+word)*cs;cy2[id2]=line*lh;codeCol[id2]=(word%4===0&&col%5<3)?1:0;col++;}
      return line*lh;}
    var hgt=code(cs);while(hgt>H*.78&&cs>2.5){cs*=.9;hgt=code(cs);}
    var top=(H-hgt)/2;for(k=0;k<N;k++)cy2[k]+=top;
    codeSz=Math.max(1.6,cs*.75);
    // Arazi ızgarası
    tCols=Math.round(Math.sqrt(N*2.2));tRows=Math.ceil(N/tCols);
    // Yatay kayan projeler için yükseklik
    if(hs&&hsTrack){var tx=hs._tx||0,left=hsTrack.getBoundingClientRect().left-tx,extra=Math.max(0,left+hsTrack.scrollWidth-W+32);hs.style.height=(H+extra)+'px';hs._extra=extra;}
  }

  function filmP(){var r=film.getBoundingClientRect(),total=film.offsetHeight-H;return clamp(-r.top/total);}
  // Filmden sonra sayfanın geri kalanında ne kadar ilerlendi (0-1)
  function restQ(){var end=film.offsetTop+film.offsetHeight-H,max=document.documentElement.scrollHeight-H;return clamp((scrollY-end)/Math.max(1,max-end));}

  // Arazi: kamera ileri gidiyor, dalgalar zamanla nefes alıyor
  function terrain(i,q,now,out){
    var c=i%tCols,r=Math.floor(i/tCols),x=(c/(tCols-1)-.5)*3.2;
    var travel=q*18+now*.02;
    var zrow=((r/tRows)*6-travel%6+6)%6, zd=.6+zrow;
    var wz=zrow+travel;
    var y=-.55+.22*Math.sin(x*1.7+wz*.9+now*.25)*Math.cos(wz*.35-now*.1)+.08*Math.sin(x*5+wz*2);
    out[0]=W/2+x/zd*W*.42;out[1]=H*.42-y/zd*H*.75;
    var fade=clamp(zrow/.4)*clamp((6-zrow)/1.5);
    out[2]=fade*clamp(1.4/zd);out[3]=Math.max(1,2.6/zd);out[4]=y>-.36?1:0;
  }

  var tmp=[0,0,0,0,0];
  function frame(){
    var p=filmP(),now=performance.now()/1000;
    var q=restQ();
    ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);

    var sa=1-seg(p,.3,.5);
    if(sa>0){for(var i=0;i<stars.length;i++){var st=stars[i],z=1+p*3*st[2],x=(st[0]-.5)*W*z+W/2,y=(st[1]-.5)*H*z+H/2;ctx.fillStyle='rgba(236,239,236,'+(sa*(.15+.5*st[2])).toFixed(3)+')';ctx.fillRect(x,y,1+st[2]*1.2,1+st[2]*1.2);}}

    var mG=seg(p,.52,.64),mC=seg(p,.77,.86),mT=seg(p,.88,1);
    var R,lat0,lon0;
    if(mG<=0){var a=ease(seg(p,0,.3)),b=ease(seg(p,.3,.5));R=lerp(M*.16,M*.42,a);R=lerp(R,M*2.2,b);
      var spin=now*.06*(1-seg(p,.05,.3));lon0=lerp(-1.2+spin,AD.lon,ease(seg(p,.08,.38)));lat0=lerp(.2,AD.lat,ease(seg(p,.1,.4)));}
    var pcbOn=seg(p,.53,.57)*(1-seg(p,.75,.79)),p3=window.__pcb3d?pcbOn:0;

    for(i=0;i<N;i++){
      var x2,y2,sz,al,em=false;
      if(mG<=0){var qq=proj(lat[i],lon[i],lat0,lon0);if(qq[2]<.02)continue;x2=W/2+qq[0]*R;y2=H/2+qq[1]*R;if(x2<-10||x2>W+10||y2<-10||y2>H+10)continue;sz=(1+1.6*qq[2])*(1+seg(p,.3,.5)*1.6);al=.18+.78*qq[2];}
      else{
        var t1=ease(clamp(mG*1.5-seed[i]*.5)),t2=ease(clamp(mC*1.5-seed[i]*.5)),t3=ease(clamp(mT*1.5-seed[i]*.5));
        var sx=zv[i]>0?zx[i]:W/2+(seed[i]-.5)*W*1.4,sy=zv[i]>0?zy[i]:H/2+(seed[(i+7)%N]-.5)*H*1.4;
        x2=lerp(lerp(sx,gx[i],t1),cx2[i],t2);y2=lerp(lerp(sy,gy[i],t1),cy2[i],t2);
        sz=lerp(lerp(3,gridSz,t1),codeSz,t2);al=lerp(lerp(.8,.22,t1),.55,t2)*(1-.85*p3);em=codeCol[i]&&t2>.5&&t3<.5;
        if(t3>0){terrain(i,q,now,tmp);x2=lerp(x2,tmp[0],t3);y2=lerp(y2,tmp[1],t3);sz=lerp(sz,tmp[3],t3);al=lerp(al,.55*tmp[2],t3);if(t3>.9&&tmp[4]&&seed[i]<.12)em=true;}
      }
      if(al<.01)continue;
      ctx.fillStyle=em?'rgba(16,185,129,'+Math.max(al,.6).toFixed(2)+')':'rgba(236,239,236,'+al.toFixed(2)+')';
      ctx.fillRect(x2-sz/2,y2-sz/2,sz,sz);
    }

    // Adana işareti
    var mk=seg(p,.22,.3)*(1-seg(p,.5,.56));
    if(mk>0&&mG<=0){var aq=proj(AD.lat,AD.lon,lat0,lon0);if(aq[2]>0){var ax=W/2+aq[0]*R,ay=H/2+aq[1]*R,ph=(now%2.2)/2.2;
      ctx.strokeStyle='rgba(16,185,129,'+(mk*(1-ph)).toFixed(2)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(ax,ay,6+ph*30,0,7);ctx.stroke();
      ctx.fillStyle='rgba(16,185,129,'+mk.toFixed(2)+')';ctx.beginPath();ctx.arc(ax,ay,5+seg(p,.3,.5)*6,0,7);ctx.fill();}}

    if(pcbOn>0&&board&&!window.__pcb3d)drawBoard(p,pcbOn);

    caps.forEach(function(c){var a=+c.dataset.in,b=+c.dataset.out,f=.035,o=Math.min(seg(p,a,a+f),1-seg(p,b-f,b));
      c.style.opacity=o.toFixed(3);c.style.transform='translateY('+((1-o)*(p<a+f?24:-24)).toFixed(1)+'px)';c.style.visibility=o>0?'visible':'hidden';});
    if(bar)bar.style.transform='scaleX('+p.toFixed(4)+')';
    if(hint)hint.style.opacity=p>.97?0:1;

    // Başlıklar ekrana girerken yandan kayarak yerine oturuyor
    titles.forEach(function(t){var rr=t.getBoundingClientRect();if(rr.bottom<0||rr.top>H)return;var k=clamp((H-rr.top)/(H*.7));t.style.transform='translateX('+((1-ease(k))*-12).toFixed(2)+'vw)';t.style.opacity=(.2+.8*k).toFixed(2);});
    // Projeler: bölüm sabitlenip kartlar yana kayıyor
    if(hs&&hsTrack&&hs._extra){var hr=hs.getBoundingClientRect(),hk=clamp(-hr.top/Math.max(1,hs.offsetHeight-H));hs._tx=-hk*hs._extra;hsTrack.style.transform='translateX('+hs._tx.toFixed(1)+'px)';}

    requestAnimationFrame(frame);
  }

  function drawBoard(p,on){
    var B=board,st=B.step,k0=seg(p,.55,.66);
    ctx.globalAlpha=on;
    // Kart kenarı ve montaj delikleri
    ctx.strokeStyle='rgba(236,239,236,.35)';ctx.lineWidth=1;
    var pad=st*.8;roundRect(B.ox-pad,B.oy-pad,B.w+pad*2,B.h+pad*2,st*.8);ctx.stroke();
    [[B.ox,B.oy],[B.ox+B.w,B.oy],[B.ox,B.oy+B.h],[B.ox+B.w,B.oy+B.h]].forEach(function(h){ctx.beginPath();ctx.arc(h[0],h[1],st*.45,0,7);ctx.stroke();ctx.beginPath();ctx.arc(h[0],h[1],st*.22,0,7);ctx.stroke();});
    // Bakır yollar
    ctx.lineCap='round';ctx.lineJoin='round';
    B.traces.forEach(function(tr){var k=clamp((k0-tr.d*.45)/.55);if(k<=0)return;
      var tot=0,sl=[];for(var j=1;j<tr.p.length;j++){var l=Math.hypot(tr.p[j][0]-tr.p[j-1][0],tr.p[j][1]-tr.p[j-1][1]);sl.push(l);tot+=l;}
      var left=tot*k;ctx.strokeStyle='rgba(16,185,129,.9)';ctx.lineWidth=tr.w;ctx.beginPath();ctx.moveTo(tr.p[0][0],tr.p[0][1]);
      for(j=1;j<tr.p.length&&left>0;j++){var f=Math.min(1,left/(sl[j-1]||1));ctx.lineTo(lerp(tr.p[j-1][0],tr.p[j][0],f),lerp(tr.p[j-1][1],tr.p[j][1],f));left-=sl[j-1];}
      ctx.stroke();});
    // Via'lar
    B.vias.forEach(function(v){var k=clamp((k0-v[2]*.5)*3);if(k<=0)return;ctx.fillStyle='rgba(16,185,129,'+(.9*k).toFixed(2)+')';ctx.beginPath();ctx.arc(v[0],v[1],st*.32,0,7);ctx.fill();ctx.fillStyle='#070807';ctx.beginPath();ctx.arc(v[0],v[1],st*.14,0,7);ctx.fill();});
    // Bileşenler: gövde, bacaklar, pad'ler, silkscreen
    ctx.font=Math.max(9,st*.7)+'px ui-monospace,Menlo,monospace';ctx.textBaseline='bottom';
    B.comps.forEach(function(c){var k=clamp((k0-c.d*.4)*2.2);if(k<=0)return;
      var x=B.ox+c.x*st,y=B.oy+c.y*st,w=c.w*st,h=c.h*st;ctx.save();ctx.globalAlpha=on*k;
      if(c.k==='P'){ // 0805 direnç / kondansatör
        ctx.fillStyle='rgba(220,224,220,.85)';ctx.fillRect(x-st*.35,y+h/2-st*.35,st*.7,st*.7);ctx.fillRect(x+w-st*.35,y+h/2-st*.35,st*.7,st*.7);
        ctx.fillStyle='#161a17';ctx.fillRect(x+st*.4,y+h/2-st*.3,w-st*.8,st*.6);
        ctx.strokeStyle='rgba(236,239,236,.55)';ctx.lineWidth=1;ctx.strokeRect(x-st*.6,y+h/2-st*.6,w+st*1.2,st*1.2);
        ctx.fillStyle='rgba(236,239,236,.7)';ctx.fillText(c.lab,x-st*.6,y+h/2-st*.7);
      } else {
        // Bacaklar
        ctx.fillStyle='rgba(200,205,200,.9)';
        c.pins.forEach(function(pn){var px=B.ox+pn[0]*st,py=B.oy+pn[1]*st,lx=pn[2]?st*.9:st*.28,ly=pn[3]?st*.9:st*.28;ctx.fillRect(px-lx/2+pn[2]*st*.3,py-ly/2+pn[3]*st*.3,lx,ly);});
        // Gövde
        ctx.fillStyle='#121513';ctx.strokeStyle='rgba(236,239,236,.5)';ctx.lineWidth=1;roundRect(x,y,w,h,st*.2);ctx.fill();ctx.stroke();
        ctx.fillStyle='rgba(236,239,236,.5)';ctx.beginPath();ctx.arc(x+st*.7,y+st*.7,st*.22,0,7);ctx.fill();
        ctx.fillStyle='rgba(236,239,236,.75)';ctx.fillText(c.lab,x,y-st*1.1);
        if(c.k==='U'&&c.w>=7){ctx.fillStyle='rgba(236,239,236,.28)';ctx.fillText('MZ-'+(c.lab==='U1'?'ESP32':'MCU'),x+st,y+h-st*.6);}
      }
      ctx.restore();});
    ctx.fillStyle='rgba(236,239,236,.45)';ctx.fillText('MUSKZ-01  REV A',B.ox,B.oy+B.h+st*2.2);
    ctx.globalAlpha=1;
  }
  function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}

  layout();addEventListener('resize',layout);requestAnimationFrame(frame);
  setTimeout(layout,600);
  if(hint)hint.addEventListener('click',function(e){e.preventDefault();var t=document.getElementById('kim');(t||document.body).scrollIntoView({behavior:'smooth'});});
})();
