// Homelab paneli: ThinkCentre'daki /status adresinden JSON okur ve paneli doldurur.
// LAB_URL boşsa panel "Bağlantı yok" durumunda kalır.
// Beklenen JSON:
// {"host":"thinkcentre","uptime":123456,"cpu":12.5,"ram":{"used":5.1,"total":16},
//  "temp":48,"services":[{"name":"hermes","up":true}]}
(function(){
  var LAB_URL='https://homelab.tailf2dea4.ts.net/status'; // Tailscale Funnel -> server.py
  var el=document.getElementById('labpanel');if(!el)return;
  function q(k){return el.querySelector('[data-lp="'+k+'"]');}
  var spark=q('spark'),hist=[];
  for(var i=0;i<30;i++)spark.appendChild(document.createElement('i'));

  function dur(s){
    var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
    return d?d+'g '+h+'s':h?h+'s '+m+'dk':m+'dk';
  }
  function show(j){
    el.dataset.state='on';
    q('host').textContent=j.host||'thinkcentre';
    q('state').textContent='Canlı';
    q('uptime').textContent=dur(j.uptime||0);
    q('cpu').textContent=Math.round(j.cpu)+'%';
    hist.push(j.cpu);if(hist.length>30)hist.shift();
    var bars=spark.children;
    for(var i=0;i<30;i++){var v=hist[i-(30-hist.length)];bars[i].style.height=(v==null?0:Math.max(4,v))+'%';}
    if(j.ram){q('ram').textContent=j.ram.used.toFixed(1)+' / '+j.ram.total+' GB';q('rambar').style.width=(100*j.ram.used/j.ram.total)+'%';}
    q('temp').textContent=j.temp!=null?Math.round(j.temp)+'°C':'—';
    var ul=q('services');ul.textContent='';
    (j.services||[]).forEach(function(s){
      var li=document.createElement('li');li.textContent=s.name;
      if(s.desc){var d=document.createElement('span');d.className='mute';d.textContent=' · '+s.desc;li.appendChild(d);}
      if(s.up)li.className='up';ul.appendChild(li);
    });
  }
  function off(){el.dataset.state='off';q('state').textContent='Bağlantı yok';}
  function tick(){
    if(!LAB_URL)return off();
    fetch(LAB_URL,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(show).catch(off);
  }
  tick();setInterval(tick,15000);
})();
