/* MR Store interaction feedback: every meaningful click gets a visible acknowledgement. */
(()=>{
 if(document.getElementById('mr-progress'))return;
 const bar=document.createElement('div');bar.id='mr-progress';const toast=document.createElement('div');toast.id='mr-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(bar,toast);
 let toastTimer,progressTimer;
 const say=t=>{toast.textContent=t;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1700);};
 window.MRNotify=say;
 const start=()=>{bar.style.opacity='1';bar.style.width='68%';clearTimeout(progressTimer);progressTimer=setTimeout(()=>{bar.style.width='100%';setTimeout(()=>{bar.style.opacity='0';bar.style.width='0'},260)},850)};
 document.addEventListener('click',e=>{
   const el=e.target.closest('button,a,[data-add],[data-rate],[data-remove],[data-approve],[data-reject]');
   if(!el||el.closest('#mr-help-box')||el.id==='mr-help-launch')return;
   const label=(el.innerText||el.getAttribute('aria-label')||el.title||'Action').trim().replace(/\s+/g,' ').slice(0,48);
   if(el.tagName==='A'){say('Opening: '+(label||'page'));start();return}
   say('Click received: '+(label||'Processing'));start();
   if(el.type==='submit'||el.matches('[data-approve],[data-reject]')){el.classList.add('mr-working');setTimeout(()=>el.classList.remove('mr-working'),1300)}
 },true);
 document.addEventListener('submit',e=>{const b=e.target.querySelector('button[type="submit"],button:not([type])');say('Form submitted — processing...');start();if(b){b.classList.add('mr-working');setTimeout(()=>b.classList.remove('mr-working'),1600)}},true);
 window.addEventListener('pageshow',()=>{bar.style.width='0';bar.style.opacity='0'});
})();
