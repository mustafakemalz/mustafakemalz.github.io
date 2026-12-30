// Şema modu: S tuşu (ya da alt bilgideki düğme) sayfayı bir devre şemasına çevirir.
// Bölümler bileşen kutusu olur, U1/R3/J1 gibi etiketler alır, sol kenardaki bir hatta tellerle bağlanır.
(function(){
  var root=document.documentElement,NS='http://www.w3.org/2000/svg',on=false,EN=root.lang==='en',layer,svg,tags,block,raf=0;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css=document.createElement('style');
  css.textContent=
  'html.schema body{background-color:#000000!important;background-image:linear-gradient(rgba(28,113,216,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(28,113,216,.07) 1px,transparent 1px)!important;background-size:24px 24px!important}'+
  'html.schema body *{color:#a3a3a3!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:rgba(163,163,163,.25)!important;text-shadow:none!important}'+
  'html.schema canvas,html.schema img,html.schema svg:not(.sch-svg){opacity:.12!important}'+
  'html.schema [data-ref]{outline:1px dashed rgba(28,113,216,.55);outline-offset:6px}'+
  'html.schema h1,html.schema h2,html.schema h3,html.schema .title{color:#ffffff!important}'+
  'html.schema .title span,html.schema h2 span{color:#1c71d8!important}'+
  '.sch-layer{position:absolute;left:0;top:0;pointer-events:none;z-index:90;opacity:0;transition:opacity .4s}'+
  'html.schema .sch-layer{opacity:1}'+
  '.sch-svg{position:absolute;inset:0;overflow:visible}'+
  '.sch-svg path{fill:none;stroke:#1c71d8;stroke-width:1.2;stroke-linejoin:round}'+
  '.sch-svg .bus{stroke-width:2}'+
  '.sch-svg circle{fill:#000000;stroke:#1c71d8;stroke-width:1.2}'+
  '.sch-svg .draw{stroke-dasharray:1600;stroke-dashoffset:1600;animation:sch 1.1s cubic-bezier(.2,.7,.2,1) forwards}'+
  '@keyframes sch{to{stroke-dashoffset:0}}'+
  '.sch-tag{position:absolute;font:600 11px/1 ui-monospace,Menlo,Consolas,monospace;color:#1c71d8;background:#000000;padding:2px 4px;letter-spacing:.04em;white-space:nowrap}'+
  '.sch-tag i{font-style:normal;color:#a3a3a3;font-weight:400;margin-left:6px}'+
  '.sch-block{position:fixed;right:16px;bottom:16px;z-index:91;font:11px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#a3a3a3;background:#000000;border:1px solid #1c71d8;display:none;grid-template-columns:auto auto;text-transform:uppercase;letter-spacing:.04em}'+
  'html.schema .sch-block{display:grid}'+
  '.sch-block span{padding:6px 10px;border-right:1px solid rgba(28,113,216,.4);border-bottom:1px solid rgba(28,113,216,.4)}'+
  '.sch-block b{font-weight:400;color:#ffffff}'+
  '.sch-btn{font:12px/1 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:.04em;color:#a3a3a3;background:#111111;border:1px solid #262626;border-radius:8px;padding:10px 12px;min-height:40px;cursor:pointer;transition:color .3s,border-color .3s}'+
  '.sch-btn:hover,.sch-btn:focus-visible,html.schema .sch-btn{color:#1c71d8!important;border-color:#1c71d8!important;outline:none}'+
  'html.schema .sch-btn{position:fixed;left:16px;bottom:calc(var(--dock,0px) + 16px);z-index:92}'+
  '@media(max-width:640px){.sch-block{left:16px;right:16px;bottom:calc(var(--dock,0px) + 68px)}}';
  document.head.appendChild(css);

  var btn=document.createElement('button');btn.type='button';btn.className='sch-btn';btn.textContent=(EN?'Schematic':'Şema')+(matchMedia('(pointer:coarse)').matches?'':' · S');btn.setAttribute('aria-pressed','false');
  btn.addEventListener('click',toggle);(document.querySelector('footer')||document.body).appendChild(btn);

  var path=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')||'/';
  block=document.createElement('div');block.className='sch-block';block.setAttribute('aria-hidden','true');
  block.innerHTML='<span>'+(EN?'Project':'Proje')+'</span><span><b>muskz.tech</b></span><span>'+(EN?'Sheet':'Sayfa')+'</span><span><b></b></span><span>'+(EN?'Drawn by':'Çizen')+'</span><span><b>M. K. Göçer</b></span><span>Rev</span><span><b>A · 2026</b></span>';
  block.querySelectorAll('b')[1].textContent=path;
  document.body.appendChild(block);

  // Bileşen türleri: bağlantılar J, bölümler U, başlıklar IC, düğme/link R, görsel C, form alanı K
  var KINDS=[
    ['nav, footer, header > nav','J',EN?'connector':'konnektör'],
    ['main > section, body > section, section.sec, .panel, figure, form, .card','U',EN?'block':'blok'],
    ['h1, h2, .title','IC',''],
    ['.btn, a.ln, button:not(.sch-btn)','R',''],
    ['canvas, img','C',''],
    ['input, textarea','K','']
  ];
  function pick(){
    var seen=new Set(),list=[];
    KINDS.forEach(function(k){
      var n=0;
      document.querySelectorAll(k[0]).forEach(function(el){
        if(seen.has(el)||el.closest('.sch-layer,.sch-block'))return;
        var r=el.getBoundingClientRect();if(r.width<24||r.height<14)return;
        var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;
        seen.add(el);n++;el.dataset.ref=k[1]+n;list.push({el:el,kind:k[1],ref:k[1]+n,note:k[2]});
      });
    });
    return list;
  }
  function build(){
    if(layer)layer.remove();
    var items=pick(),dw=document.documentElement.scrollWidth,dh=document.documentElement.scrollHeight;
    layer=document.createElement('div');layer.className='sch-layer';layer.style.width=dw+'px';layer.style.height=dh+'px';
    svg=document.createElementNS(NS,'svg');svg.setAttribute('class','sch-svg');svg.setAttribute('width',dw);svg.setAttribute('height',dh);layer.appendChild(svg);
    var busX=Math.max(10,Math.min(28,(dw-1400)/2+6)),pts=[],minY=1e9,maxY=0;
    items.forEach(function(it){
      var r=it.el.getBoundingClientRect(),x=r.left+scrollX,y=r.top+scrollY;
      if(r.height>innerHeight*3)y=y; // çok uzun bloklar (film) için de üst kenar kullanılır
      var t=document.createElement('span');t.className='sch-tag';t.textContent=it.ref;
      if(it.note){var i=document.createElement('i');i.textContent=it.note;t.appendChild(i);}
      t.style.left=Math.max(2,x-6)+'px';t.style.top=Math.max(2,y-22)+'px';layer.appendChild(t);
      if(it.kind==='U'||it.kind==='J'){
        var py=y+Math.min(28,r.height/2);pts.push([x-6,py]);minY=Math.min(minY,py);maxY=Math.max(maxY,py);
      }
    });
    var cls=calm?'':' draw';
    if(pts.length>1){
      var bus=document.createElementNS(NS,'path');bus.setAttribute('d','M'+busX+' '+minY+'V'+maxY);bus.setAttribute('class','bus'+cls);svg.appendChild(bus);
    }
    pts.forEach(function(p,i){
      var s=document.createElementNS(NS,'path'),k=Math.min(14,Math.max(0,p[0]-busX-4));
      s.setAttribute('d','M'+busX+' '+(p[1]+k)+'L'+(busX+k)+' '+p[1]+'H'+p[0]);s.setAttribute('class',cls.trim());
      if(!calm)s.style.animationDelay=(i*.05)+'s';svg.appendChild(s);
      var c=document.createElementNS(NS,'circle');c.setAttribute('cx',busX);c.setAttribute('cy',p[1]+k);c.setAttribute('r',3.5);svg.appendChild(c);
      var e=document.createElementNS(NS,'circle');e.setAttribute('cx',p[0]);e.setAttribute('cy',p[1]);e.setAttribute('r',2.5);svg.appendChild(e);
    });
    document.body.appendChild(layer);
  }
  function clear(){
    if(layer){layer.remove();layer=null;}
    document.querySelectorAll('[data-ref]').forEach(function(el){delete el.dataset.ref;});
  }
  function toggle(){
    on=!on;root.classList.toggle('schema',on);btn.setAttribute('aria-pressed',on);
    if(on){requestAnimationFrame(build);}else clear();
  }
  addEventListener('resize',function(){if(!on)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(build);});
  document.addEventListener('keydown',function(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(/input|textarea|select/i.test(e.target.tagName)||e.target.isContentEditable)return;
    if((e.key==='s'||e.key==='S')&&!/mus$/.test(window.__typed||'')){toggle();} // "musk" yazılırken araya girme
    else if(e.key==='Escape'&&on){toggle();}
  });
})();
