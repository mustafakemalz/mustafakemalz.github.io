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
    // OpenController: gamepad, gezen çubuklar, sırayla yanan tuşlar
    pad:function(c,r,C,t){
      var x=c-(C-1)/2,y=r-12,ax=Math.abs(x);
      var body=Math.pow(ax/17,4)+Math.pow((y+1)/7.4,4),grip=Math.hypot((ax-12.5)/5,(y-5)/6.2);
      var inn=body<1||grip<1;if(!inn)return 0;
      var b2=Math.pow(ax/15.9,4)+Math.pow((y+1)/6.3,4),g2=Math.hypot((ax-12.5)/3.9,(y-5)/5.1);
      var edge=!(b2<1||g2<1);
      var on=Math.floor(t*1.6)%4,bt=[[0,-3],[3,0],[0,3],[-3,0]];
      for(var k=0;k<4;k++)if(Math.hypot(x-10.5-bt[k][0]*.8,y+2-bt[k][1]*.8)<1.05)return k===on?3:.9;
      if((Math.abs(x+10.5)<.8&&Math.abs(y+2)<3)||(Math.abs(y+2)<.8&&Math.abs(x+10.5)<3))return .75;
      for(k=-1;k<2;k+=2){var sx=k*4.6+Math.cos(t*1.3+k)*1.1,sy=3+Math.sin(t*1.3+k)*1.1,d=Math.hypot(x-sx,y-sy);if(d<1.7)return 1;if(Math.hypot(x-k*4.6,y-3)<3)return .3;}
      return edge?.85:.12;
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
    // Board Tracker: aynı anda düzenlenen tablo, iki imleç
    table:function(c,r,C,t){
      var cw=8,rh=4,x=c%cw,y=(r-1)%rh,col=Math.floor(c/cw),row=Math.floor((r-1)/rh);
      if(r<1||row>5||col>=Math.floor(C/cw))return 0;
      if(x===cw-1||y===rh-1)return 0;
      if(row===0)return y===1&&x>0&&x<5?1:0;
      var step=Math.floor(t*.9),n=Math.floor(C/cw)*5,a=(step*7)%n,b=(step*11+5)%n,id=(row-1)*Math.floor(C/cw)+col;
      if(id===a)return 3;
      if(id===b)return(x===0||x===cw-2||y===0||y===rh-2)?1:.2;
      var w=2+Math.floor(hash(id+Math.floor((step+id)/9)*31)*4);
      return y===1&&x>0&&x<=w?.62:.1;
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
    // Pizza Brozza: bir dilim ayrılıp geri dönüyor
    pizza:function(c,r,C,t){
      var x=c-(C-1)/2,y=r-12.5,pull=clamp(Math.sin(t*.9)*1.6)*3.6,ang=-Math.PI/4,w=Math.PI/8;
      function slice(x,y){var a=Math.atan2(y,x)-ang;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<w;}
      function pie(x,y){var d=Math.hypot(x,y);if(d>11.4)return 0;if(d>9.8)return .95;
        for(var k=0;k<9;k++){var a=k*2.4+.4,q=3+(k%3)*2.6;if(Math.hypot(x-Math.cos(a)*q,y-Math.sin(a)*q)<1.25)return 3;}return .34;}
      var px=x-Math.cos(ang)*pull,py=y-Math.sin(ang)*pull;
      if(slice(px,py)&&Math.hypot(px,py)<11.4)return pie(px,py);
      if(slice(x,y))return 0;
      return pie(x,y);
    }
  };

  list.forEach(function(cv,idx){
    var g=cv.getContext('2d'),fn=DRAW[cv.dataset.work],D=Math.min(2,devicePixelRatio||1),W=0,H=0,cell=0,cols=0,seen=false,last=0,t=idx*3.7;
    if(!fn)return;
    function size(){W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*D;cv.height=H*D;cell=H/ROWS;cols=Math.max(24,Math.floor(W/cell));draw();}
    function draw(){
      g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);var ox=(W-cols*cell)/2,rad=cell*.32;
      for(var r=0;r<ROWS;r++)for(var c=0;c<cols;c++){
        var v=fn(c,r,cols,t),em=v>=2;
        g.fillStyle=em?'#10B981':'rgba(236,239,236,'+(.055+.8*Math.min(1,v)).toFixed(2)+')';
        g.fillRect(ox+c*cell+cell/2-rad,r*cell+cell/2-rad,rad*2,rad*2);
      }
    }
    new ResizeObserver(size).observe(cv);
    if(calm)return;
    new IntersectionObserver(function(e){var was=seen;seen=e[0].isIntersecting;if(seen&&!was){last=0;requestAnimationFrame(loop);}}).observe(cv);
    function loop(ms){if(!seen)return;requestAnimationFrame(loop);if(last&&ms-last<66)return;t+=last?Math.min(.1,(ms-last)/1000):0;last=ms;draw();}
  });
})();
