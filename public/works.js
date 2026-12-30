// Proje kartlarının üstündeki nokta matris ekranlar. Her proje ne yapıyorsa onu çizer.
// Saniyede 15 kare, sadece ekrandayken. Hareket azaltma açıksa tek kare.
(function(){
  var list=[].slice.call(document.querySelectorAll('canvas[data-work]'));if(!list.length)return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROWS=26;
  function hash(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);}
  function clamp(v){return v<0?0:v>1?1:v;}

  // Her çizici (sütun, satır, sütun sayısı, zaman) alır; 0-1 parlaklık döner, 2 ve üstü zümrüttür.
  var DRAW={
    // FragStat: maç grafiği ve üzerinde gezen nişangâh
    frag:function(c,r,C,t){
      var f=function(x){return 13+Math.sin(x*.31)*3.2+Math.sin(x*.83+1)*2.2-x/C*4;};
      var hx=Math.round((Math.sin(t*.5)*.5+.5)*(C-13)+6),hy=Math.round(f(hx));
      var dx=Math.abs(c-hx),dy=Math.abs(r-hy),d=Math.hypot(c-hx,r-hy);
      if((dx===0&&dy>1&&dy<6)||(dy===0&&dx>1&&dx<6)||(d>3.4&&d<4.4))return 3;
      var y=Math.round(f(c));
      if(r===y)return 1;
      if(r>y&&r<ROWS-2)return .16+.16*(1-(r-y)/16)*(c%2);
      return 0;
    },
    // OpenController: %60 klavye; sırayla basılan tuş ve çevresine yayılan ışık
    keys:function(c,r,C,t){
      var kw=4,kh=4,cols=Math.floor((C-4)/kw),x=c-Math.floor((C-cols*kw)/2),y=r-3,row=Math.floor(y/kh);
      if(x<0||y<0||row>4||x>=cols*kw)return 0;
      var k=Math.floor(x/kw),a=Math.floor(cols*.28),b=Math.floor(cols*.72),sp=row===4&&k>=a&&k<b;
      if(y%kh===kh-1||(x%kw===kw-1&&!(sp&&k<b-1)))return 0;
      var n=Math.floor(t*1.5),pk=Math.floor(hash(n)*cols),pr=Math.floor(hash(n+50)*4),ph=t*1.5-n;
      if(k===pk&&row===pr)return 3;
      var d=Math.hypot(k-pk,(row-pr)*1.2),w=Math.exp(-Math.pow((d-ph*9)/1.3,2))*(1-ph);
      return .3+.65*w;
    },
    // ClipHunt: akan sohbet yoğunluğu; tepe noktası dikey kadraja girince yakalanır
    clip:function(c,r,C,t){
      var o=Math.floor(t*5),i=c+o,ph=i%46,pk=Math.exp(-Math.pow((ph-23)/4.2,2));
      var h=(2+hash(i)*4.5+pk*(13+hash(i+9)*4))/2,mid=Math.round((C-1)/2),y=Math.abs(r-12.5);
      var hot=Math.abs(((o+mid)%46)-23)<5;
      var fx=Math.abs(c-mid);
      if((fx===6&&y<11)||(y>10&&y<11&&fx<=6))return hot?3:.55;
      if(y<h)return fx<6&&hot?3:pk>.4?.95:.42;
      return 0;
    },
    // Envanter: barkod ve tarayıcı çizgisi
    code:function(c,r,C,t){
      var m=5;if(c<m||c>=C-m||r<4||r>21)return 0;
      var sweep=(Math.sin(t*1.1)*.5+.5)*(C-m*2-1)+m,d=Math.abs(c-sweep);
      if(d<.6)return 3;
      if(r>18)return(c-m)%4<2&&r>19&&r<22?.5:0;
      var bar=hash(Math.floor((c-m)*.77)+3)>.44;
      return bar?(d<4?1:.7):0;
    },
    // Spider-Man TR: örümcek ağı; merkezden yayılan titreşim ve halkalarda gezen nokta
    web:function(c,r,C,t){
      var x=c-(C-1)/2,y=r-12.5,d=Math.hypot(x,y),n=8,w=Math.PI*2/n,a=Math.atan2(y,x)+Math.PI*2;
      var k=a%w,off=Math.min(k,w-k),gap=5.2;
      function R(i,k){return i*gap*(1-.2*Math.sin(k/w*Math.PI));} // iplik iki kol arasında içe sarkar
      var sa=t*.5%(Math.PI*2),sr=R(2,sa%w);
      if(Math.hypot(x-Math.cos(sa)*sr,y-Math.sin(sa)*sr)<1.7)return 3;
      var wave=Math.exp(-Math.pow((d-(t*8%40))/2.4,2));
      if(d<1.2||d*Math.sin(off)<.52)return .62+.38*wave;
      for(var i=1;i<7;i++)if(Math.abs(d-R(i,k))<.5)return .34+.6*wave;
      return 0;
    }
  };

  list.forEach(function(cv,idx){
    var g=cv.getContext('2d'),fn=DRAW[cv.dataset.work],D=Math.min(2,devicePixelRatio||1),W=0,H=0,cell=0,cols=0,seen=false,last=0,t=idx*3.7;
    if(!fn)return;
    function size(){W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*D;cv.height=H*D;cell=Math.min(H/ROWS,W/38);cols=Math.floor(W/cell);draw();}
    function draw(){
      g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);var ox=(W-cols*cell)/2,oy=(H-ROWS*cell)/2,rad=cell*.32;
      for(var r=0;r<ROWS;r++)for(var c=0;c<cols;c++){
        var v=fn(c,r,cols,t),em=v>=2;
        g.fillStyle=em?'#10B981':'rgba(236,239,236,'+(.055+.8*Math.min(1,v)).toFixed(2)+')';
        g.fillRect(ox+c*cell+cell/2-rad,oy+r*cell+cell/2-rad,rad*2,rad*2);
      }
    }
    new ResizeObserver(size).observe(cv);
    if(calm)return;
    new IntersectionObserver(function(e){var was=seen;seen=e[0].isIntersecting;if(seen&&!was){last=0;requestAnimationFrame(loop);}}).observe(cv);
    function loop(ms){if(!seen)return;requestAnimationFrame(loop);if(last&&ms-last<66)return;t+=last?Math.min(.1,(ms-last)/1000):0;last=ms;draw();}
  });
})();
