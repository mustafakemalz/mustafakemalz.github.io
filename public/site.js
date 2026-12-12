(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Adana saati
  var clocks=document.querySelectorAll('[data-clock]');
  function tick(){var t=new Date().toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',second:'2-digit'});clocks.forEach(function(c){c.textContent='Adana '+t});}
  if(clocks.length){tick();setInterval(tick,1000);}

  // Kaydırınca beliren bloklar
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
    rv.forEach(function(el,i){el.style.transitionDelay=((el.dataset.d||0)*80)+'ms';io.observe(el);});
  } else rv.forEach(function(el){el.classList.add('in')});

  // Kartlarda imleci takip eden ışık
  document.querySelectorAll('.spot').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');});
    el.addEventListener('pointerleave',function(){el.style.setProperty('--mx','-400px');});
  });

  // Easter egg: Konami kodu ya da "musk" yazmak
  var seq=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'],pos=0,typed='';
  document.addEventListener('keydown',function(e){
    if(/input|textarea/i.test(e.target.tagName))return;
    pos=(e.key===seq[pos])?pos+1:(e.key===seq[0]?1:0);
    typed=(typed+e.key).slice(-4).toLowerCase();
    if(pos===seq.length||typed==='musk'){location.href='easteregg.html';}
  });

  // Dönen nokta dünya
  var cv=document.getElementById('globe');
  if(cv&&window.LAND){
    var ctx=cv.getContext('2d'),L=window.LAND,pts=[],dpr=Math.min(2,window.devicePixelRatio||1),size=0;
    for(var i=0;i<L.length;i+=2)pts.push([L[i]*Math.PI/180,L[i+1]*Math.PI/180]);
    var adana=[37*Math.PI/180,35.32*Math.PI/180],lat0=22*Math.PI/180,lon0=-60*Math.PI/180,target=30*Math.PI/180,t0=performance.now();
    function fit(){size=cv.clientWidth;cv.width=size*dpr;cv.height=size*dpr;}
    fit();window.addEventListener('resize',fit);
    var fb=document.getElementById('globe-fallback');if(fb)fb.style.display='none';cv.style.display='block';
    function proj(p,l){var c=Math.sin(lat0)*Math.sin(p)+Math.cos(lat0)*Math.cos(p)*Math.cos(l-lon0);return[Math.cos(p)*Math.sin(l-lon0),-(Math.cos(lat0)*Math.sin(p)-Math.sin(lat0)*Math.cos(p)*Math.cos(l-lon0)),c];}
    var dragging=false,lastX=0,vel=0;
    cv.addEventListener('pointerdown',function(e){dragging=true;lastX=e.clientX;cv.setPointerCapture(e.pointerId);});
    cv.addEventListener('pointermove',function(e){if(!dragging)return;var dx=e.clientX-lastX;lastX=e.clientX;vel=-dx*0.005;lon0+=vel;});
    cv.addEventListener('pointerup',function(){dragging=false;});
    function draw(now){
      var w=cv.width,R=w*0.46,C=w/2;
      if(!dragging){
        var el=(now-t0)/1000;
        if(el<2.4&&!reduce){lon0+=(target-lon0)*0.06;}else{vel*=0.95;lon0+=(reduce?0:0.0016)+vel;}
      }
      ctx.clearRect(0,0,w,w);
      ctx.strokeStyle='rgba(236,239,236,.12)';ctx.lineWidth=dpr;ctx.beginPath();ctx.arc(C,C,R,0,Math.PI*2);ctx.stroke();
      for(var k=0;k<pts.length;k++){var q=proj(pts[k][0],pts[k][1]);if(q[2]<0.02)continue;var s=(1.1+1.6*q[2])*dpr;ctx.fillStyle='rgba(236,239,236,'+(0.18+0.78*q[2]).toFixed(2)+')';ctx.fillRect(C+q[0]*R-s/2,C+q[1]*R-s/2,s,s);}
      var a=proj(adana[0],adana[1]);
      if(a[2]>0){var ax=C+a[0]*R,ay=C+a[1]*R,ph=((now/1000)%2.4)/2.4;
        ctx.strokeStyle='rgba(16,185,129,'+(1-ph).toFixed(2)+')';ctx.lineWidth=1.5*dpr;ctx.beginPath();ctx.arc(ax,ay,(6+ph*26)*dpr,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle='#10B981';ctx.beginPath();ctx.arc(ax,ay,5*dpr,0,Math.PI*2);ctx.fill();
        var tag=document.getElementById('globe-tag');if(tag){tag.style.opacity=a[2]>.25?1:0;tag.style.left=(ax/dpr+18)+'px';tag.style.top=(ay/dpr-46)+'px';}
      } else {var tg=document.getElementById('globe-tag');if(tg)tg.style.opacity=0;}
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // İletişim formu → Supabase
  var form=document.getElementById('contact');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var st=document.getElementById('form-status'),btn=form.querySelector('button');
      var d={name:form.ad.value.trim(),email:form.eposta.value.trim(),message:form.mesaj.value.trim()};
      if(form.site&&form.site.value){return;}
      if(!d.name||!d.email||!d.message){st.textContent='Üç alanı da doldur.';return;}
      btn.disabled=true;st.textContent='Gönderiliyor...';
      fetch('https://rnczxbjasvjskncjbusj.supabase.co/rest/v1/contact_messages',{method:'POST',headers:{'apikey':'sb_publishable_biAFAPpohlafHeuMgqjM8A_06Cfnjoq','Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(d)})
        .then(function(r){if(!r.ok)throw new Error(r.status);form.reset();st.textContent='Mesajın geldi. En kısa sürede dönerim.';})
        .catch(function(){st.textContent='Gönderilemedi. Biraz sonra tekrar dene.';})
        .finally(function(){btn.disabled=false;});
    });
  }
})();
