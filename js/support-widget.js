/* MR Store support widget: secure Gemini Edge Function + free local FAQ fallback. */
(()=>{
 const cfg=window.MR_CONFIG||{},phone=String(cfg.whatsapp||'923156282150').replace(/\D/g,''),email=cfg.supportEmail||'lurob1000@gmail.com';
 const endpoint=String(cfg.supabaseUrl||'').replace(/\/$/,'')+'/functions/v1/mr-store-agent';
 const css=`#mr-help-launch{position:fixed;right:20px;bottom:20px;z-index:9998;background:linear-gradient(110deg,#c69a55,#efd39e);color:#10140f;border:1px solid #e5c58c;border-radius:3px;padding:14px 19px;font:800 10px Manrope,Arial;letter-spacing:1.2px;text-transform:uppercase;box-shadow:0 9px 28px #0007;cursor:pointer}#mr-help-box{position:fixed;right:20px;bottom:82px;width:min(370px,calc(100vw - 32px));height:480px;max-height:72vh;background:#101611;border:1px solid rgba(213,173,104,.55);border-radius:5px;z-index:9999;box-shadow:0 18px 55px #000b;display:none;overflow:hidden;font:13px Manrope,Arial;color:#f5f1e8}#mr-help-box.open{display:flex;flex-direction:column}#mr-help-head{background:#090d0a;color:#fff;padding:15px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(213,173,104,.3)}#mr-help-head small{display:block;color:#d5ad68;margin-top:4px;font-size:10px;letter-spacing:.6px}#mr-help-close{background:transparent;color:#d5ad68;border:0;font-size:22px;cursor:pointer}#mr-help-log{padding:13px;overflow:auto;flex:1;background:radial-gradient(ellipse at top right,#20291f,#101611 65%)}#mr-help-log p{white-space:pre-wrap;line-height:1.55;padding:10px 12px;border-radius:4px;margin:8px 0;max-width:91%;background:#242b24;border:1px solid #353c32}#mr-help-log p.user{background:#3b3020;border-color:#735d38;margin-left:auto}#mr-help-form{display:flex;gap:7px;padding:11px;border-top:1px solid rgba(213,173,104,.25);background:#0b100c}#mr-help-input{min-width:0;flex:1;padding:12px;border:1px solid #4a4a3e;border-radius:3px;background:#151c16;color:#fff;outline:none}#mr-help-input:focus{border-color:#d5ad68}#mr-help-form button{background:#d5ad68;color:#111;border:0;border-radius:3px;padding:0 15px;font-weight:800;font-size:10px;letter-spacing:1px}#mr-help-links{padding:0 13px 11px;background:#0b100c;font-size:11px;color:#aaa}#mr-help-links a{color:#d5ad68}#mr-help-status{font-size:10px;color:#d5ad68;padding:0 13px 8px;background:#0b100c}#mr-help-typing{color:#d5ad68;font-size:11px;font-style:italic;padding:4px 8px}`;
 const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
 const launch=document.createElement('button');launch.id='mr-help-launch';launch.type='button';launch.textContent='MR Store · Help';
 const box=document.createElement('section');box.id='mr-help-box';box.setAttribute('aria-label','MR Store customer support');
 box.innerHTML=`<div id="mr-help-head"><div><strong>MR STORE CONCIERGE</strong><small>Quick help · Human support available</small></div><button id="mr-help-close" aria-label="Close">×</button></div><div id="mr-help-log" aria-live="polite"></div><div id="mr-help-status">Free help mode · AI activates when its secure key is added</div><div id="mr-help-links"><a href="https://wa.me/${phone}" target="_blank" rel="noopener">WhatsApp support</a> · <a href="mailto:${email}">Email</a></div><form id="mr-help-form"><input id="mr-help-input" autocomplete="off" placeholder="Apna sawal likhein..." aria-label="Your question" maxlength="1200"><button type="submit">SEND</button></form>`;
 document.body.append(launch,box);
 const log=box.querySelector('#mr-help-log'),form=box.querySelector('#mr-help-form'),input=box.querySelector('#mr-help-input'),send=form.querySelector('button'),status=box.querySelector('#mr-help-status');
 const history=[];
 status.textContent=cfg.aiEnabled===true?'AI help active · Human support available':'Free help mode · AI key not configured';
 function add(text,who='bot'){const p=document.createElement('p');p.className=who;p.textContent=text;log.appendChild(p);log.scrollTop=log.scrollHeight;}
 function fallback(q){const s=q.toLowerCase();
  if(/hello|hi|salam|assalam|aoa/.test(s))return 'Assalam o Alaikum! MR Store mein khush aamdeed. Aap product, price, delivery ya order ke bare mein pooch sakte hain.';
  if(/price|qeemat|rate|cost/.test(s))return 'Product ki current price website par product page par check karein. Kisi item ki price confirm karni ho to WhatsApp par product ka naam bhejein.';
  if(/delivery|shipping|dispatch|deliver|kab mile/.test(s))return 'Delivery details order aur location ke mutabiq confirm hoti hain. Apna order number WhatsApp support par bhejein.';
  if(/return|refund|wapas|exchange/.test(s))return 'Return/refund ki eligibility order ke mutabiq confirm hogi. Order number ke sath WhatsApp support se rabta karein.';
  if(/order|track|tracking|status/.test(s))return 'Order status check karne ke liye apna order number WhatsApp support par bhejein.';
  if(/payment|pay|cash|cod|bank/.test(s))return 'Payment ke available tareeqe order confirm karte waqt support team se verify karein.';
  if(/product|stock|available|maujood/.test(s))return 'Product ki availability website par check karein. Stock confirm karne ke liye product ka naam WhatsApp par bhejein.';
  return 'Is sawal ka AI jawab abhi activate nahi hua. Neeche WhatsApp support par sawal bhej dein; team aapki madad karegi.';
 }
 async function ask(q){
  if(cfg.aiEnabled!==true)throw new Error('AI key not configured');
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey)throw new Error('AI endpoint not configured');
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.supabaseAnonKey,'Authorization':'Bearer '+cfg.supabaseAnonKey},body:JSON.stringify({message:q,history})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok||!data.answer)throw new Error(data.error||'AI is not ready');
  if(!data.handoff)history.push({role:'user',text:q},{role:'model',text:data.answer});
  return {answer:data.answer,handoff:!!data.handoff};
 }
 function addWhatsApp(q){const a=document.createElement('a');a.href='https://wa.me/'+phone+'?text='+encodeURIComponent('MR Store help: '+q);a.target='_blank';a.rel='noopener';a.textContent='WhatsApp par support se rabta karein';a.style.cssText='display:block;color:#d5ad68;margin:8px 0 8px 6px;font-size:12px';log.appendChild(a);}
 launch.addEventListener('click',()=>{box.classList.toggle('open');if(!log.childElementCount)add('Assalam o Alaikum! MR Store mein khush aamdeed. Main products aur store ke basic sawalat mein madad kar sakta hoon.');});
 box.querySelector('#mr-help-close').addEventListener('click',()=>box.classList.remove('open'));
 form.addEventListener('submit',async e=>{e.preventDefault();const q=input.value.trim();if(!q||send.disabled)return;add(q,'user');input.value='';send.disabled=true;send.textContent='...';status.textContent='Aapka sawal process ho raha hai...';
  try{const result=await ask(q);add(result.answer);if(result.handoff)addWhatsApp(q);status.textContent=result.handoff?'Human support required':'MR Store support';}
  catch{const a=fallback(q);add(a);addWhatsApp(q);status.textContent='Free quick-help mode · AI key abhi configure nahi';}
  finally{send.disabled=false;send.textContent='SEND';input.focus();}
 });
})();
