/* MR Store free customer concierge: live approved catalogue + safe rule-based support.
   Gemini is optional; no paid key or billing is required for this free mode. */
(()=> {
 const cfg=window.MR_CONFIG||{},phone=String(cfg.whatsapp||'923156282150').replace(/\D/g,''),email=cfg.supportEmail||'lurob1000@gmail.com';
 const endpoint=String(cfg.supabaseUrl||'').replace(/\/$/,'')+'/functions/v1/mr-store-agent';
 const css=`#mr-help-launch{position:fixed;right:20px;bottom:20px;z-index:9998;background:linear-gradient(110deg,#b88b4d,#f1d7a6);color:#10130f;border:1px solid #e5c58c;border-radius:3px;padding:14px 19px;font:800 10px Arial;letter-spacing:1.2px;text-transform:uppercase;box-shadow:0 9px 28px #0007;cursor:pointer}#mr-help-box{position:fixed;right:20px;bottom:82px;width:min(370px,calc(100vw - 32px));height:480px;max-height:72vh;background:#101611;border:1px solid rgba(213,173,104,.55);border-radius:5px;z-index:9999;box-shadow:0 18px 55px #000b;display:none;overflow:hidden;font:13px Arial;color:#f5f1e8}#mr-help-box.open{display:flex;flex-direction:column}#mr-help-head{background:#090d0a;color:#fff;padding:15px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(213,173,104,.3)}#mr-help-head small{display:block;color:#d5ad68;margin-top:4px;font-size:10px}#mr-help-close{background:transparent;color:#d5ad68;border:0;font-size:22px;cursor:pointer}#mr-help-log{padding:13px;overflow:auto;flex:1;background:#101611}#mr-help-log p{white-space:pre-wrap;line-height:1.55;padding:10px 12px;border-radius:4px;margin:8px 0;max-width:91%;background:#242b24;border:1px solid #353c32}#mr-help-log p.user{background:#3b3020;border-color:#735d38;margin-left:auto}#mr-help-form{display:flex;gap:7px;padding:11px;border-top:1px solid rgba(213,173,104,.25);background:#0b100c}#mr-help-input{min-width:0;flex:1;padding:12px;border:1px solid #4a4a3e;border-radius:3px;background:#151c16;color:#fff;outline:none}#mr-help-form button{background:#d5ad68;color:#111;border:0;border-radius:3px;padding:0 15px;font-weight:800;font-size:10px}#mr-help-links{padding:0 13px 11px;background:#0b100c;font-size:11px;color:#aaa}#mr-help-links a{color:#d5ad68}#mr-help-status{font-size:10px;color:#d5ad68;padding:0 13px 8px;background:#0b100c}`;
 const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
 const launch=document.createElement('button');launch.id='mr-help-launch';launch.type='button';launch.textContent='MR Store · Help';
 const box=document.createElement('section');box.id='mr-help-box';box.setAttribute('aria-label','MR Store customer support');
 box.innerHTML=`<div id="mr-help-head"><div><strong>MR STORE CONCIERGE</strong><small>Product help · Human support available</small></div><button id="mr-help-close" aria-label="Close">×</button></div><div id="mr-help-log" aria-live="polite"></div><div id="mr-help-status">Free store assistant · Live catalogue</div><div id="mr-help-links"><a href="https://wa.me/${phone}" target="_blank" rel="noopener">WhatsApp support</a> · <a href="mailto:${email}">Email</a></div><form id="mr-help-form"><input id="mr-help-input" autocomplete="off" placeholder="Apna sawal likhein..." aria-label="Your question" maxlength="1200"><button type="submit">SEND</button></form>`;
 document.body.append(launch,box);
 const log=box.querySelector('#mr-help-log'),form=box.querySelector('#mr-help-form'),input=box.querySelector('#mr-help-input'),send=form.querySelector('button'),status=box.querySelector('#mr-help-status');
 let catalogue=[],catalogueLoaded=false;const history=[];
 const money=n=>'Rs. '+Number(n||0).toLocaleString('en-PK',{maximumFractionDigits:2});
 function add(text,who='bot'){const p=document.createElement('p');p.className=who;p.textContent=text;log.appendChild(p);log.scrollTop=log.scrollHeight;}
 function addWhatsApp(q){const a=document.createElement('a');a.href='https://wa.me/'+phone+'?text='+encodeURIComponent('MR Store help: '+q);a.target='_blank';a.rel='noopener';a.textContent='WhatsApp par support se rabta karein';a.style.cssText='display:block;color:#d5ad68;margin:8px 0 8px 6px;font-size:12px';log.appendChild(a);}
 async function loadCatalogue(){
  if(catalogueLoaded)return catalogue;catalogueLoaded=true;
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey)return catalogue;
  try{const u=cfg.supabaseUrl.replace(/\/$/,'')+'/rest/v1/products?select=name,category,price,description,image_url,stock_status&active=eq.true&approval_status=eq.approved&stock_status=neq.out_of_stock&limit=60';
   const r=await fetch(u,{headers:{apikey:cfg.supabaseAnonKey,Authorization:'Bearer '+cfg.supabaseAnonKey}});
   if(r.ok){const d=await r.json();if(Array.isArray(d))catalogue=d;}
  }catch(e){console.warn('MR Store catalogue assistant:',e);}
  return catalogue;
 }
 function answerFromStore(q){
  const s=q.toLowerCase();
  if(/^(hi|hello|salam|assalam|aoa|hey)\b/.test(s))return {text:'Assalam o Alaikum! MR Store mein khush aamdeed. Main products, prices aur basic store information mein madad kar sakta hoon. Kya dhoond rahe hain?'};
  const sensitive=/(order|tracking|track|parcel|delivery address|address|refund|return|exchange|payment|bank|account|otp|password|cnic|card number|personal details|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:\+?92|0)?3\d{9}|\b\d{10,13}\b)/i;
  if(sensitive.test(q))return {text:'Order, payment, return ya personal details ke liye human support zaroori hai. WhatsApp: +92 315 6282150 ya email: lurob1000@gmail.com.',handoff:true};
  const matches=catalogue.filter(p=>(String(p.name)+' '+String(p.category)+' '+String(p.description||'')).toLowerCase().split(/\s+/).some(w=>w.length>2&&s.includes(w)));
  if(matches.length){
   const lines=matches.slice(0,4).map(p=>p.name+' — '+money(p.price)+(p.stock_status==='in_stock'?' (stock confirmed)':' (stock confirmation required)'));
   return {text:'Catalogue mein yeh matching item(s) mile:\n'+lines.join('\n')+'\n\nFinal stock confirm karne ke liye WhatsApp par item ka naam bhej dein.'};
  }
  if(/price|qeemat|rate|cost|product|item|stock|available|maujood|catalog|kya mil/.test(s)){
   return {text:catalogue.length?'Is naam se approved product nahi mila. Shop page par search karein ya WhatsApp par item ka naam bhejein.':'Abhi website par approved products ki live listing maujood nahi. Supplier items owner approval ke baad hi list honge. WhatsApp par apni required item bhej dein.'};
  }
  if(/delivery|shipping|dispatch|deliver|kab mile/.test(s))return {text:'Delivery charges aur time city aur supplier ke mutabiq confirm hote hain. Exact details ke liye WhatsApp support se rabta karein.'};
  if(/return|refund|wapas|exchange/.test(s))return {text:'Return/refund policy order aur supplier ki conditions ke mutabiq confirm hogi. WhatsApp support aapko exact policy bata dega.',handoff:true};
  if(/payment|pay|cash|cod|bank/.test(s))return {text:'Available payment method order confirm karte waqt bataya jayega. WhatsApp support se confirm karein.',handoff:true};
  return {text:'Main products aur basic store sawalat mein madad kar sakta hoon. Agar aapka sawal order ya payment se related hai to WhatsApp support par bhejein.'};
 }
 async function askAI(q){
  if(cfg.aiEnabled!==true)throw new Error('AI disabled');
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.supabaseAnonKey,Authorization:'Bearer '+cfg.supabaseAnonKey},body:JSON.stringify({message:q,history})});
  const d=await r.json().catch(()=>({}));if(!r.ok||!d.answer)throw new Error(d.error||'AI unavailable');
  if(!d.handoff)history.push({role:'user',text:q},{role:'model',text:d.answer});return d;
 }
 launch.addEventListener('click',()=>{box.classList.toggle('open');if(!log.childElementCount)add('Assalam o Alaikum! MR Store mein khush aamdeed. Aap product ka naam ya apna sawal likh sakte hain.');});
 box.querySelector('#mr-help-close').addEventListener('click',()=>box.classList.remove('open'));
 form.addEventListener('submit',async e=>{e.preventDefault();const q=input.value.trim();if(!q||send.disabled)return;add(q,'user');input.value='';send.disabled=true;send.textContent='...';status.textContent='Catalogue check ho raha hai...';
  try{await loadCatalogue();const result=cfg.aiEnabled===true?await askAI(q):answerFromStore(q);add(result.answer||result.text);if(result.handoff)addWhatsApp(q);status.textContent='MR Store support · '+catalogue.length+' live listings';}
  catch{const result=answerFromStore(q);add(result.text);if(result.handoff)addWhatsApp(q);status.textContent='Free store assistant · WhatsApp escalation available';}
  finally{send.disabled=false;send.textContent='SEND';input.focus();}
 });
})();