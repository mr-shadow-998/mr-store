/* MR Store touch + motion layer. No libraries, trackers, or paid APIs. */
(()=>{
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
 const selector='.section,.trust-strip,.pagehero,.category-card,.product,.panel';
 const seen=new WeakSet();
 let revealObserver=null;
 if(!reduce&&'IntersectionObserver' in window){
  revealObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('mr-visible');revealObserver.unobserve(entry.target);}});
  },{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 }
 function enhance(el){
  if(!el||seen.has(el))return;
  seen.add(el);
  if(!el.matches(selector))return;
  if(revealObserver){el.classList.add('mr-reveal');revealObserver.observe(el);}
  else el.classList.add('mr-visible');
  if(el.matches('.product')&&fine&&!reduce){
   el.addEventListener('pointermove',e=>{
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.style.transform='perspective(850px) translateY(-4px) rotateX('+(-y*2.5)+'deg) rotateY('+(x*2.5)+'deg)';
   });
   el.addEventListener('pointerleave',()=>{el.style.transform='';});
  }
  if(el.matches('.product,.category-card')){
   el.addEventListener('touchstart',()=>el.classList.add('mr-touching'),{passive:true});
   ['touchend','touchcancel'].forEach(type=>el.addEventListener(type,()=>el.classList.remove('mr-touching'),{passive:true}));
  }
 }
 function scan(root){
  if(!root||root.nodeType!==1)return;
  enhance(root);
  root.querySelectorAll(selector).forEach(enhance);
 }
 scan(document.documentElement);
 if('MutationObserver' in window){
  const mutations=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(scan)));
  mutations.observe(document.body,{childList:true,subtree:true});
 }
 const cart=document.getElementById('cart');
 if(cart){
  let startX=0,startY=0;
  cart.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;},{passive:true});
  cart.addEventListener('pointerup',e=>{
   const dx=e.clientX-startX,dy=e.clientY-startY;
   if(dx>85&&Math.abs(dx)>Math.abs(dy)*1.35)cart.classList.remove('show');
  },{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cart.classList.remove('show');});
 }
})();
