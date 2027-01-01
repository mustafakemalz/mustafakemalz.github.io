(function(){
  var EN=document.documentElement.lang==='en';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Adana saati
  var clocks=document.querySelectorAll('[data-clock]');
  function tick(){var t=new Date().toLocaleTimeString(EN?'en-GB':'tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',second:'2-digit'});clocks.forEach(function(c){c.textContent='Adana '+t});}
  if(clocks.length){tick();setInterval(tick,1000);}

  // Kaydırınca beliren bloklar
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target;el.classList.add('in');io.unobserve(el);
      // Belirme bitince sınıf kalkar; gecikme hover geçişlerine bulaşmaz
      setTimeout(function(){el.classList.remove('rv');el.style.transitionDelay='';},700+(el.dataset.d||0)*60);}});},{threshold:.12});
    rv.forEach(function(el,i){el.style.transitionDelay=((el.dataset.d||0)*60)+'ms';io.observe(el);});
  } else rv.forEach(function(el){el.classList.add('in')});

  // Kartlarda imleci takip eden ışık
  document.querySelectorAll('.spot').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');});
    el.addEventListener('pointerleave',function(){el.style.setProperty('--mx','-400px');});
  });

  // Easter egg: Konami kodu, "musk" yazmak ya da (telefonda) alttaki "Adana, TR"ye 5 kez dokunmak
  var seq=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'],pos=0,typed='';
  function egg(){location.href=(EN?'/en':'')+'/easteregg';}
  document.addEventListener('keydown',function(e){
    if(/input|textarea/i.test(e.target.tagName)||e.key.length>1&&e.key.indexOf('Arrow'))return;
    var k=e.key.length===1?e.key.toLowerCase():e.key;
    pos=k===seq[pos]?pos+1:k===seq[0]?(pos===2?2:1):0;
    typed=(typed+k).slice(-4);window.__typed=typed;
    if(pos===seq.length||typed==='musk')egg();
  });
  document.querySelectorAll('[data-egg]').forEach(function(el){var n=0,t;el.addEventListener('click',function(){clearTimeout(t);t=setTimeout(function(){n=0;},1500);if(++n>=5)egg();});});

  // Dil değişince aynı bölümde kal
  document.querySelectorAll('[data-lang]').forEach(function(a){a.addEventListener('click',function(){if(location.hash)a.href=a.getAttribute('href').split('#')[0]+location.hash;});});

  // İletişim formu → Supabase
  var form=document.getElementById('contact');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var st=document.getElementById('form-status'),btn=form.querySelector('button');
      var d={name:form.ad.value.trim(),email:form.eposta.value.trim(),message:form.mesaj.value.trim()};
      if(form.site&&form.site.value){return;}
      if(!d.name||!d.email||!d.message){st.textContent=EN?'Please fill in all three fields.':'Üç alanı da doldur.';return;}
      btn.disabled=true;st.textContent=EN?'Sending...':'Gönderiliyor...';
      fetch('https://rnczxbjasvjskncjbusj.supabase.co/rest/v1/contact_messages',{method:'POST',headers:{'apikey':'sb_publishable_biAFAPpohlafHeuMgqjM8A_06Cfnjoq','Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(d)})
        .then(function(r){if(!r.ok)throw new Error(r.status);form.reset();st.textContent=EN?'Got your message. I will get back to you soon.':'Mesajın geldi. En kısa sürede dönerim.';})
        .catch(function(){st.textContent=EN?'Could not send. Please try again in a bit.':'Gönderilemedi. Biraz sonra tekrar dene.';})
        .finally(function(){btn.disabled=false;});
    });
  }
})();

// Telefondaki cam menü: mercek sekmeler arasında yaylanır, parmakla da sürüklenebilir; logo sayfayla birlikte döner
(function(){
  var menu=document.querySelector('.nav:not(.solo) .menu'),hub=document.querySelector('.hub');if(!menu||!hub)return;
  var root=document.documentElement,mq=matchMedia('(max-width:760px) and (orientation:portrait)'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var as=[].slice.call(menu.querySelectorAll('a')),mark=hub.querySelector('.lg'),lens=document.createElement('span');
  lens.className='lens';lens.setAttribute('aria-hidden','true');menu.insertBefore(lens,menu.firstChild);menu.classList.add('js');
  var x=0,w=0,v=0,tx=0,tw=0,on=false,run=false,prev=0,drag=null,moved=false,go=false,hot=-1,cur=-1,lastY=scrollY,wait=false;

  function put(){var s=Math.min(.32,Math.abs(v)/2600);lens.style.width=w.toFixed(1)+'px';lens.style.transform='translateX('+x.toFixed(1)+'px) scale('+(1+s).toFixed(3)+','+(1-s*.5).toFixed(3)+')';}
  function step(ms){
    var dt=Math.min(.032,(ms-prev)/1000||.016),n=4,h=dt/n;prev=ms;
    while(n--){v+=((tx-x)*430-v*25)*h;x+=v*h;}
    w+=(tw-w)*Math.min(1,dt*16);
    if(!drag&&Math.abs(tx-x)<.2&&Math.abs(v)<4){x=tx;w=tw;v=0;run=false;put();return;}
    put();requestAnimationFrame(step);
  }
  function kick(){if(calm){x=tx;w=tw;v=0;put();return;}if(!run){run=true;prev=performance.now();requestAnimationFrame(step);}}
  function light(i){hot=i;as.forEach(function(a,k){a.classList.toggle('hot',k===i);});}
  function aim(i){
    light(i);if(!mq.matches)return;
    if(i<0){on=false;lens.style.opacity=0;return;}
    tx=as[i].offsetLeft;tw=as[i].offsetWidth;if(!on){x=tx;w=tw;v=0;put();}
    on=true;lens.style.opacity=1;kick();
  }

  // Ana sayfada hangi bölümdeysen o sekme yanar
  function spy(){
    var c=-1,y=innerHeight*.5,has=false;
    as.forEach(function(a,i){var h=a.getAttribute('href');if(h.charAt(0)!=='#')return;has=true;var r=document.getElementById(h.slice(1)).getBoundingClientRect();if(r.top<y&&r.bottom>y)c=i;});
    if(!has||c===cur)return;cur=c;as.forEach(function(a,i){if(i===c)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});if(!drag)aim(c);
  }
  function scrolled(){
    wait=false;var max=root.scrollHeight-innerHeight,y=Math.max(0,Math.min(max,scrollY));
    if(!calm)mark.style.transform='rotate('+(max>0?y/max*360:0).toFixed(1)+'deg)';
    if(Math.abs(y-lastY)>6){root.classList.toggle('dock-min',y>lastY&&y>140&&y<max-60&&!drag);lastY=y;}
    spy();
  }
  addEventListener('scroll',function(){if(!wait){wait=true;requestAnimationFrame(scrolled);}},{passive:true});

  menu.addEventListener('pointerdown',function(e){if(!mq.matches||e.button)return;drag={id:e.pointerId,x:e.clientX};moved=false;menu.classList.add('press');});
  menu.addEventListener('pointermove',function(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(!moved){if(Math.abs(e.clientX-drag.x)<8)return;moved=true;root.classList.remove('dock-min');try{menu.setPointerCapture(drag.id);}catch(_){}}
    var r=menu.getBoundingClientRect(),p=e.clientX-r.left,best=0,d=1e9;
    as.forEach(function(a,i){var q=Math.abs(a.offsetLeft+a.offsetWidth/2-p);if(q<d){d=q;best=i;}});
    if(best!==hot)light(best);
    tw=as[best].offsetWidth;tx=Math.max(4,Math.min(menu.offsetWidth-tw-4,p-tw/2));if(!on){x=tx;w=tw;}on=true;lens.style.opacity=1;kick();
  });
  function end(e){
    if(!drag||e.pointerId!==drag.id)return;drag=null;menu.classList.remove('press');if(!moved)return;
    if(e.type==='pointercancel'){aim(cur);return;}
    var i=hot;aim(i);go=true;as[i].click();go=false;
  }
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  menu.addEventListener('dragstart',function(e){e.preventDefault();});
  menu.addEventListener('click',function(e){
    if(moved&&!go){e.preventDefault();e.stopPropagation();return;}
    var i=as.indexOf(e.target.closest('a'));if(i<0)return;aim(i);
    try{sessionStorage.setItem('dock',[x,w].join());}catch(_){}
  },true);
  hub.addEventListener('click',function(e){if(new URL(hub.href).pathname===location.pathname){e.preventDefault();if(window.lenis)window.lenis.scrollTo(0,{duration:calm?0:1.1});else scrollTo({top:0,behavior:calm?'auto':'smooth'});}});

  function start(){
    cur=as.findIndex(function(a){return a.hasAttribute('aria-current');});
    // Başka sayfadan gelindiyse mercek eski sekmenin yerinden kayarak gelir
    var from=null;try{from=sessionStorage.getItem('dock');sessionStorage.removeItem('dock');}catch(_){}
    if(from&&cur>=0&&mq.matches){from=from.split(',');x=+from[0];w=+from[1];on=true;put();}
    aim(cur);scrolled();
  }
  start();addEventListener('resize',function(){on=false;aim(cur);});
  addEventListener('pageshow',function(e){if(e.persisted){on=false;aim(cur);}});
})();

// Masaüstünde tekerlek kaydırması Lenis ile yumuşar. Telefonda ve "hareketi azalt"ta tarayıcının kendi kaydırması kalır.
(function(){
  if(!window.Lenis||matchMedia('(prefers-reduced-motion: reduce)').matches||matchMedia('(hover: none), (pointer: coarse)').matches)return;
  var n=new Lenis({lerp:.08,wheelMultiplier:.95,anchors:false});window.lenis=n;
  (function raf(t){n.raf(t);requestAnimationFrame(raf);})(performance.now());
  // Sayfa içi bağlantılar da yumuşak kaysın; adres çubuğundaki # da güncellensin
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
    var h=a.getAttribute('href');if(h.length<2)return;var t=document.getElementById(h.slice(1));if(!t)return;
    e.preventDefault();n.scrollTo(t,{duration:1.15});history.pushState(null,'',h);if(a.className==='skip')t.focus({preventScroll:true});
  });
})();
