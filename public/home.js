// Proje kapaklarında imleci takip eden "İncele" etiketi (sadece fareyle)
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  var cards=document.querySelectorAll('.wk .col');if(!cards.length)return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el=document.createElement('div');el.id='pill';el.setAttribute('aria-hidden','true');
  el.textContent=document.documentElement.lang==='en'?'View project':'İncele';document.body.appendChild(el);
  var tx=0,ty=0,x=0,y=0,on=false,run=false;
  function put(){el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';}
  function loop(){x+=(tx-x)*.2;y+=(ty-y)*.2;put();if(on||Math.abs(tx-x)+Math.abs(ty-y)>.5)requestAnimationFrame(loop);else run=false;}
  function hide(){on=false;el.classList.remove('on');}
  cards.forEach(function(c){
    c.addEventListener('pointerenter',function(e){tx=e.clientX;ty=e.clientY;if(!el.classList.contains('on')){x=tx;y=ty;put();}on=true;el.classList.add('on');if(!run&&!calm){run=true;requestAnimationFrame(loop);}});
    c.addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;if(calm){x=tx;y=ty;put();}});
    c.addEventListener('pointerleave',hide);
  });
  // Sayfa imlecin altından kayınca etiket boşlukta kalmasın
  addEventListener('scroll',function(){if(!on)return;var t=document.elementFromPoint(tx,ty);if(!t||!t.closest('.wk .col'))hide();},{passive:true});
})();
