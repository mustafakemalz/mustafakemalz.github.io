// GitHub katkı takvimi: kare yerine noktalar. Nokta o gün yazılan katkı kadar büyür ve mavileşir.
// Günler önce soldan sağa kolon kolon belirir; üstüne gelince günün tarihini ve sayısını söyler.
(function(){
  var box=document.getElementById('gh'),sec=document.getElementById('kod');if(!box||!sec)return;
  var cv=box.querySelector('canvas'),tip=box.querySelector('.gh-tip'),sr=document.querySelector('#kod [data-gh="sr"]');if(!cv||!cv.getContext)return;
  var EN=document.documentElement.lang==='en',calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var g=cv.getContext('2d'),D=Math.min(2,devicePixelRatio||1);
  var MTR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  var MEN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var WT=EN?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
  var SZ=[.085,.17,.235,.30,.385],COL=['#1d1d20','#173a66','#1c5bb4','#1c71d8','#9cc6ff'];
  var days=[],cols=0,off=0,pitch=0,W=0,H=0,padL=0,padT=20,fs=11,big=true,hover=-1,started=false,run=false,t0=0,prog=calm?1:0;

  var fmt=function(n){return n.toLocaleString(EN?'en-US':'tr-TR');};
  var colOf=function(i){return Math.floor((i+off)/7);};
  var rowOf=function(i){return (i+off)%7;};
  var q=function(k){return sec.querySelector('[data-gh="'+k+'"]');};

  function layout(){
    if(!days.length)return;
    W=box.clientWidth;if(!W)return;
    big=W>=820;padL=big?34:4;padT=big?20:14;
    pitch=(W-padL-2)/cols;
    fs=big?11:Math.max(8,Math.min(10,Math.floor(pitch*1.4)));
    H=Math.ceil(padT+7*pitch+1);
    cv.style.height=H+'px';cv.width=Math.round(W*D);cv.height=Math.round(H*D);
    draw();
  }
  function draw(){
    if(!W||!days.length)return;
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    g.font='500 '+fs+'px "JetBrains Mono Variable",ui-monospace,monospace';g.textBaseline='alphabetic';g.textAlign='left';
    var lastX=-1e4;
    for(var i=0;i<days.length;i++){
      var d=days[i];
      if(d.t.getDate()===1||i===0){
        var x=padL+colOf(i)*pitch;
        var lb=(EN?MEN:MTR)[d.t.getMonth()];if(x>lastX+fs*3.3&&x+g.measureText(lb).width<W-2){g.fillStyle='#8a8a8a';g.fillText(lb,x,padT-7);lastX=x+fs*3.3;}
      }
    }
    if(big){
      g.fillStyle='#757575';g.textAlign='right';
      [0,2,4].forEach(function(r){g.fillText(WT[r],padL-8,padT+r*pitch+pitch*.5+4);});
      g.textAlign='left';
    }
    var p=calm?1:1-Math.pow(1-prog,3);
    for(var k=0;k<days.length;k++){
      var dd=days[k],px=padL+colOf(k)*pitch+pitch/2,py=padT+rowOf(k)*pitch+pitch/2;
      if(k===hover){g.globalAlpha=1;g.fillStyle='#ffffff';g.beginPath();g.arc(px,py,pitch*.42,0,7);g.fill();continue;}
      var a=1;
      if(p<1)a=Math.max(0,Math.min(1,(p*(cols+6)-colOf(k))/6));
      if(a<=0)continue;
      g.globalAlpha=a;g.fillStyle=COL[dd.l];g.beginPath();g.arc(px,py,Math.max(.6,pitch*SZ[dd.l]),0,7);g.fill();
    }
    g.globalAlpha=1;
  }
  function tick(ms){
    if(!run)return;
    if(!t0)t0=ms;prog=Math.min(1,(ms-t0)/1300);draw();
    if(prog<1)requestAnimationFrame(tick);else run=false;
  }
  function begin(){if(started)return;started=true;if(calm){prog=1;draw();return;}run=true;t0=0;requestAnimationFrame(tick);}

  function at(e){
    if(!days.length||!W)return -1;
    var r=cv.getBoundingClientRect(),x=e.clientX-r.left-padL,y=e.clientY-r.top-padT;
    var c=Math.floor(x/pitch),row=Math.floor(y/pitch);if(c<0||c>=cols||row<0||row>6)return -1;
    var i=c*7+row-off;if(i<0||i>=days.length)return -1;
    var dx=x-(c*pitch+pitch/2),dy=y-(row*pitch+pitch/2);if(dx*dx+dy*dy>pitch*pitch*.6)return -1;
    return i;
  }
  function show(i){
    if(i<0){tip.hidden=true;return;}
    var d=days[i],m=(EN?MEN:MTR)[d.t.getMonth()];
    tip.textContent=EN?(m+' '+d.t.getDate()+', '+d.t.getFullYear()+' · '+(d.n?fmt(d.n)+(d.n===1?' contribution':' contributions'):'no contributions')):(d.t.getDate()+' '+m+' '+d.t.getFullYear()+' · '+(d.n?fmt(d.n)+' katkı':'katkı yok'));
    tip.hidden=false;
    var px=padL+colOf(i)*pitch+pitch/2,py=padT+rowOf(i)*pitch+pitch/2;
    var tx=Math.max(4,Math.min(W-tip.offsetWidth-4,px-tip.offsetWidth/2));
    var ty=py-tip.offsetHeight-pitch*.5-4;if(ty<0)ty=py+pitch*.5+4;
    tip.style.transform='translate('+Math.round(tx)+'px,'+Math.round(ty)+'px)';
  }
  cv.addEventListener('pointermove',function(e){var i=at(e);if(i===hover)return;hover=i;draw();show(i);});
  cv.addEventListener('pointerdown',function(e){var i=at(e);hover=i;draw();show(i);});
  cv.addEventListener('pointerleave',function(){if(hover<0)return;hover=-1;tip.hidden=true;draw();});
  addEventListener('scroll',function(){if(hover>=0){hover=-1;tip.hidden=true;draw();}},{passive:true});

  new ResizeObserver(layout).observe(box);

  fetch('/api/github').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    var arr=(j.days||[]).map(function(x){var p=x[0].split('-');return {t:new Date(+p[0],+p[1]-1,+p[2]),l:Math.max(0,Math.min(4,x[1]|0)),n:x[2]|0};});
    if(arr.length<300)throw 0;
    var first=arr[0].t.getDay();off=(first+6)%7;days=arr;cols=Math.ceil((off+days.length)/7);
    // Özet: toplam, en uzun seri, şu anki seri, en yoğun ay
    var total=0,best=0,cur=0,byM={};
    days.forEach(function(d){total+=d.n;cur=d.n>0?cur+1:0;if(cur>best)best=cur;var k=d.t.getFullYear()+'-'+(d.t.getMonth()+1);byM[k]=(byM[k]||0)+d.n;});
    var streak=0,i=days.length-1,today=new Date();today.setHours(0,0,0,0);
    if(days[i]&&days[i].n===0&&today-days[i].t>864e5)i--;
    for(;i>=0&&days[i].n>0;i--)streak++;
    var mk=Object.keys(byM).sort(function(a,b){return byM[b]-byM[a];})[0].split('-');
    var monthLabel=(EN?MEN:MTR)[+mk[1]-1]+' '+mk[0];
    q('sum').textContent=fmt(total);q('streak').textContent=fmt(streak);q('best').textContent=fmt(best);q('month').textContent=monthLabel;
    if(sr)sr.textContent=EN?('GitHub contributions in the last year: '+fmt(total)+' over '+days.filter(function(d){return d.n>0;}).length+' days, longest streak '+best+' days.'):('Son bir yılda GitHub katkıları: '+days.filter(function(d){return d.n>0;}).length+' günde '+fmt(total)+' katkı, en uzun seri '+best+' gün.');
    sec.hidden=false;layout();
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){if(es[0].isIntersecting)begin();},{threshold:.15}).observe(box);}
    else{prog=1;started=true;draw();}
  }).catch(function(){sec.hidden=true;});
})();
