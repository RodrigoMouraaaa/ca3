(() => {
 function watchImages(container,base){
   for(const img of container.querySelectorAll('img[src]')){
     const source=img.getAttribute('src');
     const expected=new URL(source,base);
     if(expected.searchParams.has('retry'))continue;
     const retry=()=>{
       if(img.getAttribute('src')===source && !img.naturalWidth){
         img.removeEventListener('error',retry);
         expected.searchParams.set('retry','1');
         img.src=expected.href;
       }
     };
     img.addEventListener('error',retry,{once:true});
     if(img.complete && !img.naturalWidth)retry();
   }
 }
 if(!window.rmSpa)watchImages(document,document.baseURI);
 const root=new URL('../../',document.currentScript.src);
 const routes=['index.html','portfolio/index.html','contact/index.html','store/index.html'].map(s=>new URL(s,root).href);
 const clips=['Home-Portfolio','Portfolio-Contact','Contact-Store'];
 const direct=dest=>index===0 && (dest===2||dest===3) || index===1 && dest===3;
 const errorPage=document.currentScript.hasAttribute('data-error-return');
 const index=errorPage?4:routes.indexOf(document.querySelector('#rm-links [aria-current]')?.href);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let portrait=document.querySelector(errorPage?'main .cutout':'.portrait,.person,.reader');
 if(index<0||!portrait)return;
 const title=document.querySelector(errorPage?'main .code':'.caption,.headline,.visual h1,.hero .container');
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function bounds(){
   const r=portrait.getBoundingClientRect();
   const h=errorPage?r.height:Math.min(r.height,r.width*portrait.naturalHeight/portrait.naturalWidth);
   return [r.left+r.width/2,r.top+(r.height-h)/2,h];
 }
 const sign=document.querySelector(errorPage?'main .sign':'.signature,.sign');
 function logo(){
  const r=sign.getBoundingClientRect();
  return [r.left+r.width/2,r.top+r.height/2,sign.offsetWidth*(errorPage?sign.parentElement.getBoundingClientRect().width/sign.parentElement.offsetWidth:1)];
 }
 const asset=s=>new URL('assets/'+s,root).href;
 const origin=location.protocol==='file:'?'*':location.origin;
 if(!errorPage&&parent===window&&!portrait.complete&&!window.rmSpa){
   const unhide=()=>{sign.style.visibility=''};
   sign.style.visibility='hidden';
   portrait.decode().then(unhide,unhide);
 }
 if(parent!==window && window.name==='rm-arrival'){
   // The transition already reveals Home. The imported body keeps these
   // inline overrides so appear cannot restart after the iframe is removed.
   if(index===0){
     for(const el of [portrait,sign,title])if(el)el.style.animation='none';
   }
   portrait.style.opacity=0;sign.style.visibility="hidden";
   if(title)title.style.opacity=0;
   window.addEventListener('message',e=>{
    if(e.source!==parent||(origin!=='*'&&e.origin!==origin)||e.data!=='reveal')return;
    sign.style.visibility='';
    portrait.style.opacity=1;
    requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage('painted',origin)));
    if(title){title.style.transition='opacity 120ms ease 95ms';title.style.opacity=1}
   });
   Promise.all([document.fonts.ready,portrait.decode().catch(async()=>{
     await new Promise(resolve=>setTimeout(resolve,30));
     await portrait.decode();
   })]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    parent.postMessage({page:index,rect:bounds(),logo:logo()},origin);
   })));
   return;
 }
 const events=new AbortController();
 if(index===3){
   if(parent===window)addEventListener('pagehide',()=>{
    try{
     if(!reduced.matches&&!navigator.connection?.saveData&&scrollY<30)
      sessionStorage.setItem('ca3-turn',Date.now());
     else sessionStorage.removeItem('ca3-turn');
    }catch{}
   },{signal:events.signal});
 }
 let cancel;
 if(!window.rmSpa){
   window.rmSpa=true;
   window.rmPath=location.pathname+location.search;
   addEventListener('popstate',()=>{
    if(window.rmPath!==location.pathname+location.search)location.reload();
   });
 }
 const paintFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
 function loadedResource(node){
   return new Promise(resolve=>{
     node.addEventListener('load',resolve,{once:true});
     node.addEventListener('error',resolve,{once:true});
   });
 }
 async function commit(target){
   const doc=target.contentDocument;
   if(!doc||!doc.body||!doc.querySelector('#rm-links'))return false;
   // Resolve image requests in the destination directory from the first paint.
   history.pushState({rm:1},'',url);window.rmPath=location.pathname+location.search;
   const next=document.importNode(doc.body,true);
   watchImages(next,doc.baseURI);
   const head=document.importNode(doc.head,true);
   const scripts=[...head.querySelectorAll('script'),...next.querySelectorAll('script')];
   scripts.forEach(el=>el.remove());
   for(const el of next.querySelectorAll('.portrait,.person,.reader,.signature,.sign,.caption,.headline,.visual h1,.hero .container')){
    for(const prop of ['opacity','transition','visibility'])el.style.removeProperty(prop);
   }
   events.abort();
   // Keep the live destination above the page while its styles and images settle.
   const pending=[...head.querySelectorAll('link[rel="stylesheet"]')].map(loadedResource);
   document.head.replaceWith(head);
   document.body.replaceWith(next);
   document.getElementById('content')?.focus({preventScroll:true});
   window.scrollTo(0,0);
   for(const old of scripts){
     const el=document.createElement('script');
     if(old.hasAttribute('src')){pending.push(loadedResource(el));el.async=false;el.src=old.getAttribute('src')}
     else el.textContent='(()=>{'+old.textContent+'})();';
     document.head.append(el);
   }
   async function settle(){
     await Promise.all(pending);
     await paintFrame();
     const visible=[...next.querySelectorAll('img')].filter(img=>{
       const r=img.getBoundingClientRect();
       return r.top<innerHeight && r.bottom>0 && img.currentSrc;
     });
     await Promise.all([document.fonts.ready,...visible.map(img=>img.decode().catch(()=>{}))]);
     await paintFrame();
     await paintFrame();
   }
   let limit;
   try{
     await Promise.race([settle(),new Promise(resolve=>{limit=setTimeout(resolve,2000)})]);
   }finally{clearTimeout(limit)}
   return true;
 }
 let destination=index+1,url=routes[destination];
 function prepareClip(dest=index+1){
   const video=document.createElement('video');
   video.playsInline=true;
   video.defaultMuted=video.muted=true;
   video.preload='auto';
   video.src=asset('video/'+ (direct(dest)?(index===1?'p13':'h0'+dest):dest<index?'r'+index+dest:clips[index]) +'.mp4');
   return video;
 }
 let prepared=index<3&&!reduced.matches&&!navigator.connection?.saveData?prepareClip():null;
 function start(){
  const reverse=destination<index;
  const standalone=reverse||direct(destination);
  const target=document.createElement('iframe'),stage=document.createElement('div'),skip=document.createElement('button');
  stage.className='rm-stage';target.className='rm-target';
  stage.setAttribute('aria-hidden','true');target.setAttribute('aria-hidden','true');
  target.tabIndex=-1;target.name='rm-arrival';target.title='Page preview';
  skip.className='rm-skip-clip';skip.textContent='Skip animation';
  stage.innerHTML='<div class="rm-track"><img alt=""><canvas></canvas></div>';
  const track=stage.firstChild,back=track.firstChild,v=!standalone&&prepared&&!prepared.error?prepared:prepareClip(destination);
  prepared=null;
  v.playsInline=true;
  const render=window.rmPortrait(v,track.lastChild);
  v.muted=true;v.defaultPlaybackRate=v.playbackRate=errorPage?1.32:direct(destination)?(destination===3?1.32:1.21):reverse?1:[1.22,1.18,1.32][index];
  const from=bounds(),book=!reverse&&index===2;
  const stamp=sign.cloneNode();
  stamp.className='rm-stamp';
  stage.prepend(stamp);
  const oldLogo=logo(),main=document.querySelector('main');
  
  
  if(standalone)back.style.display="none";
  else if(book){track.classList.add('book');back.className='legs';back.src=portrait.src}
  else back.src=asset('video/crate.webp');
  let painted=false,frame,timer,endTimer,arrived=false;
  const initialWidth=innerWidth;
  function resized(){if(innerWidth!==initialWidth)finish()}
  function clean(){
   clearTimeout(timer);clearTimeout(endTimer);cancelAnimationFrame(frame);
   removeEventListener('message',receive);removeEventListener('keydown',key,true);
   removeEventListener('resize',resized);reduced.removeEventListener('change',finish);
   v.onerror=v.onended=null;v.pause();
   sign.style.opacity='';
   main.style.removeProperty('opacity');
   portrait.style.removeProperty('opacity');
   if(title){title.style.removeProperty('transition');title.style.removeProperty('opacity')}
   target.remove();stage.remove();skip.remove();cancel=null;
  }
  async function finish(){
    if(cancel!==clean||arrived)return;
    arrived=true;clearTimeout(timer);cancelAnimationFrame(frame);
    if(location.protocol!=='file:'&&painted){
      try{if(await commit(target)){clean();return}}catch{}
    }
    location.assign(url);
    endTimer=setTimeout(clean,1800);
  }
  function key(e){if(e.key==='Escape')finish();else if(e.key==='Tab'){e.preventDefault();skip.focus()}}
  let ready;
  const layout=new Promise(resolve=>ready=resolve);
  function receive(e){
    if((origin!=='*'&&e.origin!==origin)||e.source!==target.contentWindow)return;
    if(e.data==='painted'){painted=true;
      stamp.style.visibility='hidden';
      stage.style.transition='opacity 85ms linear';
      stage.style.opacity=0;
      endTimer=setTimeout(finish,226);
      return;
    }
    if(e.data?.page!==destination)return;
    const rect=e.data.rect;
    if(Array.isArray(rect)&&rect.length===3&&rect.every(Number.isFinite)&&rect[2]>0)ready([rect,e.data.logo]);
  }
  cancel=clean;timer=setTimeout(finish,6500);
  addEventListener('message',receive);addEventListener('keydown',key,true);addEventListener('resize',resized);
  reduced.addEventListener('change',finish);
  skip.onclick=finish;
  target.src=url;
  // A body replacement must not detach the iframe, even for one frame.
  target.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:2147483640;background:#101010;opacity:0';
  document.documentElement.append(target);
  document.body.append(stage,skip);
  // Start playback inside the tap event even if the destination is still loading.
  v.onerror=finish;
  let waiting=true;
  const loaded=v.play().then(()=>{
    if(waiting && !arrived){v.pause();v.currentTime=0}
  });
  loaded.catch(finish);
  const retire=new Promise(resolve=>{
    if(!book||!title)return resolve();
    title.style.transition='opacity 135ms ease-out';
    title.style.opacity='0';
    setTimeout(resolve,154);
  });
  Promise.all([layout,standalone?null:back.decode(),stamp.decode(),retire]).then(parts=>{waiting=false;return loaded.then(()=>parts)}).then(([[to,newLogo]])=>{
   if(cancel!==clean||arrived)return;
   const [x,y,h]=from;
   const start=index===0?[x,y-h*665/1185,h*1890/1185]:book?[x+h*.008,y-h*.007,h*.626]:[x,y,h*1890/1920];
   const end=index===0?[to[0],to[1],to[2]*1890/1920]:index===1?[to[0],to[1]+to[2]*.005,to[2]*1.01]:to;
   // Coordinates in the monochrome half of each return clip.
   const home=[649,150,840.83],portfolio=[414,84,759.5],contact=[394.4,103,751.3],store=[356,76,681.64];
   const anchors={40:[[356,87,638],home],2:[home,contact],3:[home,store],13:[portfolio,store],10:[portfolio,home],20:[contact,home],21:[contact,portfolio],
     30:[store,home],31:[store,[414,82,583.09]],32:[store,[394,103,751.3]]};
   function draw(){
    render();
    const t=v.ended?1:Math.min(1,v.currentTime/v.duration);
    const k=ease((t-.015)/.95);
    if(standalone){
     const [a,b]=anchors[index*10+destination];
     const scale=mix(from[2]/a[2],to[2]/b[2],k);
     const offset=i=>mix(from[i],to[i],k)-scale*mix(a[i],b[i],k);
     track.style.width=v.videoWidth/2+'px';
     track.style.height=v.videoHeight+'px';
     track.style.transform='translate3d('+offset(0)+'px,'+offset(1)+'px,0) scale('+scale+')';
    }else{
    const size=mix(start[2],end[2],k),w=size/(book?1.5:1.75);
    track.style.transform='translate3d('+(mix(start[0],end[0],k)-w/2)+'px,'+mix(start[1],end[1],k)+'px,0) scale('+w/1000+')';
    if(index===1)back.style.opacity=1-ease((t-.12)/.58);
    if(book)back.style.opacity=1-ease((t-.03)/.42);
    }
    const live=v.currentTime>=.082;
    sign.style.opacity=live?0:1;
    stamp.style.opacity=live?1:0;
    stamp.style.width=mix(oldLogo[2],newLogo[2],k)+'px';
    stamp.style.transform='translate3d('+mix(oldLogo[0],newLogo[0],k)+'px,'+mix(oldLogo[1],newLogo[1],k)+'px,0) translate(-50%,-50%) rotate(-4deg)';
    main.style.opacity=1-ease((t-.05)/.33);
    stage.style.opacity=1;
    track.style.opacity=ease(v.currentTime/.082);
    portrait.style.opacity=1-ease((v.currentTime-.058)/.085);
    if(title&&!book)title.style.opacity=1-ease(t/.18);
    target.style.opacity=ease((t-.38)/.43);
    if(!v.ended)frame=requestAnimationFrame(draw);
   }
   v.onended=()=>{
    cancelAnimationFrame(frame);draw();
    target.contentWindow.postMessage('reveal',origin);
    
    skip.style.visibility='hidden';
    
   };
   v.play().then(()=>{
    if(cancel!==clean||arrived)return;
    clearTimeout(timer);timer=setTimeout(finish,v.duration*1000+1200);
    draw();
   }).catch(finish);
  }).catch(finish);
 }
 addEventListener('pagehide',()=>cancel?.(),{signal:events.signal});
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');
  if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||link.target||link.hasAttribute('download'))return;
  const dest=routes.indexOf(link.href);
  if((errorPage&&dest!==0)||dest<0||dest===index||(dest>index+1&&!direct(dest))){cancel?.();return}
  // The home CTA can be below the fold. Animate from the current portrait position.
  const homeCTA=index===0 && link.matches('a.rm-link');
  if(reduced.matches||navigator.connection?.saveData||(!homeCTA && !errorPage && scrollY>60)||!document.createElement('video').canPlayType('video/mp4'))return;
  e.preventDefault();
  if(cancel)return;
  destination=dest;url=routes[dest];
  if(!errorPage)return start();
  // The intro replaces its poster with a canvas. Take measurements only
  // after the final pose is in the page, including on an early tap.
  const intro=document.querySelector('main').rmIntro;
  const deadline=performance.now()+2400;
  let raf;
  function stopWaiting(){cancelAnimationFrame(raf);cancel=null}
  cancel=stopWaiting;
  function depart(){
   if(cancel!==stopWaiting)return;
   portrait=document.querySelector('main .cutout');
   if(intro && !intro.ended && !intro.error && intro.hasAttribute('src') && performance.now()<deadline){
    intro.playbackRate=2;
    raf=requestAnimationFrame(depart);return;
   }
   cancel=null;
   if(!portrait || !portrait.getBoundingClientRect().height || reduced.matches)return location.assign(url);
   start();
  }
  depart();
 },{signal:events.signal});
})();

