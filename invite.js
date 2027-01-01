{
const W=WEDDING,V=document.body,Y=e=>e.getBoundingClientRect().top+V.scrollTop,$=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)],put=(i,h)=>{$(i).innerHTML=h},
 rng=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
 esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),
 calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const named=!!(W.bride&&W.groom),couple=named?`${W.bride} and ${W.groom}`:'';
all('[data-t]').forEach(e=>{e.textContent=W[e.dataset.t]||'';e.hidden=!W[e.dataset.t]});
document.title=named?`${couple}'s wedding`:'Wedding invitation';
document.querySelector('.names').classList.toggle('named',named);$('who').textContent=named?`${W.bride} & ${W.groom}`:'शुभ विवाह';if(!named){$('who').lang='hi';document.querySelector('.names .hi').hidden=true}
$('sub').textContent=named?'are getting married'+(W.city?` in ${W.city}`:''):'You are invited to our wedding'+(W.city?` in ${W.city}`:'');
$('from').textContent=named?`With love,\n${W.bride} & ${W.groom}`:'With love from both our families';
all('.face').forEach(e=>e.innerHTML=(named?[W.bride,W.groom]:['शुभ','विवाह']).map(x=>`<b>${esc(x)}</b>`).join(''));
if(W.togetherPhoto)put('both',`<img data-src="${esc(W.togetherPhoto)}" alt="${esc(named?couple+' together':'The couple together')}">`);
put('shots','<svg class="string" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M-60 -38.4Q50 58.4 160 -38.4"/></svg>'.repeat(3)+(W.album||[]).map((p,i)=>`<button type="button" class="print" style="--i:${i}" aria-label="See photo ${i+1} larger"><img data-src="${esc(p)}" alt="${esc(named?couple:'The couple')}"></button>`).join(''));$('album').hidden=!W.album?.length;
$('venue').hidden=!(W.venue||W.address);$('map').hidden=!(W.mapSearch||W.address);

/* ---------- lazy loading: a picture waits in data-src until it is needed ---------- */
const fetchPic=i=>{const u=i.dataset.src;if(!u)return;delete i.dataset.src;i.decoding='async';let again=2;
  i.onerror=()=>{if(again-->0)setTimeout(()=>{i.src=u},1500)};i.src=u; // a dropped connection gets two more tries
  if(!i.complete&&!calm)i.onload=()=>i.animate([{opacity:0},{}],500)};
const load=el=>el.querySelectorAll('img[data-src]').forEach(fetchPic),
 soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
// the first scene comes as soon as the card itself has loaded; each later section comes when it is about one screen away
const first=()=>load($('hero'));document.readyState=='complete'?first():addEventListener('load',first);
let festNear=false;const scenePics=i=>{if(festNear)[i,i+1,i-1].forEach(k=>{const p=document.querySelectorAll('.scene')[k];p&&load(p)})};
const later=()=>{const o=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;o.unobserve(t);t.classList.add('near');
    if(t.id=='fest'){festNear=true;t.querySelectorAll('.road>img,.lamp>img').forEach(fetchPic);scenePics(Math.max(0,act))}else load(t)}),{root:V,rootMargin:'130% 0px'});
  all('main>section:not(#hero)').forEach(e=>o.observe(e))};

/* ---------- cover ---------- */
const D=$('cover'),root=document.documentElement,enter=()=>{root.classList.replace('shut','entered');D.classList.add('open');later();setTimeout(()=>D.remove(),calm?0:4750)};
// satin sliding through satin: a soft hiss that rises as the bow is pulled and fades as it falls
const swish=()=>{if(!ac)return;const t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),x=b.getChannelData(0),k=ac.createBiquadFilter(),v=ac.createGain();for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;n.buffer=b;k.type='bandpass';k.Q.value=.8;k.frequency.setValueAtTime(1400,t);k.frequency.linearRampToValueAtTime(4200,t+1.15);k.frequency.linearRampToValueAtTime(900,t+1.9);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.05,t+.7);v.gain.linearRampToValueAtTime(.09,t+1.2);v.gain.linearRampToValueAtTime(0,t+1.9);n.connect(k).connect(v).connect(ac.destination);n.start(t)};
$('open').onclick=()=>{$('open').onclick=null;$('main').inert=false;music(true);let wait=0;try{if(!calm&&untieRibbon(D)){wait=1150;swish()}}catch(e){console.warn(e)}
  first(); // the card opens once the scene behind it is ready, or after 5 seconds on a very slow connection
  Promise.all([new Promise(r=>setTimeout(r,wait)),soon(Promise.all([...$('hero').querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),5000)]).then(()=>{enter();setTimeout(()=>burst(36),calm?0:2300)})};
if(location.hash.length>1){D.remove();setTimeout(later)}else{root.classList.add('shut');$('main').inert=true;V.scrollTop=0}

/* ---------- album: a tapped print opens large; swipe, arrow keys or the buttons change it ---------- */
{const L=$('look'),im=L.querySelector('img'),P=W.album||[];let k=0,x0=null;
 const show=i=>{k=(i+P.length)%P.length;im.src=P[k];im.alt=`${named?couple:'The couple'}, photo ${k+1} of ${P.length}`;if(!calm)im.animate([{opacity:0,transform:'scale(.96)'},{}],350)};
 all('.print').forEach((b,i)=>b.onclick=()=>{show(i);L.showModal()});
 L.onclick=e=>{const g=e.target.dataset.go;if(g==='0'||e.target===L)L.close();else if(g)show(k+ +g)};
 // the page behind must not turn while a photo is open
 ['wheel','touchmove'].forEach(t=>L.addEventListener(t,e=>{e.preventDefault();e.stopPropagation()},{passive:false}));
 L.addEventListener('keydown',e=>{e.stopPropagation();const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)show(k+d);if(d||/^(Arrow|Page|Home|End)/.test(e.key))e.preventDefault()});
 L.addEventListener('touchstart',e=>{e.stopPropagation();x0=e.touches[0].clientX},{passive:true});
 L.addEventListener('touchend',e=>{e.stopPropagation();const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>45)show(k+(d<0?1:-1))})}

/* ---------- the names page, then the couple's photos ---------- */
[['bname',W.brideFull||W.bride||"Bride's name"],['hname',W.groomFull||W.groom||"Groom's name"]].forEach(([i,t])=>{$(i).textContent=t||'';$(i).hidden=!t});
put('pair',[[W.bride,W.bridePhoto||'photos/bride.webp','the bride',W.brideFamily],[W.groom,W.groomPhoto||'photos/groom.webp','the groom',W.groomFamily]].map(([n,p,who,fam])=>`<div class="who"><div class="frame"><div class="win"><div class="pane"><img data-src="${esc(p)}" alt="${esc(n?`${n}, ${who}`:who)}"><i class="leaf l"></i><i class="leaf r"></i></div></div><img class="vine" data-src="photos/garland.webp" alt=""></div><div class="bio">${n?`<h3>${esc(n)}</h3>`:''}${fam?`<p>${esc(fam)}</p>`:''}</div></div>`).join(''));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target,p=t.querySelector('.pane>img');io.unobserve(t);fetchPic(p);soon(p.decode().catch(()=>{}),6000).then(()=>{t.classList.add('seen')})}),{threshold:.35});all('.win').forEach(e=>io.observe(e));

/* ---------- date, scratch, countdown ---------- */
const fmt=(d,o)=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',...o}).format(new Date(d));
if(!W.date){$('dnum').textContent='Coming soon';$('dnum').className='soon';$('dtxt').textContent='The date will appear here'}else{$('dnum').textContent=fmt(W.date,{day:'numeric'});$('dtxt').textContent=`${fmt(W.date,{month:'long',year:'numeric'})}, ${fmt(W.date,{weekday:'long'})}`}
$('by').hidden=!W.replyBy;
const cv=$('foil'),cx=cv.getContext('2d');let won=false,rub=0,last=null;
const paint=()=>{if(won)return;const w=cv.clientWidth,h=cv.clientHeight,q=Math.min(devicePixelRatio||1,2);if(!w)return;cv.width=w*q;cv.height=h*q;cx.scale(q,q);
  cx.fillStyle='#e6ddf5';cx.fillRect(0,0,w,h);[['#c9b8ea',.1,.2,.5],['#f3d9e6',.85,.1,.45],['#cfe0d0',.9,.95,.42],['#cbbcec',.35,1,.45],['#fbf6ff',.5,.45,.4]].forEach(([c,x,y,r])=>{const g=cx.createRadialGradient(w*x,h*y,0,w*x,h*y,w*r);g.addColorStop(0,c);g.addColorStop(1,c+'00');cx.fillStyle=g;cx.fillRect(0,0,w,h)});
  cx.fillStyle='#3d3357';cx.font='400 25px Fraunces,Georgia,serif';cx.textAlign='center';cx.fillText('Scratch here',w/2,h/2+8);rub=0};
const reveal=()=>{if(won)return;won=true;cv.parentNode.classList.add('done');cv.style.opacity=0;cv.style.pointerEvents='none';$('show').style.visibility='hidden';burst(70)};
cv.onpointerdown=e=>{last=[e.offsetX,e.offsetY];try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointerup=cv.onpointercancel=()=>last=null;
cv.onpointermove=e=>{if(!last)return;const n=[e.offsetX,e.offsetY];cx.globalCompositeOperation='destination-out';cx.lineWidth=46;cx.lineCap='round';cx.strokeStyle='#000';cx.beginPath();cx.moveTo(...last);cx.lineTo(...n);cx.stroke();rub+=Math.hypot(n[0]-last[0],n[1]-last[1])*46;last=n;cx.globalCompositeOperation='source-over';if(rub>cv.clientWidth*cv.clientHeight*.75)reveal()};
$('show').onclick=reveal;
let cw=0;const ro=new ResizeObserver(()=>{if(cv.clientWidth!==cw){cw=cv.clientWidth;paint()}});ro.observe(cv);document.fonts?.ready.then(paint);
const U=[['days',864e5,'#f9cddb'],['hours',36e5,'#fbe6ae'],['minutes',6e4,'#c3e8d2'],['seconds',1e3,'#d9cbf5']];
put('tiles',U.map(u=>`<div style="--c:${u[2]}"><b id="t-${u[0]}">0</b><span>${u[0]}</span></div>`).join(''));
const tick=()=>{if(!W.date){U.forEach(u=>$('t-'+u[0]).textContent='--');return}let l=Math.max(0,new Date(W.date)-Date.now());for(const[u,ms]of U){const b=$('t-'+u),v=''+Math.floor(l/ms);if(b.textContent!==v){b.textContent=v;if(!calm)b.animate([{transform:'translateY(-55%)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'})}l%=ms}};tick();setInterval(tick,1000);

/* ---------- procession ---------- */
const E=W.events,N=E.length,F=$('fest'),road=F.querySelector('.road'),
 maps=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),
 way=e=>e.map||(e.place===W.venue&&W.mapSearch)||e.place;
F.style.height=N*100+'dvh';F.insertAdjacentHTML('beforeend',rng(N,i=>`<i class="stop" style="--n:${i}"></i>`));
put('cards',E.map(e=>`<article class="scroll" style="--ec:${esc(e.ink)}"><div class="sheet"><div><div class="pad"><h3>${esc(e.name)}</h3>${e.means?`<p class="means">${esc(e.means)}</p>`:''}${e.at?`<p class="when">${e.when?esc(e.when):fmt(e.at,{weekday:'long',day:'numeric',month:'long'})+', '+fmt(e.at,{hour:'numeric',minute:'2-digit',hour12:true})}</p>`:''}${e.info?`<p>${esc(e.info)}</p>`:''}${e.place?`<p>${esc(e.place)}</p>`:''}${e.wear?`<p>Wear: ${esc(e.wear)}</p>`:''}${way(e)?`<a href="${esc(maps(way(e)))}" target="_blank" rel="noopener" aria-label="Get directions to ${esc(e.name)}">Get directions</a>`:''}</div></div></div></article>`).join(''));
put('dots',E.map(e=>`<button aria-label="Go to ${esc(e.name)}"></button>`).join(''));
put('world',E.map(e=>`<div class="scene" style="--g:${esc(e.ground)}">${e.photo?`<div class="shot"><img data-src="${esc(e.photo)}" alt="" style="object-position:${esc(e.focus||'50% 50%')}"></div>`:''}</div>`).join(''));
const scenes=all('.scene img');
const cards=all('#cards .scroll'),dots=all('#dots button');let act=-1,wt;
dots.forEach((b,i)=>b.onclick=()=>go(Y(F)+i*V.clientHeight));
const wheels=all('main .wheel'),turn=y=>{if(!calm)wheels.forEach((w,i)=>w.style.rotate=(i%2?-1:1)*y*.09+'deg')};
const hero=$('hero'),arch=hero.querySelector('.arch'),lake=hero.querySelector('.shrine'),pray=hero.querySelector('.pray'),nm=hero.querySelector('.names'),world=$('world');let ly=-1;
const frame1=()=>{const y=V.scrollTop,vh=V.clientHeight,vw=document.documentElement.clientWidth;
  if(!calm&&y<hero.offsetHeight+vh){const p=Math.min(1,Math.max(0,y/(hero.offsetHeight-vh))),z=Math.min(1,p/.92);arch.style.transform=`scale(${Math.exp(z**1.6*1.9)})`;arch.style.visibility=z<1?'visible':'hidden';arch.style.opacity=Math.min(1,(1-z)/.12);lake.style.transform=`scale(${.6+.4*z*z})`;pray.style.opacity=Math.min(1,Math.max(0,(p-.8)/.14));nm.style.opacity=1-Math.min(1,p/.22);nm.style.visibility=p<.22?'':'hidden';nm.style.transform=`translateY(${p*160}px)`}
  const q=Math.min(N-1,Math.max(0,(y-Y(F))/(F.offsetHeight-vh)*(N-1)));world.style.transform=`translateX(${-q*vw}px)`;if(!calm)scenes.forEach((s,i)=>s.style.transform=`translateX(${(q-i)*vw*.05}px) scale(1.12)`);
  const a=Math.round(q);if(a!==act){act=a;scenePics(a);cards.forEach((c,i)=>{c.classList.toggle('on',i===a);c.inert=i!==a});dots.forEach((d,i)=>d.setAttribute('aria-current',i===a));road.style.backgroundColor=E[a].ground}
  turn(y);if(y!==ly){ly=y;road.classList.add('walk');clearTimeout(wt);wt=setTimeout(()=>road.classList.remove('walk'),420)}};
let queued=false;const ask=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;frame1()})}};V.addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);frame1();

/* ---------- one scroll, one page. Works the same for a finger, the mouse wheel, a trackpad and the keys ---------- */
let moving=0,target=0;
// every place the page can rest. A page taller than the screen (a phone on its side) gets extra stops, so nothing is skipped
const stops=()=>{const h=V.clientHeight,o=[];all('.stop,.page').forEach(e=>{const H=e.offsetHeight;if(!H)return;const t=Math.round(Y(e));o.push(t);if(H>h+6){for(let y=t+h*.8;y<t+H-h;y+=h*.8)o.push(Math.round(y));o.push(Math.round(t+H-h))}});return[...new Set(o)].sort((a,b)=>a-b)};
const halt=()=>{if(moving){cancelAnimationFrame(moving);moving=0;V.style.scrollSnapType=''}};
// walking through the gate to Lord Ganesh is a slow, calm move of its own
const GATE=4600,gate=(a,b)=>!calm&&Math.max(a,b)<=V.clientHeight+5;let began=0;
function go(y,ms,flick){halt();target=y;if(calm){V.style.scrollSnapType='';V.scrollTop=y;return}const a=V.scrollTop,t0=performance.now();ms??=Math.min(2600,1500+Math.abs(y-a)/V.clientHeight*100);V.style.scrollSnapType='none';began=t0;if(gate(a,y)){flick=0;ms=Math.max(700,GATE*Math.abs(y-a)/V.clientHeight)}
  const run=t=>{const k=Math.min(1,Math.max(0,(t-t0)/ms)),z=flick?1-(1-k)**2:(1-Math.cos(Math.PI*k))/2;V.scrollTop=a+(y-a)*z;if(k<1)moving=requestAnimationFrame(run);else{moving=0;V.style.scrollSnapType='';ended=t}};moving=requestAnimationFrame(run)}
const beside=(y,d)=>{const s=stops();return d>0?s.find(t=>t>y+5):s.findLast(t=>t<y-5)},page=d=>{const n=beside(moving?target:V.scrollTop,d);if(n!=null)go(n)};
$('down').onclick=()=>page(1);
// one push of the wheel or trackpad turns one page, however long the push glides on
let wt0=0,wd=0,sum=0,spent=false,ended=0;const shut=()=>root.classList.contains('shut');
V.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const x=e.target;if(x.tagName=='TEXTAREA'&&x===document.activeElement&&x.scrollHeight>x.clientHeight)return;
  e.preventDefault();if(shut())return;const d=e.deltaY*[1,40,800][e.deltaMode],t=performance.now(),A=Math.abs(d),steady=!moving&&A>=100&&A===Math.abs(wd)&&t-ended>250;
  if(t-wt0>160||d*wd<0||A>Math.abs(wd)*1.8+10||steady){spent=false;sum=0}wt0=t;wd=d;if(moving&&t-began<1200)spent=true;if(spent)return;sum+=d;if(Math.abs(sum)>=20){spent=true;page(sum)}},{passive:false});
// the page follows the finger, then finishes the turn when the finger lifts: a short flick or a long pull both turn one page
let pull=null;const zoomed=()=>{const v=visualViewport;return v&&(v.scale>1.02||v.height<innerHeight*.8)}; // zoomed in, or the keyboard is open: leave the finger to the browser
V.addEventListener('touchstart',e=>{if(e.touches.length>1){if(pull?.on)go(pull.from,300,1);pull=null;return}const x=e.target;pull=null;if(shut()||zoomed()||x.closest('#foil')||x==document.activeElement&&x.tagName=='TEXTAREA'&&x.scrollHeight>x.clientHeight)return;
  const t=e.touches[0],was=!!moving,from=was?target:V.scrollTop;halt();V.style.scrollSnapType='none';pull={x:t.clientX,y:t.clientY,at:V.scrollTop,from,lo:beside(from,-1)??from,hi:beside(from,1)??from,was,on:false,v:0,last:t.clientY,t:e.timeStamp}},{passive:true});
V.addEventListener('touchmove',e=>{const p=pull;if(!p)return;const t=e.touches[0],dy=p.y-t.clientY,dx=p.x-t.clientX;if(!p.on){if(Math.hypot(dx,dy)<4)return;if(Math.abs(dx)>Math.abs(dy)*1.2){lift();return}p.on=true}
  if(e.cancelable)e.preventDefault();const dt=Math.max(1,e.timeStamp-p.t);p.v=p.v*.4+(p.last-t.clientY)/dt*.6;p.last=t.clientY;p.t=e.timeStamp;V.scrollTop=Math.min(p.hi,Math.max(p.lo,p.at+dy*(gate(p.from,dy>0?p.hi:p.lo)?.3:1)))},{passive:false});
const lift=()=>{const p=pull;pull=null;if(!p)return;if(!p.on){if(p.was)go(p.from,400,1);else V.style.scrollSnapType='';return}
  const dy=p.y-p.last,d=Math.sign(dy),back=p.v*d<-.15,far=Math.abs(dy)>32||Math.abs(p.v)>.25&&Math.abs(dy)>12,to=far&&!back?(d>0?p.hi:p.lo):p.from;go(to,500+Math.min(1,Math.abs(to-V.scrollTop)/V.clientHeight)*1000,1)};
V.addEventListener('touchend',lift);V.addEventListener('touchcancel',lift);
addEventListener('keydown',e=>{const x=e.target,k=e.key;if(shut()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||x.matches?.('input,textarea')||k==' '&&x.matches?.('button,a'))return;
  const d={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,' ':e.shiftKey?-1:1}[k];if(d){e.preventDefault();page(d)}else if(k=='Home'||k=='End'){e.preventDefault();go(k=='Home'?0:stops().at(-1))}});
// turning the phone keeps the same page on screen
let here=null,rest;const mark=()=>{if(moving)return;const y=V.scrollTop;let b=null,m=1e9;all('.stop,.page').forEach(e=>{const v=Math.abs(Y(e)-y);if(e.offsetHeight&&v<m){m=v;b=e}});here=b};
V.addEventListener('scroll',()=>{clearTimeout(rest);rest=setTimeout(mark,160)},{passive:true});mark();
let vh0=V.clientHeight,vw0=V.clientWidth;addEventListener('resize',()=>{clearTimeout(rest);halt();if(V.clientHeight==vh0&&V.clientWidth==vw0)return;vh0=V.clientHeight;vw0=V.clientWidth;const f=document.activeElement;if(f?.matches('input,textarea'))f.scrollIntoView({block:'center'});else if(here&&!shut())V.scrollTop=Y(here);ask()});

/* ---------- venue ---------- */
if(W.venuePhoto)$('vpic').innerHTML=`<img data-src="${esc(W.venuePhoto)}" alt="${esc(W.venue||'The venue')}">`;else $('vpic').remove();
$('map').href=maps(W.mapSearch||W.address);

/* ---------- reply ---------- */
put('which',E.map((e,i)=>`<label><input type="checkbox" id="e${i}" value="${esc(e.name)}" checked><span><b>${e.photo?`<img data-src="${esc(e.photo)}" alt="" style="object-position:${esc(e.focus||'50% 50%')}">`:''}</b>${esc(e.name)}</span></label>`).join(''));
const cnt=$('count'),heads=n=>{cnt.value=Math.min(20,Math.max(1,Math.round(n)||1));$('less').disabled=cnt.value<2;$('more').disabled=cnt.value>19};
$('less').onclick=()=>heads(+cnt.value-1);$('more').onclick=()=>heads(+cnt.value+1);cnt.onchange=()=>heads(+cnt.value);heads(2);
all('[name=come]').forEach(x=>x.onchange=()=>{const no=$('no').checked;$('form').classList.toggle('no',no);document.querySelector('.guests').inert=no;say('')});
const say=m=>$('msg').textContent=m,reply=()=>{const n=$('gname').value.trim(),c=Math.min(20,Math.max(1,Math.round(+cnt.value)||1)),ev=all('#which input').flatMap((x,k)=>x.checked?[E[k]]:[]),w=$('wish').value.trim(),no=$('no').checked;
  // *stars* are bold in WhatsApp; each block is separated by a blank line
  return[`💜 *${named?`${W.bride} & ${W.groom}'s Wedding`:'Wedding'}*${W.date?`\n${fmt(W.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`:''}`,
   `*Name:* ${n}\n${no?"*Attending:* Sadly, we’ll miss it":`*Attending:* Yes, happily\n*Guests:* ${c}`}`,
   !no&&ev.length&&`*Joining you for:*\n${ev.map(e=>`• ${e.name}${e.at?` (${fmt(e.at,{weekday:'short'})} ${fmt(e.at,{day:'numeric',month:'short'})})`:''}`).join('\n')}`,
   w&&`*My wish for you:*\n${w}`].filter(Boolean).join('\n\n')},
 ok=()=>{if($('gname').value.trim())return true;step(0);say('Please add your name first.');$('gname').focus({preventScroll:true});return false};
const sync=()=>{$('send').href=`https://wa.me/${W.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(reply())}`};
$('form').oninput=()=>{say('');sync()};$('form').onsubmit=e=>e.preventDefault();sync();
$('send').onclick=e=>{sync();if(!ok())e.preventDefault();else say('Press send in WhatsApp to finish your reply.')};
// three short steps: who is coming, which celebrations, a wish. Someone who can't come skips the second
const parts=all('.part');let at=0;
function step(n,move){at=n;all('.heads h2').forEach((h,i)=>h.classList.toggle('now',i==n));say('');parts.forEach((p,i)=>{p.classList.toggle('now',i==n);p.classList.toggle('past',i<n);p.inert=i!=n});[...$('prog').children].forEach((d,i)=>d.classList.toggle('now',i==n));$('prog').setAttribute('aria-label',`Step ${n+1} of 3`);
  const show=(e,on)=>{$(e).classList.toggle('off',!on);$(e).inert=!on};show('next',n<2);show('send',n==2);show('back',n>0);show('copy',n==2);if(move)parts[n].focus({preventScroll:true})}
const skip=()=>$('no').checked?2:1;$('next').onclick=()=>{if(at||ok())step(at+(at?1:skip()),true)};$('back').onclick=()=>step(at-(at==2?skip():1),true);
$('gname').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('next').click()}};step(0);
$('copy').onclick=async()=>{if(!ok())return;try{await navigator.clipboard.writeText(reply());say('Copied. Paste it into any chat with us.')}catch{say('Copying is blocked here. Use the WhatsApp button instead.')}};

/* ---------- petals ---------- */
const clock=()=>{let last=0,owed=0;return t=>{owed+=last?Math.min(100,t-last)/16.667:1;last=t;const k=Math.floor(owed);owed-=k;return k}};
const bloom=new Image();bloom.src='photos/floret.webp';
const pc=$('petals'),px=pc.getContext('2d'),PC=['#cbbce9','#b7a4de','#efd6e4','#dcd1f0'];let P=[],pw,ph,amb=1; // amb: the slow falling flowers fade out over the event cards and the form
const size=()=>{pw=pc.width=innerWidth;ph=pc.height=innerHeight};size();addEventListener('resize',size);
const mk=(b,X=pw/2,Y=ph/2,w=160)=>({x:b?X+(Math.random()-.5)*w:Math.random()*pw,y:b?Y:-20-Math.random()*ph,vx:b?(Math.random()-.5)*11:0,vy:b?-Math.random()*10-2:0,s:4+Math.random()*5,a:Math.random()*6,r:(Math.random()-.5)*.05,f:Math.random()<(b?.3:.7),c:PC[Math.random()*4|0],b});
function burst(n,X,Y,w){if(!calm&&P.length<220)P.push(...Array.from({length:n},()=>mk(true,X,Y,w)))}
function shower(el){setTimeout(()=>{const b=el.getBoundingClientRect();burst(16,b.x+b.width/2,b.y+b.height*.55,b.width*.6)},1700)}
addEventListener('pointerdown',e=>{if(!e.target.closest('input,textarea,canvas,#cover'))burst(5,e.clientX,e.clientY,20)},{passive:true});
if(!calm){P=Array.from({length:10},()=>mk(false));const pace=clock(),loop=t=>{let k=pace(t);while(k--)P.forEach(p=>{p.vx*=.97;p.vy+=(1.1-p.vy)*.035;p.x+=p.vx+Math.sin(p.a)*.6;p.y+=p.vy;p.a+=p.r+.01});const busy=V.scrollTop>Y(F)-ph*.4&&V.scrollTop<Y($('end'))-ph*.4;amb+=((busy?0:1)-amb)*.06;px.clearRect(0,0,pw,ph);P=P.filter(p=>{if(p.y>ph+20){if(p.b)return false;p.y=-20;p.x=Math.random()*pw}px.save();px.globalAlpha=p.b?1:amb;px.translate(p.x,p.y);px.rotate(p.a);if(p.f){const z=p.s*3.6;if(bloom.complete)px.drawImage(bloom,-z/2,-z/2,z,z);px.restore();return true}px.fillStyle=p.c;px.beginPath();px.ellipse(0,0,p.s,p.s*(.35+.25*Math.abs(Math.sin(p.a*2))),0,0,7);px.fill();px.restore();return true});requestAnimationFrame(loop)};requestAnimationFrame(loop)}

/* ---------- words arrive one by one; only the part on screen moves ---------- */
if(!calm){root.classList.add('motion');
  all('.band h2,p.big').forEach(e=>{const w=e.textContent.trim();if(!w)return;e.innerHTML=w.split(/\s+/).map((x,i)=>`<span class="w" style="--i:${i}">${esc(x)}</span>`).join(' ');e.parentNode.classList.contains('road')||seeOnce(e)});
  seeOnce($('tiles'));seeOnce($('shots'));seeOnce($('form'),0,.08);seeOnce($('thanks'),()=>shower($('thanks')));seeOnce($('vows'),()=>shower($('vows')));
  const lv=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)),{root:V,rootMargin:'80px'});all('main>section').forEach(s=>lv.observe(s))}
function seeOnce(el,then,part=.3){const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){el.classList.add('in-view');then&&then();o.disconnect()}},{threshold:part});o.observe(el)}

/* ---------- a different kind of celebration for each event, and fireworks at the end ---------- */
const R=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],GLOW={},
 glow=c=>GLOW[c]??=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c);g.addColorStop(.35,c+'99');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return k})();
// a mote: x,y position; vx,vy speed; g gravity; s size; gr growth; l life in frames; k kind; c colour
const KIND={
 dot:(c,p,o)=>{c.globalAlpha=o;c.drawImage(glow(p.c),p.x-p.s,p.y-p.s,p.s*2,p.s*2)},
 ray:(c,p,o)=>{c.globalAlpha=Math.min(1,o*1.8);c.strokeStyle=p.c;c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(p.x-p.vx*7,p.y-p.vy*7);c.lineTo(p.x,p.y);c.stroke();c.drawImage(glow(p.c),p.x-p.s,p.y-p.s,p.s*2,p.s*2)},
 leaf:(c,p,o)=>{c.globalAlpha=Math.min(1,o*2);c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,.5+.5*Math.abs(Math.sin(p.a*1.7)));c.fillStyle=p.c;c.beginPath();c.moveTo(-p.s,0);c.quadraticCurveTo(0,-p.s*.7,p.s,0);c.quadraticCurveTo(0,p.s*.7,-p.s,0);c.fill();c.strokeStyle='#ffffff99';c.lineWidth=1;c.beginPath();c.moveTo(-p.s,0);c.lineTo(p.s,0);c.stroke()},
 bit:(c,p,o)=>{c.globalAlpha=Math.min(1,o*3);c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,Math.cos(p.a*3));c.fillStyle=p.c;c.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2)},
 star:(c,p,o)=>{const s=p.s*Math.sin(o*Math.PI);c.globalAlpha=1;c.translate(p.x,p.y);c.fillStyle=p.c;c.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.16:s,a=i*Math.PI/4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.drawImage(glow(p.c),-s*.8,-s*.8,s*1.6,s*1.6)},
 lantern:(c,p,o)=>{const s=p.s;c.globalAlpha=Math.min(1,o*4,(1-o)*8);c.translate(p.x,p.y);c.rotate(Math.sin(p.a)*.12);c.drawImage(glow('#fbd3a0'),-s*2.4,-s*2.4,s*4.8,s*4.8);const g=c.createLinearGradient(0,-s,0,s);g.addColorStop(0,'#ea9db6');g.addColorStop(.6,'#f9c9b8');g.addColorStop(1,'#fff6d8');c.fillStyle=g;c.beginPath();c.moveTo(-s*.55,s*.9);c.bezierCurveTo(-s*.9,0,-s*.95,-s,0,-s*1.05);c.bezierCurveTo(s*.95,-s,s*.9,0,s*.55,s*.9);c.fill()}};
const FEST=['#f28db2','#f7cd73','#86cfae','#a78be0','#83b9ea'];
const boom=(m,x,y,z=1)=>{const c=any(['#f0b75c','#e97fa8','#6cc09b','#977be0','#6aa9e2']);for(let i=0;i<64;i++){const a=i/64*6.283,v=(i%2?R(4.2,5):R(1.6,3.8))*z;m.push({k:'ray',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.035,d:.972,s:R(5,9),l:R(60,95),c})}};
const FX={
 powder:(m,w,h,n)=>{if(n%7==0)m.push({k:'dot',x:R(-.05,1.05)*w,y:R(.35,1)*h,vx:R(-.8,.8),vy:R(-1.1,-.3),s:R(20,46),gr:1.1,l:R(110,170),o:.6,c:any(['#fbdc7a','#f9cf62','#fdeba8'])});if(n%130==1){const x=any([0,w]);for(let i=0;i<26;i++)m.push({k:'dot',x,y:h*.7,vx:(x?-1:1)*R(1,8),vy:R(-6,-1),g:.03,d:.96,s:R(8,34),gr:.9,l:R(60,120),o:.6,c:any(['#fbdc7a','#f9cf62'])})}},
 leaves:(m,w,h,n)=>{if(n%16==0)m.push({k:'leaf',x:R(0,1)*w,y:-20,vx:R(-.4,.8),vy:R(.9,2),s:R(7,15),r:R(-.04,.04),l:700,c:any(['#8cc4a0','#6bab86','#b4dba8'])})},
 lights:(m,w,h,n)=>{if(n%6==0)m.push({k:'dot',x:R(0,1)*w,y:h+10,vx:R(-.4,.4),vy:R(-3,-1.2),s:R(8,20),l:R(150,280),c:any(FEST)})},
 confetti:(m,w,h,n)=>{if(n%4==0)m.push({k:'bit',x:R(0,1)*w,y:-10,vx:R(-1,1),vy:R(1.4,3),s:R(3,6),r:R(-.12,.12),l:500,c:any(FEST)});if(n%95==1)boom(m,R(.15,.85)*w,R(.14,.36)*h)},
 embers:(m,w,h,n)=>{if(n%2==0)m.push({k:'dot',x:R(.1,.9)*w,y:h*R(.7,1),vx:R(-.5,.5),vy:R(-3.2,-1),wob:1,s:R(4,11),l:R(90,200),c:any(['#f7a9bd','#fbcf8e','#f28db2'])})},
 sparkle:(m,w,h,n)=>{if(n%7==0)m.push({k:'star',x:R(0,1)*w,y:R(0,.75)*h,vx:0,vy:-.1,s:R(8,22),l:R(50,100),c:any(['#ffffff','#fbe3a6','#c3d5fa'])})},
 night:(m,w,h,n)=>{if(n%75==1)boom(m,R(.1,.9)*w,R(.08,.42)*h,Math.min(1.3,.8+w/2600));if(n%5==0)m.push({k:'dot',x:R(0,1)*w,y:h,vx:R(-.4,.4),vy:R(-2.4,-.8),wob:1,s:R(2,5),l:R(140,300),c:any(['#f7a9bd','#f7c777'])});if(n%90==5)m.push({k:'lantern',x:R(.04,.96)*w,y:h*.8,vx:R(-.15,.25),vy:R(-1,-.5),s:R(9,20),r:.012,l:900})}};
function show(cv,which){if(calm)return;const c=cv.getContext('2d');let m=[],n=0,w,h,run=false,was;
  const fit=()=>{w=cv.width=cv.clientWidth;h=cv.height=cv.clientHeight};addEventListener('resize',fit);
  const pace=clock(),go=t=>{if(!run)return;if(!w)fit();const f=which();if(f!==was){was=f;n=0;m.forEach(p=>p.l=Math.min(p.l,(p.t||0)+25))}
    for(let k=pace(t);k--;){if(m.length<420)FX[f]?.(m,w,h,n);n++;m.forEach(p=>{p.t=(p.t||0)+1;p.d&&(p.vx*=p.d,p.vy*=p.d);p.vy+=p.g||0;p.x+=p.vx+(p.wob?Math.sin(p.t*.07+p.s)*.7:0);p.y+=p.vy;p.s+=p.gr||0;p.a=(p.a||0)+(p.r||0)})}
    c.clearRect(0,0,w,h);m=m.filter(p=>{if(p.t>=p.l||p.y>h+90||p.y<-90)return false;c.save();c.globalCompositeOperation='source-over';KIND[p.k](c,p,(1-p.t/p.l)*(p.o||1));c.restore();return true});
    requestAnimationFrame(go)};
  new IntersectionObserver(([e])=>{const on=e.isIntersecting;if(on&&!run){run=true;fit();requestAnimationFrame(go)}else if(!on)run=false}).observe(cv)}
show($('fx'),()=>E[Math.max(0,act)].fx);show($('sky'),()=>'night');

/* ---------- music: light and slow, a bamboo flute over soft santoor plucks and a warm drone. An original piece, played live, no audio file ---------- */
let ac,bus,tm,off,beat=0,due=0,tag;const BEAT=.66,sa=293.66,hz=n=>sa*2**(n/12),STR={},
 CHORD=[[-12,-5,0,4],[-15,-8,-3,0],[-19,-12,-7,-3],[-17,-10,-5,0]],RUN=[[0,4,7,12],[-3,4,9,12],[-5,2,7,9],[-5,2,7,14]],
 // [beat, note above Sa, length]: two verses for the flute, then a verse where it rests
 SONG=[[[0,7,2],[2,9,1],[3,12,4],[8,9,1.5],[9.5,7,.5],[10,4,5],[16,2,1],[17,4,1],[18,7,2],[20,9,3.5],[24,7,1.5],[25.5,4,.5],[26,2,5]],
  [[0,12,3],[3,14,1],[4,16,3.5],[8,14,1],[9,12,1],[10,9,5],[16,12,2],[18,9,1],[19,7,1],[20,9,3.5],[24,7,1],[25,4,1],[26,2,1.5],[27.5,0,4]],[]];
function room(){ // the space the music sits in
  bus=ac.createGain();bus.gain.value=0;const wet=ac.createGain(),k=ac.createConvolver(),n=ac.sampleRate*2.6|0,ir=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*(.5-.38*i/n);d[i]=l*(1-i/n)**3.2}}
  k.buffer=ir;wet.gain.value=.55;bus.connect(ac.destination);bus.connect(k).connect(wet).connect(ac.destination)}
function string(n){ // one plucked string, worked out once for each note
  if(STR[n])return STR[n];const f=hz(n),N=Math.max(2,Math.round(ac.sampleRate/f-.5)),L=ac.sampleRate*2.4|0,b=ac.createBuffer(1,L,ac.sampleRate),d=b.getChannelData(0);let l=0,m=0,avg=0;
  for(let i=0;i<N;i++){l+=((Math.random()*2-1)-l)*.28;d[i]=l*Math.sin(Math.PI*i/N);avg+=d[i]/N}for(let i=0;i<N;i++){d[i]-=avg;m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<N;i++)d[i]/=m;
  for(let i=N;i<L;i++)d[i]=(d[i-N]+d[i>N?i-N-1:0])*.4985;for(let i=0;i<L;i++)d[i]*=Math.min(1,i/160)*Math.min(1,(L-i)/4000);
  return STR[n]={b,rate:f*(N+.5)/ac.sampleRate}}
function pluck(n,t,g){const s=string(n);[1,1.0016].forEach((r,i)=>{const o=ac.createBufferSource(),a=ac.createGain();o.buffer=s.b;o.playbackRate.value=s.rate*r;a.gain.value=g*(i?.45:1);o.connect(a).connect(bus);o.start(t+i*.012)})}
function pad(c,t,len){c.forEach((n,i)=>{const o=ac.createOscillator(),a=ac.createGain(),k=ac.createBiquadFilter();o.type='triangle';o.frequency.value=hz(n)*(1+(i-1.5)*.0008);k.type='lowpass';k.frequency.value=700;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.03,t+1.8);a.gain.setValueAtTime(.03,t+len-.6);a.gain.linearRampToValueAtTime(0,t+len+1.6);o.connect(k).connect(a).connect(bus);o.start(t);o.stop(t+len+1.7)})}
let reed,air;function flute(n,from,t,len){reed??=ac.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.26,.09,.03,.012]));
  if(!air){air=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=air.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const f=hz(n),o=ac.createOscillator(),a=ac.createGain(),v=ac.createOscillator(),vd=ac.createGain(),b=ac.createBufferSource(),k=ac.createBiquadFilter(),bg=ac.createGain(),e=t+len;
  o.setPeriodicWave(reed);o.frequency.setValueAtTime(from==null?f*.985:hz(from),t);o.frequency.setTargetAtTime(f,t,from==null?.03:.045); // each note slides in from the one before
  v.frequency.value=4.9;vd.gain.setValueAtTime(0,t);vd.gain.setValueAtTime(0,t+Math.min(.5,len*.4));vd.gain.linearRampToValueAtTime(f*.0065,t+Math.min(1.4,len*.9));v.connect(vd).connect(o.frequency);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.085,t+.13);a.gain.setTargetAtTime(.066,t+.2,.5);a.gain.setTargetAtTime(0,e-.06,.09);
  b.buffer=air;b.loop=true;k.type='bandpass';k.frequency.value=f*2;k.Q.value=1.6;bg.gain.setValueAtTime(0,t);bg.gain.linearRampToValueAtTime(.011,t+.07);bg.gain.setTargetAtTime(.004,t+.1,.15);bg.gain.setTargetAtTime(0,e-.1,.06);
  o.connect(a).connect(bus);b.connect(k).connect(bg).connect(bus);[o,v,b].forEach(x=>{x.start(t);x.stop(e+.7)})}
function bar(i,t){const q=i%32,c=q>>3,j=q%8,verse=SONG[(i>>5)%3],r=RUN[c],late=()=>Math.random()*.018;
  if(!j)pad(CHORD[c],t,BEAT*8);
  const p=[0,1,2,3,2,1,2,-1][j];if(p>=0)pluck(r[p],t+late(),j?.06+Math.random()*.02:.1);
  if(!verse.length&&j%2)pluck(r[3-(j>>1)]+12,t+BEAT/2+late(),.035);
  if(i>=8)verse.forEach(([b,n,l],x)=>{if(b>=q&&b<q+1){const w=verse[x-1];flute(n,w&&w[0]+w[2]>=b?w[1]:null,t+(b-q)*BEAT,l*BEAT)}})}
const play=()=>{while(due<ac.currentTime+.6){bar(beat++,due);due+=BEAT}};
function music(on){$('snd').setAttribute('aria-pressed',on);try{
  if(W.music){tag??=Object.assign(new Audio(W.music),{loop:true});on?tag.play().catch(()=>$('snd').setAttribute('aria-pressed',false)):tag.pause();return}
  if(on&&!ac){ac=new(window.AudioContext||webkitAudioContext)();room()}
  clearInterval(tm);clearTimeout(off);if(!ac)return;const g=bus.gain,now=ac.currentTime;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);
  if(on){ac.resume();g.linearRampToValueAtTime(1.5,now+2.5);due=Math.max(due,now+.15);play();tm=setInterval(play,200)}else{g.linearRampToValueAtTime(0,now+.5);off=setTimeout(()=>ac.suspend(),600)}}catch{$('snd').setAttribute('aria-pressed',false)}}
$('snd').onclick=()=>music($('snd').getAttribute('aria-pressed')!='true');
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('snd').getAttribute('aria-pressed')=='true')music(false)});
}
