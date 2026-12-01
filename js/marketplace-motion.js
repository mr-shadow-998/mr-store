/* MR Store touch + motion layer. No libraries, trackers, or paid APIs. */
(()=>{
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reveal=document.querySelectorAll('.section,.trust-strip,.pagehero,.category-card,.product,.panel');
 if(!reduce&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('mr-visible');observer.unobserve(entry.target);}});
  },{threshold:.08,rootMargin:'0px 0px -35px 0px'});
  reveal.forEach(el=>{el.classList.add('mr-reveal');observer.observe(el);});
 }else reveal.forEach(el=>el.classList.add('mr-visible'));
 const fine=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
 if(fine&&!reduce){
  document.querySelectorAll('.product').forEach(card=>{
   card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform='perspective(850px) translateY(-4px) rotateX('+(-y*2.5)+'deg) rotateY('+(x*2.5)+'deg)';
   });
   card.addEventListener('pointerleave',()=>{card.style.transform='';});
  });
 }
 document.querySelectorAll('.product,.category-card,.btn,header button').forEach(el=>{
  el.addEventListener('touchstart',()=>el.classList.add('mr-touching'),{passive:true});
  ['touchend','touchcancel'].forEach(type=>el.addEventListener(type,()=>el.classList.remove('mr-touching'),{passive:true}));
 });
 const cart=document.getElementById('cart');
 if(cart){
  let startX=0,startY=0;
  cart.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;},{passive:true});
  cart.addEventListener('pointerup',e=>{
   const dx=e.clientX-startX,dy=e.clientY-startY;
   if(dx>85&&Math.abs(dx)>Math.abs(dy)*1.35){cart.classList.remove('show');}
  },{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cart.classList.remove('show');});
 }
})();
