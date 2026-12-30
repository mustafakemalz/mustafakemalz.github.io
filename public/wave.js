// Links ve kart sayfalarının arka planı: ana sayfadaki filmin sonundaki nokta arazisinin sakin hali.
(function(){
  var cv=document.createElement('canvas');
  cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100lvh;z-index:-1;pointer-events:none';
  document.body.insertBefore(cv,document.body.firstChild);
  var g=cv.getContext('2d'),D=Math.min(2,devicePixelRatio||1),W,H,COLS=70,ROWS=34,mx=0;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){var w=cv.clientWidth,h=cv.clientHeight;if(w===W&&h===H)return;W=w;H=h;cv.width=W*D;cv.height=H*D;}
  size();addEventListener('resize',size);
  addEventListener('pointermove',function(e){mx=e.clientX/W-.5;},{passive:true});
  function draw(now){
    now/=1000;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    var travel=now*.05+scrollY*.0015;
    for(var r=0;r<ROWS;r++){
      var zr=((r/ROWS)*6-travel%6+6)%6,zd=.7+zr,wz=zr+travel;
      var fade=Math.min(1,zr/.5)*Math.min(1,(6-zr)/1.5);
      for(var c=0;c<COLS;c++){
        var x=(c/(COLS-1)-.5)*3.4+mx*.3;
        var y=-.6+.2*Math.sin(x*1.6+wz*.9+now*.3)*Math.cos(wz*.35-now*.12)+.07*Math.sin(x*5+wz*2);
        var sx=W/2+x/zd*W*.42,sy=H*.5-y/zd*H*.7;if(sx<-4||sx>W+4)continue;
        var a=fade*Math.min(1,1.3/zd)*.5,s=Math.max(1,2.2/zd);
        g.fillStyle=y>-.42&&(c*7+r*3)%9===0?'rgba(255,122,61,'+Math.min(1,a*2).toFixed(2)+')':'rgba(201,224,238,'+a.toFixed(2)+')';
        g.fillRect(sx-s/2,sy-s/2,s,s);
      }
    }
    if(!calm)requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
