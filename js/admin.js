const C=MR_CONFIG,ready=C.supabaseUrl.startsWith('https://')&&!C.supabaseAnonKey.startsWith('PASTE_')&&window.supabase,db=ready?supabase.createClient(C.supabaseUrl,C.supabaseAnonKey):null,$=id=>document.getElementById(id);let rows=[],queueRows=[];
function say(id,t){$(id).textContent=t;}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const money=n=>'Rs. '+Number(n||0).toLocaleString('en-PK',{maximumFractionDigits:2});
async function isAdmin(){if(!db)return false;const a=await db.rpc('is_current_user_admin');return !a.error&&a.data===true;}
async function showDashboard(){if(!(await isAdmin())){await db.auth.signOut();$('login').hidden=false;$('dash').hidden=true;say('loginMsg','Yeh account admin ke taur par authorized nahi.');return;} $('login').hidden=true;$('dash').hidden=false;await loadAll();}
async function verify(){if(!db){say('loginMsg','Supabase configuration load nahi hui.');return;}const s=await db.auth.getSession();if(s.data.session)await showDashboard();}
$('loginBtn').onclick=async()=>{if(!db)return say('loginMsg','Supabase setup pehle complete karein.');const email=$('email').value.trim();if(!email||!$('pass').value)return say('loginMsg','Email aur password dono likhein.');const z=await db.auth.signInWithPassword({email,password:$('pass').value});if(z.error)return say('loginMsg',z.error.message);await showDashboard();};
$('logout').onclick=async()=>{await db.auth.signOut();location.reload();};
async function loadAll(){await Promise.all([loadProducts(),loadSettings(),loadQueue()]);}
async function loadProducts(){const r=await db.from('products').select('*').order('created_at',{ascending:false});if(r.error)return say('productMsg',r.error.message);rows=r.data||[];$('adminProducts').innerHTML=rows.map(p=>`<div class="admin-product"><div><strong>${esc(p.name)}</strong><small>Rs. ${esc(p.price)} · ${esc(p.category)} · ${esc(p.approval_status||'approved')} · ${p.active?'Visible':'Hidden'}</small></div><div><button data-edit="${p.id}">Edit</button> <button data-del="${p.id}">Delete</button></div></div>`).join('')||'Abhi koi product nahi.';}
async function loadSettings(){const s=await db.from('store_settings').select('*').eq('id',1).maybeSingle();if(s.error)return say('settingsMsg',s.error.message);if(s.data){$('whatsapp').value=s.data.whatsapp;$('storeName').value=s.data.store_name;}}
async function loadQueue(){const r=await db.from('supplier_import_queue').select('*').order('created_at',{ascending:false});if(r.error){say('queueSummary','Approval queue load nahi hui: '+r.error.message);return;}queueRows=r.data||[];const pending=queueRows.filter(x=>x.approval_status==='pending');$('pendingCount').textContent=String(pending.length);$('queueSummary').textContent=pending.length?pending.length+' item(s) aapki approval ka intezar kar rahe hain.':'Koi pending supplier item nahi.';$('approvalList').innerHTML=pending.map(q=>`<article class="approval-card"><div class="approval-card-head"><div><small>${esc(q.supplier_name)} · ${esc(q.supplier_sku||'No SKU')}</small><h3>${esc(q.product_name)}</h3><p>${esc(q.category||'Accessories')} · Stock: ${esc(q.stock_status)}</p></div><span class="pending-tag">Pending</span></div><div class="approval-prices"><span>Supplier cost <b>${money(q.supplier_cost)}</b></span><span>Suggested price <b>${money(q.suggested_price)}</b></span></div>${q.description?'<p>'+esc(q.description)+'</p>':''}${q.image_url?'<p><a href="'+esc(q.image_url)+'" target="_blank" rel="noopener">View product image ↗</a></p>':''}<div class="approval-actions"><button class="btn" data-approve="${q.id}">Approve & publish</button><button class="reject-btn" data-reject="${q.id}">Reject</button></div></article>`).join('')||'<p class="admin-note">Abhi koi pending item nahi. Neeche supplier item add kar sakte hain.</p>';}
$('qCost').addEventListener('input',()=>{$('suggestedPrice').textContent=money(Number($('qCost').value||0)*1.4);});
$('queueForm').onsubmit=async e=>{e.preventDefault();const cost=Number($('qCost').value);if(!(cost>0))return say('queueMsg','Supplier cost zero se zyada honi chahiye.');const data={supplier_name:$('qSupplier').value.trim()||'Markaz',supplier_sku:$('qSku').value.trim()||null,product_name:$('qName').value.trim(),category:$('qCategory').value.trim(),supplier_cost:cost,description:$('qDescription').value.trim(),image_url:$('qImage').value.trim()||null,stock_status:$('qStock').value,approval_status:'pending'};const r=await db.from('supplier_import_queue').insert(data);if(r.error)return say('queueMsg',r.error.message);e.target.reset();$('qSupplier').value='Markaz';$('qCategory').value='Accessories';$('suggestedPrice').textContent=money(0);say('queueMsg','Supplier item approval queue mein add ho gaya. Website par abhi publish nahi hua.');await loadQueue();};

function parseSupplierCsv(text){
 const rows=[];let row=[],cell='',quoted=false;
 text=String(text||'').replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'){if(quoted&&n==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);row=[];cell='';}else cell+=c;}
 row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);
 if(rows.length<2)return [];
 const norm=s=>String(s||'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
 const headers=rows[0].map(norm);
 const find=aliases=>headers.findIndex(h=>aliases.includes(h));
 const ix={name:find(['product_name','name','title','product','product_title','item_name']),cost:find(['supplier_cost','cost','wholesale_price','wholesale','purchase_price','reseller_price','original_price','price','variant_price','regular_price','your_price','export_price']),category:find(['category','product_category','type','categories']),sku:find(['sku','product_code','code','item_code','product_id','variant_sku']),description:find(['description','details','product_description','body_html','short_description']),image:find(['image_url','image','image_link','photo','photo_url','product_image','image_src','images']),stock:find(['stock_status','stock','availability','available','inventory','in_stock']),handle:find(['handle','slug']),option1:find(['option1_value','option_1_value','attribute_1_value']),option2:find(['option2_value','option_2_value','attribute_2_value'])};
 if(ix.name<0||ix.cost<0)throw new Error('CSV mein Product Name/Title aur Supplier Cost/Variant Price/Regular Price columns nahi mile. Header row check karein.');
 const get=(r,i)=>i<0?'':String(r[i]??'').trim();
 const seen=new Set(),out=[];
 for(const r of rows.slice(1)){
  const baseName=get(r,ix.name),raw=get(r,ix.cost),cost=Number(raw.replace(/[^0-9.-]/g,''));
  if(!baseName||!Number.isFinite(cost)||cost<=0)continue;
  const variant=[get(r,ix.option1),get(r,ix.option2)].filter(Boolean).join(' / ');
  const handle=get(r,ix.handle);
  const sku=get(r,ix.sku);
  const key=(handle||sku||baseName)+'|'+variant;
  if(seen.has(key))continue;seen.add(key);
  const stock=get(r,ix.stock).toLowerCase();
  const stock_status=/out|unavailable|not available|sold out|^0$|outofstock/.test(stock)?'out_of_stock':/in stock|available|^yes$|^1$|instock/.test(stock)?'in_stock':'unknown';
  const imageRaw=get(r,ix.image),image_url=imageRaw?imageRaw.split(/\s*,\s*/)[0]:null;
  out.push({supplier_name:'Markaz',supplier_sku:sku||null,product_name:variant?baseName+' - '+variant:baseName,category:get(r,ix.category)||'Accessories',supplier_cost:cost,description:get(r,ix.description),image_url,stock_status,approval_status:'pending'});
 }
 return out;
}
$('csvImportForm').onsubmit=async e=>{
 e.preventDefault();const file=$('csvFile').files[0];if(!file)return say('csvMsg','Pehle CSV file select karein.');
 if(file.size>5*1024*1024)return say('csvMsg','CSV file 5MB se choti honi chahiye.');
 const button=e.target.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Import ho raha hai...';
 try{const items=parseSupplierCsv(await file.text());if(!items.length)throw new Error('Koi valid product row nahi mili. Product name aur positive cost check karein.');
  let imported=0;for(let i=0;i<items.length;i+=100){const batch=items.slice(i,i+100),r=await db.from('supplier_import_queue').insert(batch);if(r.error)throw r.error;imported+=batch.length;}
  say('csvMsg',imported+' products approval queue mein add ho gaye. Sab Pending hain; ab Approvals tab mein review karein.');e.target.reset();await loadQueue();
 }catch(err){say('csvMsg','Import nahi ho saka: '+(err.message||String(err)));}finally{button.disabled=false;button.textContent='Import CSV to approval queue';}
};

$('approvalList').onclick=async e=>{const approve=e.target.closest('[data-approve]'),reject=e.target.closest('[data-reject]');if(approve){if(!confirm('Is product ko approve karke website par publish karna hai?'))return;approve.disabled=true;const r=await db.rpc('admin_approve_supplier_import',{p_queue_id:approve.dataset.approve});if(r.error){alert('Approval nahi ho saki: '+r.error.message);approve.disabled=false;return;}alert('Product approve ho gaya aur website par publish kar diya gaya.');await loadAll();}if(reject){if(!confirm('Is supplier item ko reject karna hai?'))return;reject.disabled=true;const r=await db.from('supplier_import_queue').update({approval_status:'rejected'}).eq('id',reject.dataset.reject).eq('approval_status','pending');if(r.error){alert('Reject nahi hua: '+r.error.message);reject.disabled=false;return;}await loadQueue();}};
$('productForm').onsubmit=async e=>{e.preventDefault();let id=$('pid').value,p=rows.find(x=>x.id===id),image_url=p?.image_url||null,file=$('photo').files[0];if(file){if(file.size>5*1024*1024)return say('productMsg','Image 5MB se choti honi chahiye');const path=crypto.randomUUID()+'-'+file.name.replace(/[^a-zA-Z0-9.-]/g,'');const u=await db.storage.from('product-images').upload(path,file,{contentType:file.type});if(u.error)return say('productMsg',u.error.message);image_url=db.storage.from('product-images').getPublicUrl(path).data.publicUrl;}const data={name:$('pname').value.trim(),category:$('pcat').value.trim(),price:Number($('price').value),rating:Number($('rating').value),review_count:Number($('reviews').value),description:$('desc').value,active:$('active').value==='true',image_url,approval_status:'approved'};const r=id?await db.from('products').update(data).eq('id',id):await db.from('products').insert(data);say('productMsg',r.error?.message||'Product save ho gaya.');if(!r.error){e.target.reset();$('pid').value='';await loadProducts();}};
$('adminProducts').onclick=async e=>{const b=e.target.closest('[data-edit]');if(b){const p=rows.find(x=>x.id===b.dataset.edit);$('pid').value=p.id;$('pname').value=p.name;$('pcat').value=p.category;$('price').value=p.price;$('rating').value=p.rating;$('reviews').value=p.review_count;$('desc').value=p.description;$('active').value=String(p.active);window.scrollTo({top:0,behavior:'smooth'});}const d=e.target.closest('[data-del]');if(d&&confirm('Product delete karna hai?')){const r=await db.from('products').delete().eq('id',d.dataset.del);if(r.error)alert(r.error.message);else await loadProducts();}};
$('settingsForm').onsubmit=async e=>{e.preventDefault();const r=await db.from('store_settings').upsert({id:1,whatsapp:$('whatsapp').value.replace(/\D/g,''),store_name:$('storeName').value});say('settingsMsg',r.error?.message||'Settings save ho gayin.');};
$('passwordForm').onsubmit=async e=>{e.preventDefault();if($('newPass').value!==$('confirmPass').value)return say('passMsg','Passwords match nahi karte.');const r=await db.auth.updateUser({password:$('newPass').value});say('passMsg',r.error?.message||'Password update ho gaya.');};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('#dash>section').forEach(x=>x.hidden=x.id!==b.dataset.tab);});
$('clear').onclick=()=>{$('productForm').reset();$('pid').value='';};
verify();