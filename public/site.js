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
