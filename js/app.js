// ===== APP CORE =====
let currentUser=null, currentPage='', cartItems=[], payMethod='cash', clockInterval=null, toastTimer=null, scanIdx=0;

// ===== LANDING / LOGIN NAV =====
function showLogin(){
  document.getElementById('landing-screen').style.display='none';
  document.getElementById('login-screen').style.display='flex';
}
function showLanding(){
  document.getElementById('login-screen').style.display='none';
  document.getElementById('landing-screen').style.display='block';
}

function doLogin(){
  const u=document.getElementById('login-user').value.trim().toLowerCase();
  const p=document.getElementById('login-pass').value;
  const user=DB.users.find(x=>x.username===u&&x.password===p);
  if(!user){document.getElementById('login-error').style.display='flex';return;}
  currentUser=user;
  document.getElementById('login-screen').style.display='none';
  document.getElementById('app').style.display='flex';
  document.getElementById('store-label').textContent=DB.store.name;
  buildNav();buildUserPill();startClock();updateAlertDot();
  showPage({owner:'dashboard',manager:'dashboard',vendor:'vendor-deliveries'}[user.role]||'dashboard');
}
function doLogout(){
  currentUser=null;cartItems=[];clearInterval(clockInterval);
  document.getElementById('app').style.display='none';
  document.getElementById('login-screen').style.display='flex';
  document.getElementById('login-user').value='';document.getElementById('login-pass').value='';
  document.getElementById('login-error').style.display='none';
  closeAIChat();
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&document.getElementById('login-screen').style.display!=='none')doLogin();});

// ===== NAV =====
const navMap = {
  owner:[
    {s:'Overview'},{id:'dashboard',icon:'ti-dashboard',label:'Dashboard'},
    {id:'reports',icon:'ti-chart-bar',label:'Daily Reports'},
    {id:'hisab',icon:'ti-receipt-2',label:'Monthly Hisab'},
    {s:'Store'},{id:'inventory',icon:'ti-package',label:'Inventory'},
    {id:'pos',icon:'ti-scan',label:'POS / Register'},
    {id:'pricing',icon:'ti-tag',label:'Pricing'},
    {s:'Smart Ordering'},{id:'weekly',icon:'ti-calendar-stats',label:'Weekly Orders'},
    {id:'vendor-orders',icon:'ti-building-warehouse',label:'Order by Vendor'},
    {id:'vendor-deliveries',icon:'ti-truck',label:'Deliveries'},
    {s:'Finance'},{id:'invoices',icon:'ti-file-invoice',label:'Invoices'},
    {id:'fuel',icon:'ti-gas-station',label:'Fuel'},
    {s:'Staff'},{id:'clock',icon:'ti-clock-hour-4',label:'Clock In/Out'},
    {id:'employees',icon:'ti-users',label:'Employees'},
    {s:'Tools'},{id:'alerts',icon:'ti-bell',label:'Alerts'},
    {id:'reviews',icon:'ti-star',label:'Google Reviews'},
    {id:'ai-log',icon:'ti-robot',label:'AI Activity'},
  ],
  manager:[
    {s:'Overview'},{id:'dashboard',icon:'ti-dashboard',label:'Dashboard'},
    {id:'reports',icon:'ti-chart-bar',label:'Daily Reports'},
    {s:'Store'},{id:'inventory',icon:'ti-package',label:'Inventory'},
    {id:'pos',icon:'ti-scan',label:'POS / Register'},
    {id:'pricing',icon:'ti-tag',label:'Pricing'},
    {s:'Smart Ordering'},{id:'weekly',icon:'ti-calendar-stats',label:'Weekly Orders'},
    {id:'vendor-orders',icon:'ti-building-warehouse',label:'Order by Vendor'},
    {s:'Finance'},{id:'invoices',icon:'ti-file-invoice',label:'Invoices'},
    {id:'fuel',icon:'ti-gas-station',label:'Fuel'},
    {s:'Staff'},{id:'clock',icon:'ti-clock-hour-4',label:'Clock In/Out'},
    {id:'employees',icon:'ti-users',label:'Employees'},
    {s:'Tools'},{id:'alerts',icon:'ti-bell',label:'Alerts'},
    {id:'reviews',icon:'ti-star',label:'Google Reviews'},
  ],
  vendor:[
    {s:'My Work'},{id:'vendor-deliveries',icon:'ti-truck',label:'My Deliveries'},
    {id:'inventory',icon:'ti-package',label:'Inventory View'},
    {id:'vendor-orders',icon:'ti-building-warehouse',label:'Orders by Vendor'},
    {s:'AI Tools'},{id:'weekly',icon:'ti-calendar-stats',label:'Weekly Suggestions'},
    {id:'alerts',icon:'ti-bell',label:'Low Stock'},
    {s:'Staff'},{id:'clock',icon:'ti-clock-hour-4',label:'Clock In/Out'},
  ],
};

function buildNav(){
  const items=navMap[currentUser.role]||[];
  document.getElementById('nav').innerHTML=items.map(item=>{
    if(item.s) return `<div class="nav-sect">${item.s}</div>`;
    return `<button class="nav-item" id="nav-${item.id}" onclick="showPage('${item.id}')"><i class="ti ${item.icon}" aria-hidden="true"></i>${item.label}</button>`;
  }).join('');
  buildMobileTabbar();
}

// Curated 5-item tab bar per role for small screens
const mobileTabMap = {
  owner:[
    {id:'dashboard',icon:'ti-dashboard',label:'Home'},
    {id:'pos',icon:'ti-scan',label:'POS'},
    {id:'inventory',icon:'ti-package',label:'Stock'},
    {id:'weekly',icon:'ti-calendar-stats',label:'Orders'},
    {id:'alerts',icon:'ti-bell',label:'Alerts'},
  ],
  manager:[
    {id:'dashboard',icon:'ti-dashboard',label:'Home'},
    {id:'pos',icon:'ti-scan',label:'POS'},
    {id:'inventory',icon:'ti-package',label:'Stock'},
    {id:'weekly',icon:'ti-calendar-stats',label:'Orders'},
    {id:'alerts',icon:'ti-bell',label:'Alerts'},
  ],
  vendor:[
    {id:'vendor-deliveries',icon:'ti-truck',label:'Deliveries'},
    {id:'inventory',icon:'ti-package',label:'Stock'},
    {id:'vendor-orders',icon:'ti-building-warehouse',label:'Orders'},
    {id:'alerts',icon:'ti-bell',label:'Alerts'},
    {id:'clock',icon:'ti-clock-hour-4',label:'Clock'},
  ],
};
function buildMobileTabbar(){
  const items=mobileTabMap[currentUser.role]||[];
  const bar=document.getElementById('mobile-tabbar');
  if(!bar)return;
  bar.innerHTML=items.map(item=>`<button id="tab-${item.id}" onclick="showPage('${item.id}')"><i class="ti ${item.icon}"></i><span>${item.label}</span></button>`).join('');
}

function showPage(id){
  currentPage=id;
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('#mobile-tabbar button').forEach(n=>n.classList.remove('active'));
  const nb=document.getElementById('nav-'+id); if(nb)nb.classList.add('active');
  const tb=document.getElementById('tab-'+id); if(tb)tb.classList.add('active');
  const nav=navMap[currentUser.role]||[];
  const ni=nav.find(n=>n.id===id);
  document.getElementById('topbar-title').textContent=ni?.label||id;
  const fn=pageRenderers[id];
  document.getElementById('main').innerHTML = fn?fn():`<div class="empty-state"><i class="ti ti-lock"></i><p>Not available for your role.</p></div>`;
  document.getElementById('sidebar').classList.remove('open');
  if(id==='pos')initPOS();
  if(id==='dashboard'){
    setTimeout(()=>{ if(currentPage==='dashboard') loadDashboardInsight(); }, 300);
  }
}

// ===== UTILS =====
function buildUserPill(){
  document.getElementById('sidebar-user').innerHTML=`<div class="user-pill">
    <div class="user-av" style="background:${currentUser.color}">${currentUser.name.split(' ').map(w=>w[0]).join('')}</div>
    <div><div class="user-name">${currentUser.name}</div><div class="user-role">${currentUser.role.charAt(0).toUpperCase()+currentUser.role.slice(1)}</div></div>
  </div>`;
}
function startClock(){
  const el=document.getElementById('live-clock');
  const tick=()=>el.textContent=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  tick();clockInterval=setInterval(tick,1000);
}
function updateAlertDot(){
  const dot=document.getElementById('alert-dot');
  const pendingActions=DB.aiActions.filter(a=>a.status==='pending').length;
  if(dot) dot.style.display=(DB.lowStock.length>0||DB.pendingPrices.length>0||pendingActions>0)?'block':'none';
}
function toggleSidebar(){document.getElementById('sidebar').classList.toggle('open');}

// Called when shared storage data finishes loading (may be after initial render)
function refreshAfterLoad(){
  if(!currentUser) return; // not logged in yet, nothing to refresh
  updateAlertDot();
  if(currentPage) showPage(currentPage);
}

function toast(msg,type='success'){
  const el=document.getElementById('toast');
  const icons={success:'ti-check',error:'ti-alert-circle',info:'ti-info-circle'};
  const colors={success:'#0D9E5A',error:'#E8001D',info:'#0A6EBD'};
  el.style.borderLeft=`4px solid ${colors[type]||colors.success}`;
  el.innerHTML=`<i class="ti ${icons[type]||icons.success}" style="color:${colors[type]};flex-shrink:0"></i><span>${msg}</span>`;
  el.style.display='flex';clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.style.display='none',3200);
}
function openModal(html){document.getElementById('modal-box').innerHTML=html;document.getElementById('modal-overlay').classList.add('open');}
function maybeCloseModal(e){if(e.target===document.getElementById('modal-overlay'))closeModal();}
function closeModal(){document.getElementById('modal-overlay').classList.remove('open');}

function fmtMoney(n){return '$'+Number(n).toFixed(2);}
function fmtPct(n){return Math.round(n)+'%';}
function marginPct(price,cost){return price>0?(price-cost)/price*100:0;}
function stockColor(item){const r=item.stock/item.minStock;return r<=0.5?'var(--red)':r<=1?'var(--amber)':'var(--green)';}
function badgeStatus(s){const m={paid:'badge-green',pending:'badge-amber',overdue:'badge-red'};return `<span class="badge ${m[s]||'badge-gray'}">${s}</span>`;}

// ===== AI AUTONOMY LEVEL =====
// Owner: AI auto-applies changes (price/stock/invoice) and just logs/notifies.
// Manager/Vendor: AI prepares the change but it goes into the approval queue.
function aiCanAutoApply(){ return currentUser?.role==='owner'; }

function switchTab(tabId,group){
  document.querySelectorAll(`.${group}-pane`).forEach(p=>p.classList.remove('active'));
  document.querySelectorAll(`.${group}-btn`).forEach(b=>b.classList.remove('active'));
  const p=document.getElementById(`tp-${tabId}`),b=document.getElementById(`tb-${tabId}`);
  if(p)p.classList.add('active');if(b)b.classList.add('active');
}

function openSettings(){
  openModal(`
    <div class="modal-title"><h3>Settings</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Store Name</label><input id="ss-name" value="${DB.store.name}"/></div>
    <div class="form-group"><label>Store Address</label><input id="ss-addr" value="${DB.store.address}"/></div>
    <div class="form-row">
      <div class="form-group"><label>Tax Rate %</label><input id="ss-tax" type="number" step="0.01" value="${DB.store.tax}"/></div>
      <div class="form-group"><label>New Password</label><input type="password" id="ss-pass" placeholder="leave blank to keep"/></div>
    </div>
    <div class="form-group"><label>Google Review Link</label><input id="ss-google" value="${DB.store.googleReviewUrl}"/></div>
    <div class="info-banner blue"><i class="ti ti-cloud"></i>All store data (inventory, sales, ledger, AI activity) is saved automatically and shared across every login.</div>
    <div class="modal-footer" style="justify-content:space-between">
      <button class="btn" style="color:var(--ember-deep)" onclick="confirmResetData()"><i class="ti ti-trash"></i> Reset All Data</button>
      <div style="display:flex;gap:8px">
        <button class="btn" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveSettings()"><i class="ti ti-check"></i> Save</button>
      </div>
    </div>`);
}
function confirmResetData(){
  openModal(`
    <div class="modal-title"><h3 style="color:var(--ember-deep)"><i class="ti ti-alert-triangle"></i> Reset All Data</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <p style="margin-bottom:16px">This clears all saved inventory, sales, invoices, ledger entries, and AI activity for everyone, and reloads the starting demo data. This cannot be undone.</p>
    <div class="modal-footer">
      <button class="btn" onclick="openSettings()">Cancel</button>
      <button class="btn btn-danger" onclick="resetAllData()"><i class="ti ti-trash"></i> Reset Everything</button>
    </div>`);
}
async function resetAllData(){
  try{ localStorage.removeItem('ra_db'); }catch(e){}
  if(typeof window!=='undefined' && window.storage && typeof window.storage.delete==='function'){
    try{ await window.storage.delete('ra_store_data', true); }catch(e){}
  }
  toast('All data reset. Reloading…');
  setTimeout(()=>location.reload(), 800);
}
function saveSettings(){
  DB.store.name=document.getElementById('ss-name').value;
  DB.store.address=document.getElementById('ss-addr').value;
  DB.store.tax=parseFloat(document.getElementById('ss-tax').value)||8.25;
  DB.store.googleReviewUrl=document.getElementById('ss-google').value;
  const np=document.getElementById('ss-pass').value;
  if(np){const u=DB.users.find(x=>x.username===currentUser.username);if(u){u.password=np;currentUser=u;}}
  document.getElementById('store-label').textContent=DB.store.name;
  saveDB();closeModal();toast('Settings saved!');
}

// ===== AI CHAT =====
function openAIChat(){document.getElementById('ai-panel').style.display='flex';document.getElementById('ai-input').focus();}
function closeAIChat(){document.getElementById('ai-panel').style.display='none';}
function appendAIMsg(text,type='bot'){
  const msgs=document.getElementById('ai-messages');
  const div=document.createElement('div');
  div.className=`ai-msg ai-msg-${type}`;
  div.innerHTML=`<div class="ai-msg-bubble">${text.replace(/\n/g,'<br>').replace(/\[ACTION:.*?\]/g,'')}</div>`;
  msgs.appendChild(div);msgs.scrollTop=msgs.scrollHeight;return div;
}
function appendThinking(){return appendAIMsg('Thinking…','thinking');}
async function sendAIMsg(){
  const input=document.getElementById('ai-input');
  const msg=input.value.trim();if(!msg)return;
  input.value='';appendAIMsg(msg,'user');
  const thinking=appendThinking();
  try{
    const response=await aiChat(msg);
    thinking.remove();appendAIMsg(response,'bot');
    const action=parseAndExecuteAIAction(response);
    if(action?.executed){toast(`AI action executed: ${action.message}`);updateAlertDot();if(['inventory','pricing'].includes(currentPage))showPage(currentPage);}
    DB.logAI(`Chat: "${msg.substring(0,50)}"`);saveDB();
  }catch(e){thinking.remove();appendAIMsg(`Sorry, couldn't connect to AI engine. Try again.`,'bot');}
}

// ===== POS =====
function initPOS(){cartItems=[];payMethod='cash';renderCart();}
function addToCart(sku,name,price,cost){
  const ex=cartItems.find(i=>i.sku===sku);
  if(ex)ex.qty++; else cartItems.push({sku,name,price,cost,qty:1});
  renderCart();toast(`${name} added`,'info');
}
function removeFromCart(sku){cartItems=cartItems.filter(i=>i.sku!==sku);renderCart();}
function changeQty(sku,delta){
  const it=cartItems.find(i=>i.sku===sku);if(!it)return;
  it.qty+=delta; if(it.qty<=0)cartItems=cartItems.filter(i=>i.sku!==sku);
  renderCart();
}
function clearCart(){cartItems=[];renderCart();}
function renderCart(){
  const body=document.getElementById('cart-body'),count=document.getElementById('cart-count'),
        sub=document.getElementById('cart-sub'),tax=document.getElementById('cart-tax'),
        total=document.getElementById('cart-total'),empty=document.getElementById('cart-empty');
  if(!body)return;
  const subtotal=cartItems.reduce((s,i)=>s+i.price*i.qty,0);
  const taxAmt=subtotal*(DB.store.tax/100), totalAmt=subtotal+taxAmt;
  if(count)count.textContent=cartItems.reduce((s,i)=>s+i.qty,0)+' items';
  if(sub)sub.textContent=fmtMoney(subtotal);
  if(tax)tax.textContent=fmtMoney(taxAmt)+` (${DB.store.tax}%)`;
  if(total)total.textContent=fmtMoney(totalAmt);
  if(empty)empty.style.display=cartItems.length?'none':'block';
  const rows=cartItems.map(item=>`
    <div class="cart-item">
      <div style="flex:1"><div style="font-size:13px;font-weight:600">${item.name}</div><div style="font-size:12px;color:var(--gray-400)">${fmtMoney(item.price)} each</div></div>
      <div style="display:flex;align-items:center;gap:4px">
        <button class="btn btn-xs btn-icon" onclick="changeQty('${item.sku}',-1)"><i class="ti ti-minus"></i></button>
        <span style="min-width:22px;text-align:center;font-weight:700">${item.qty}</span>
        <button class="btn btn-xs btn-icon" onclick="changeQty('${item.sku}',1)"><i class="ti ti-plus"></i></button>
        <span style="min-width:50px;text-align:right;font-weight:700">${fmtMoney(item.price*item.qty)}</span>
        <button class="btn btn-xs btn-icon" style="color:var(--red)" onclick="removeFromCart('${item.sku}')"><i class="ti ti-x"></i></button>
      </div>
    </div>`).join('');
  body.innerHTML=(empty?.outerHTML||'')+rows;
  const e2=body.querySelector('#cart-empty'); if(e2)e2.style.display=cartItems.length?'none':'block';
}
function setPayMethod(m){
  payMethod=m;
  ['cash','card'].forEach(k=>{const b=document.getElementById('pay-'+k);if(b)b.classList.toggle('btn-primary',k===m);});
  const cc=document.getElementById('cash-calc'); if(cc)cc.style.display=m==='cash'?'block':'none';
}
function calcChange(){
  const subtotal=cartItems.reduce((s,i)=>s+i.price*i.qty,0);
  const total=subtotal*(1+DB.store.tax/100);
  const tendered=parseFloat(document.getElementById('cash-tendered')?.value)||0;
  const el=document.getElementById('change-due'); if(el)el.textContent=fmtMoney(Math.max(0,tendered-total));
}
function checkout(){
  if(!cartItems.length){toast('Cart is empty','error');return;}
  const txn={id:`TX${String(DB.sales.length+1).padStart(3,'0')}`,time:new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}),
    date:'2026-06-10',items:cartItems.map(i=>({...i})),cashier:currentUser.name,method:payMethod};
  DB.addSale(txn);
  DB.logAI(`Sale: ${txn.items.map(i=>i.name+'×'+i.qty).join(', ')} — $${cartItems.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2)}`,'ti-receipt','green');
  saveDB();
  if(typeof refreshAICards==='function') refreshAICards();
  toast(`Sale complete! ${fmtMoney(cartItems.reduce((s,i)=>s+i.price*i.qty,0)*(1+DB.store.tax/100))}`);
  updateAlertDot();cartItems=[];renderCart();
}

// ===== BARCODE SCAN =====
async function handleScan(){
  const zone=document.getElementById('scan-zone'); if(!zone)return;
  zone.classList.add('active');
  zone.innerHTML=`<i class="ti ti-scan"></i><div style="font-size:14px;font-weight:600">Scanning…</div><div style="font-size:12px;color:var(--gray-400)">AI reading barcode</div>`;
  const items=DB.inventory; const demoItem=items[scanIdx++%items.length];
  let result;
  try{result=await aiScanBarcode(demoItem.barcode);}catch(e){result={found:true,...demoItem,message:`Found: ${demoItem.name}`};}
  zone.classList.remove('active');
  zone.innerHTML=`<i class="ti ti-scan"></i><div style="font-size:14px;font-weight:600">Click to Scan Barcode</div><div style="font-size:12px;color:var(--gray-400)">AI auto-identifies & prices</div>`;
  const panel=document.getElementById('scan-result-panel'); if(!panel)return;
  if(result.found){
    const item=DB.inventory.find(i=>i.id===result.id)||result;
    DB.logAI(`Scanned barcode → identified ${item.name} (${item.id}), price ${fmtMoney(item.price)}`,'ti-scan','blue');
    saveDB();
    if(typeof refreshAICards==='function') refreshAICards();
    panel.innerHTML=`<div class="panel" style="border-left:4px solid var(--green)">
      <div class="ai-insight" style="margin-bottom:12px"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI Identified</div>${result.message||'Item found.'}</div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <div><div style="font-weight:700;font-size:16px">${item.name}</div><div style="font-size:12px;color:var(--gray-400)">SKU: ${item.id} | Stock: ${item.stock} | ${item.vendor}</div></div>
        <div style="text-align:right"><div style="font-size:28px;font-weight:800;color:var(--red);font-family:'Syne',sans-serif">${fmtMoney(item.price)}</div>
        <div style="font-size:11px;color:var(--green)">Approved · ${fmtPct(marginPct(item.price,item.cost))} margin</div></div>
      </div>
      <button class="btn btn-primary" style="width:100%" onclick="addToCart('${item.id}','${item.name.replace(/'/g,"\\'")}',${item.price},${item.cost})"><i class="ti ti-shopping-cart-plus"></i> Add to Cart</button>
    </div>`;
  } else {
    panel.innerHTML=`<div class="panel" style="border-left:4px solid var(--amber)">
      <div class="ai-insight" style="background:var(--amber-bg);border-color:var(--amber-border)"><i class="ti ti-alert-triangle" style="color:var(--amber)"></i>
      <div><div style="font-size:11px;font-weight:700;color:var(--amber);text-transform:uppercase">Not Found</div>${result.message}</div></div>
      <button class="btn btn-primary" onclick="openAddItemModal()"><i class="ti ti-plus"></i> Add New Item</button>
    </div>`;
  }
}

// ===== EXPORTS =====
function downloadCSV(rows,filename){
  const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a'); a.href='data:text/csv,'+encodeURIComponent(csv); a.download=filename; a.click();
  toast(`${filename} exported!`);
}
function exportSalesCSV(){
  const rows=[['Time','Items','Revenue','Profit','Cashier','Method']];
  DB.sales.forEach(tx=>{
    const rev=tx.items.reduce((s,i)=>s+i.price*i.qty,0), prf=tx.items.reduce((s,i)=>s+(i.price-i.cost)*i.qty,0);
    rows.push([tx.time,tx.items.map(i=>i.name+'×'+i.qty).join('; '),rev.toFixed(2),prf.toFixed(2),tx.cashier,tx.method]);
  });
  downloadCSV(rows,'sales.csv');
}
function exportInventoryCSV(){
  const rows=[['SKU','Name','Cat','Cost','Price','Margin%','Stock','Min','Vendor']];
  DB.inventory.forEach(i=>rows.push([i.id,i.name,i.cat,i.cost.toFixed(2),i.price.toFixed(2),Math.round(marginPct(i.price,i.cost)),i.stock,i.minStock,i.vendor]));
  downloadCSV(rows,'inventory.csv');
}
function exportInvoicesCSV(){
  const rows=[['Invoice#','Vendor','Date','Due','Total','Status']];
  DB.invoices.forEach(i=>rows.push([i.id,i.vendor,i.date,i.due,i.total.toFixed(2),i.status]));
  downloadCSV(rows,'invoices.csv');
}
function exportLedgerCSV(){
  const rows=[['Date','Type','Category','Description','Amount']];
  DB.ledger.forEach(l=>rows.push([l.date,l.type,l.category,l.desc,l.amount.toFixed(2)]));
  downloadCSV(rows,'monthly-hisab.csv');
}
function markInvoicePaid(id){DB.markPaid(id);toast(`${id} marked as paid!`);showPage(currentPage);}

// ===== FILTERS =====
function filterInventory(){
  const q=(document.getElementById('inv-q')?.value||'').toLowerCase();
  const cat=document.getElementById('inv-cat')?.value||'';
  const sts=document.getElementById('inv-sts')?.value||'';
  document.querySelectorAll('#inv-tbody tr').forEach(row=>{
    const show=(!q||row.textContent.toLowerCase().includes(q))&&(!cat||row.dataset.cat===cat)&&(!sts||row.dataset.sts===sts);
    row.style.display=show?'':'none';
  });
}
function filterInvoices(){
  const q=(document.getElementById('inv-fq')?.value||'').toLowerCase();
  const sts=document.getElementById('inv-fs')?.value||'';
  document.querySelectorAll('#inv-ftbody tr').forEach(row=>{
    row.style.display=((!q||row.textContent.toLowerCase().includes(q))&&(!sts||row.dataset.sts===sts))?'':'none';
  });
}
function filterQuick(q){
  document.querySelectorAll('#quick-grid .btn').forEach(b=>{b.style.display=b.dataset.n?.includes(q.toLowerCase())!==false?'':'none';});
}
