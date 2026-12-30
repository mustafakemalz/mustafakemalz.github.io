// Noktadan görüntüye: [data-dots] kutularındaki resim ve videolar birbirine nokta dalgasıyla geçer.
// data-dots="a.jpg,b.mp4" sıradaki kaynaklar; kutunun içindeki <img> ilk kare ve yedektir.
(function(){
  var list=[].slice.call(document.querySelectorAll('[data-dots]'));
  if(!list.length||matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  function clamp(v){return v<0?0:v>1?1:v;}

  list.forEach(function(box,idx){
    var urls=box.dataset.dots.split(','),small=box.classList.contains('clip'),wait=small?3200:4800,DUR=small?1.3:1.7;
    var src=[],cur=0,seen=false,busy=false,timer=0,first=true,held=false;
    var cv=document.createElement('canvas'),g=cv.getContext('2d'),base=box.querySelector('img');
    cv.setAttribute('aria-hidden','true');box.appendChild(cv);

    function load(k){
      if(src[k])return src[k];
      var u=urls[k],e,o={ok:false};
      if(/\.mp4$/.test(u)){
        e=document.createElement('video');e.muted=true;e.loop=true;e.playsInline=true;e.setAttribute('muted','');e.setAttribute('playsinline','');e.setAttribute('aria-hidden','true');e.preload='auto';
        e.addEventListener('loadeddata',function(){o.ok=true;});e.src=u;o.video=true;
      }else{e=k===0&&base?base:new Image();if(e===base){o.ok=e.complete&&e.naturalWidth>0;e.addEventListener('load',function(){o.ok=true;});}else{e.alt='';e.onload=function(){o.ok=true;};e.src=u;}}
      o.el=e;if(e!==base){e.className='lay';e.style.opacity=0;box.insertBefore(e,cv);}
      return src[k]=o;
    }
    function show(k){src.forEach(function(o,j){if(!o)return;o.el.style.opacity=j===k?1:0;if(o.video&&j!==k)o.el.pause();});}
    function cover(c,el,w,h){var iw=el.videoWidth||el.naturalWidth,ih=el.videoHeight||el.naturalHeight,s=Math.max(w/iw,h/ih),sw=w/s,sh=h/s;c.drawImage(el,(iw-sw)/2,el===base&&!small?0:(ih-sh)/2,sw,sh,0,0,w,h);}
    function sample(el,C,R){var c=document.createElement('canvas');c.width=C;c.height=R;var x=c.getContext('2d');cover(x,el,C,R);return x.getImageData(0,0,C,R).data;}

    function next(){
      clearTimeout(timer);if(!seen||busy)return;
      var to=(cur+1)%urls.length,a=load(cur),b=load(to);
      // Sahne görüntüyü daha yeni kurduysa önce rahatça bakılsın, dalga sonra başlasın
      if(box.dataset.hold==='1'){held=true;timer=setTimeout(next,300);return;}
      if(held){held=false;timer=setTimeout(next,wait);return;}
      if(!a.ok||!b.ok){timer=setTimeout(next,400);return;}
      if(b.video)b.el.play().catch(function(){});
      run(a,b,to);
    }
    function run(a,b,to){
      var W=box.clientWidth,H=box.clientHeight,D=Math.min(2,devicePixelRatio||1),C=small?30:Math.max(40,Math.min(76,Math.round(W/13))),R=Math.max(1,Math.round(C*H/W)),cw=W/C,ch=H/R,da,db,t0=0;
      try{da=sample(a.el,C,R);db=sample(b.el,C,R);}catch(e){return;}
      busy=true;cv.width=W*D;cv.height=H*D;
      function px(d,j,f){return 'rgb('+Math.min(255,d[j]+f)+','+Math.min(255,d[j+1]+f)+','+Math.min(255,d[j+2]+f)+')';}
      function step(ms){
        if(!t0)t0=ms;var t=(ms-t0)/1000/DUR;
        if(t>=1||box.dataset.hold==='1'){cur=to;show(cur);g.clearRect(0,0,cv.width,cv.height);busy=false;timer=setTimeout(next,wait);return;}
        g.setTransform(D,0,0,D,0,0);cover(g,a.el,W,H);
        var done=new Path2D(),bg=new Path2D(),dots=[];
        for(var r=0;r<R;r++)for(var c=0;c<C;c++){
          var p=clamp(t*2.1-(c/C*.7+r/R*.3)*1.1);if(p<=0)continue;
          var x=c*cw,y=r*ch;if(p>=1){done.rect(x,y,cw+.5,ch+.5);continue;}
          bg.rect(x,y,cw+.5,ch+.5);var j=(r*C+c)*4,s=p<.5?1-p*1.3:.35+(p-.5)*1.3;
          dots.push([x+cw/2-cw*s/2,y+ch/2-ch*s/2,cw*s,ch*s,p<.5?px(da,j,18):px(db,j,18)]);
        }
        g.fillStyle='#0b0d0b';g.fill(bg);
        for(var k=0;k<dots.length;k++){var q=dots[k];g.fillStyle=q[4];g.fillRect(q[0],q[1],q[2],q[3]);}
        g.save();g.clip(done);cover(g,b.el,W,H);g.restore();
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    new IntersectionObserver(function(e){
      seen=e[0].isIntersecting;clearTimeout(timer);var o=src[cur];
      if(seen){load(0);load(urls.length>1?1:0);if(o&&o.video)o.el.play().catch(function(){});timer=setTimeout(next,first&&small?700+idx*150:wait);first=false;}
      else if(o&&o.video)o.el.pause();
    },{threshold:.35}).observe(box);
  });
})();
