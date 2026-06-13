// ===== ALL MODALS =====

// ===== ADD ITEM =====
function openAddItemModal(){
  const n=String(DB.inventory.length+1).padStart(3,'0');
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-plus"></i> Add New Item</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>SKU ID</label><input id="ai-sku" value="SKU${n}"/></div>
      <div class="form-group"><label>Barcode</label><input id="ai-bc" placeholder="012345678900"/></div>
    </div>
    <div class="form-group"><label>Item Name</label><input id="ai-nm" placeholder="e.g. Lay's Classic 1oz"/></div>
    <div class="form-row">
      <div class="form-group"><label>Category</label>
        <select id="ai-cat"><option>Snacks</option><option>Beverages</option><option>Candy</option><option>Tobacco</option><option>Misc</option><option>OTC</option></select>
      </div>
      <div class="form-group"><label>Vendor</label><input id="ai-vnd" placeholder="Vendor name"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Cost ($)</label><input id="ai-cst" type="number" step="0.01" value="1.00" oninput="calcAI()"/></div>
      <div class="form-group"><label>Margin %</label><input id="ai-mrg" type="number" value="40" oninput="calcAI()"/></div>
    </div>
    <div class="price-summary" id="ai-calc">
      <div class="price-row"><span>Cost</span><span id="ai-cc">$1.00</span></div>
      <div class="price-row total"><span>Auto sell price</span><span id="ai-sp" style="color:var(--red)">$1.67</span></div>
      <div class="price-row"><span>Profit / unit</span><span id="ai-pp" style="color:var(--green)">$0.67</span></div>
    </div>
    <div class="form-row" style="margin-top:12px">
      <div class="form-group"><label>Initial Stock</label><input id="ai-stk" type="number" value="0"/></div>
      <div class="form-group"><label>Min Stock (reorder)</label><input id="ai-min" type="number" value="20"/></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveNewItem()"><i class="ti ti-check"></i> Add Item</button>
    </div>`);
  calcAI();
}
function calcAI(){
  const cost=parseFloat(document.getElementById('ai-cst')?.value)||0;
  const m=parseFloat(document.getElementById('ai-mrg')?.value)||0;
  const sell=m>=100?cost*2:cost/(1-m/100);
  const s=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
  s('ai-cc',fmtMoney(cost)); s('ai-sp',fmtMoney(sell)); s('ai-pp',fmtMoney(sell-cost));
}
function saveNewItem(){
  const name=document.getElementById('ai-nm')?.value?.trim();
  if(!name){toast('Item name required','error');return;}
  const cost=parseFloat(document.getElementById('ai-cst')?.value)||0;
  const m=parseFloat(document.getElementById('ai-mrg')?.value)||40;
  const sell=m>=100?cost*2:cost/(1-m/100);
  DB.addItem({
    id:document.getElementById('ai-sku')?.value||'SKU000',
    barcode:document.getElementById('ai-bc')?.value||'',
    name, cat:document.getElementById('ai-cat')?.value,
    vendor:document.getElementById('ai-vnd')?.value||'',
    cost, price:Math.round(sell*100)/100,
    stock:parseInt(document.getElementById('ai-stk')?.value)||0,
    minStock:parseInt(document.getElementById('ai-min')?.value)||20,
    unit:'unit',
  });
  closeModal(); toast('Item added!'); showPage('inventory');
}

// ===== EDIT ITEM =====
function openEditItemModal(id){
  const item=DB.inventory.find(i=>i.id===id); if(!item)return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-edit"></i> Edit — ${item.name}</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Name</label><input id="ei-nm" value="${item.name}"/></div>
    <div class="form-row">
      <div class="form-group"><label>Category</label>
        <select id="ei-cat"><option ${item.cat==='Snacks'?'selected':''}>Snacks</option><option ${item.cat==='Beverages'?'selected':''}>Beverages</option><option ${item.cat==='Candy'?'selected':''}>Candy</option><option ${item.cat==='Tobacco'?'selected':''}>Tobacco</option><option ${item.cat==='Misc'?'selected':''}>Misc</option><option ${item.cat==='OTC'?'selected':''}>OTC</option></select>
      </div>
      <div class="form-group"><label>Vendor</label><input id="ei-vnd" value="${item.vendor}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Cost ($)</label><input id="ei-cst" type="number" step="0.01" value="${item.cost}"/></div>
      <div class="form-group"><label>Sell Price ($)</label><input id="ei-prc" type="number" step="0.01" value="${item.price}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Stock</label><input id="ei-stk" type="number" value="${item.stock}"/></div>
      <div class="form-group"><label>Min Stock</label><input id="ei-min" type="number" value="${item.minStock}"/></div>
    </div>
    <div class="form-group"><label>Barcode</label><input id="ei-bc" value="${item.barcode||''}"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveEditItem('${id}')"><i class="ti ti-check"></i> Save</button>
    </div>`);
}
function saveEditItem(id){
  DB.updateItem(id,{
    name:document.getElementById('ei-nm')?.value,
    cat:document.getElementById('ei-cat')?.value,
    vendor:document.getElementById('ei-vnd')?.value,
    cost:parseFloat(document.getElementById('ei-cst')?.value)||0,
    price:parseFloat(document.getElementById('ei-prc')?.value)||0,
    stock:parseInt(document.getElementById('ei-stk')?.value)||0,
    minStock:parseInt(document.getElementById('ei-min')?.value)||0,
    barcode:document.getElementById('ei-bc')?.value||'',
  });
  closeModal(); toast('Item updated!'); showPage('inventory');
}

// ===== ADJUST STOCK =====
function openAdjStockModal(id){
  const item=DB.inventory.find(i=>i.id===id); if(!item)return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-adjustments"></i> Adjust Stock — ${item.name}</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="info-banner blue"><i class="ti ti-info-circle"></i>Current stock: <b>${item.stock} units</b></div>
    <div class="form-group"><label>Type</label>
      <select id="adj-t"><option value="set">Set exact count</option><option value="add">Add (+)</option><option value="remove">Remove (-)</option></select>
    </div>
    <div class="form-group"><label>Quantity</label><input id="adj-q" type="number" value="${item.stock}"/></div>
    <div class="form-group"><label>Reason (optional)</label><input id="adj-r" placeholder="Physical count, damage, theft..."/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveAdj('${id}')"><i class="ti ti-check"></i> Apply</button>
    </div>`);
}
function saveAdj(id){
  const item=DB.inventory.find(i=>i.id===id); if(!item)return;
  const t=document.getElementById('adj-t')?.value;
  const q=parseInt(document.getElementById('adj-q')?.value)||0;
  if(t==='set')item.stock=q;
  if(t==='add')item.stock+=q;
  if(t==='remove')item.stock=Math.max(0,item.stock-q);
  saveDB(); updateAlertDot();
  closeModal(); toast('Stock adjusted!'); showPage('inventory');
}
function confirmDeleteItem(id){
  const item=DB.inventory.find(i=>i.id===id); if(!item)return;
  openModal(`
    <div class="modal-title"><h3 style="color:var(--red)"><i class="ti ti-trash"></i> Delete Item</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <p style="margin-bottom:16px">Delete <b>${item.name}</b>? This cannot be undone.</p>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" onclick="DB.deleteItem('${id}');closeModal();showPage('inventory');toast('Deleted')"><i class="ti ti-trash"></i> Delete</button>
    </div>`);
}

// ===== PRICING CALCULATOR =====
function openPricingModal(){
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-calculator"></i> Price Calculator</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Item</label>
        <select id="pm-sk" onchange="pmLoadItem()">
          <option value="">Custom...</option>
          ${DB.inventory.map(i=>`<option value="${i.id}" data-cost="${i.cost}">${i.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Approved by</label>
        <select id="pm-ap"><option>Manager</option><option>Owner</option></select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Cost ($)</label><input id="pm-cst" type="number" step="0.01" value="1.00" oninput="calcPM()"/></div>
      <div class="form-group"><label>Target Margin %</label><input id="pm-mrg" type="number" value="40" oninput="calcPM()"/></div>
    </div>
    <div class="price-summary">
      <div class="price-row"><span>Cost</span><span id="pm-c">$1.00</span></div>
      <div class="price-row"><span>Margin amount</span><span id="pm-ma" style="color:var(--green)">+$0.67</span></div>
      <div class="price-row total" style="color:var(--red)"><span>Sell price (auto-push to POS)</span><span id="pm-s">$1.67</span></div>
      <div class="price-row"><span>Profit/unit</span><span id="pm-p" style="color:var(--green)">$0.67</span></div>
      <div class="price-row"><span>Profit/case (24)</span><span id="pm-c24" style="color:var(--green)">$16.00</span></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="approvePrice()"><i class="ti ti-check"></i> Approve & Push to POS</button>
    </div>`);
  calcPM();
}
function pmLoadItem(){
  const sel=document.getElementById('pm-sk'); const opt=sel.options[sel.selectedIndex];
  if(opt.dataset.cost){const e=document.getElementById('pm-cst');if(e){e.value=opt.dataset.cost;calcPM();}}
}
function calcPM(){
  const cost=parseFloat(document.getElementById('pm-cst')?.value)||0;
  const m=parseFloat(document.getElementById('pm-mrg')?.value)||0;
  const sell=m>=100?cost*2:cost/(1-m/100); const p=sell-cost;
  const s=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
  s('pm-c',fmtMoney(cost));s('pm-ma','+'+fmtMoney(p));s('pm-s',fmtMoney(sell));s('pm-p',fmtMoney(p));s('pm-c24',fmtMoney(p*24));
}
function approvePrice(){
  const skuId=document.getElementById('pm-sk')?.value;
  const sell=parseFloat(document.getElementById('pm-s')?.textContent?.replace('$',''))||0;
  const cost=parseFloat(document.getElementById('pm-cst')?.value)||0;
  if(skuId){DB.updateItem(skuId,{price:sell,cost});DB.logAI(`Price approved: ${DB.inventory.find(i=>i.id===skuId)?.name} → $${sell}`);saveDB();}
  closeModal(); toast('Price approved & pushed to POS!');
  if(currentPage==='pricing') showPage('pricing');
}
function openEditPriceModal(id){
  const item=DB.inventory.find(i=>i.id===id); if(!item)return;
  const m=Math.round(marginPct(item.price,item.cost));
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-tag"></i> Update Price — ${item.name}</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Cost ($)</label><input id="ep-cst" type="number" step="0.01" value="${item.cost}" oninput="calcEP()"/></div>
      <div class="form-group"><label>Margin %</label><input id="ep-mrg" type="number" value="${m}" oninput="calcEP()"/></div>
    </div>
    <div class="price-summary">
      <div class="price-row total" style="color:var(--red)"><span>New sell price</span><span id="ep-s">${fmtMoney(item.price)}</span></div>
      <div class="price-row"><span>Profit/unit</span><span id="ep-p" style="color:var(--green)">${fmtMoney(item.price-item.cost)}</span></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveEP('${id}')"><i class="ti ti-check"></i> Approve & Push to POS</button>
    </div>`);
}
function calcEP(){
  const cost=parseFloat(document.getElementById('ep-cst')?.value)||0;
  const m=parseFloat(document.getElementById('ep-mrg')?.value)||0;
  const sell=m>=100?cost*2:cost/(1-m/100);
  const s=document.getElementById('ep-s'),p=document.getElementById('ep-p');
  if(s)s.textContent=fmtMoney(sell);if(p)p.textContent=fmtMoney(sell-cost);
}
function saveEP(id){
  const cost=parseFloat(document.getElementById('ep-cst')?.value)||0;
  const m=parseFloat(document.getElementById('ep-mrg')?.value)||0;
  const sell=m>=100?cost*2:cost/(1-m/100);
  DB.updateItem(id,{cost,price:Math.round(sell*100)/100});
  DB.logAI(`Price updated: ${DB.inventory.find(i=>i.id===id)?.name} → $${sell.toFixed(2)}`);
  saveDB();closeModal();toast('Price updated & pushed to POS!');showPage(currentPage);
}

// ===== AI INVOICE → PRICING (manager approval flow) =====
function openAIScanInvoice(){
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-brain"></i> AI Invoice Scanner</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="info-banner blue"><i class="ti ti-info-circle"></i>Paste invoice text. AI extracts vendor, totals, line items, and suggests new prices at 40% margin. ${aiCanAutoApply()?'As owner, AI will auto-apply these changes immediately.':'Suggested prices go to the AI Recommended Actions queue for approval.'}</div>
    <div class="form-group"><label>Invoice Text / Details</label>
      <textarea id="inv-scan-text" rows="6" placeholder="Paste invoice text here...&#10;&#10;Example:&#10;Vendor: SnackCo&#10;Invoice #: INV-2026-050&#10;Date: June 10, 2026&#10;Due: June 24, 2026&#10;Lay's Classic 1oz × 144 @ new cost $0.85&#10;Cheetos × 96 @ new cost $0.78&#10;Total: $202.08"></textarea>
    </div>
    <div id="inv-scan-result"></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-ai" onclick="runAIInvoiceScan()"><i class="ti ti-brain"></i> AI Process Invoice</button>
    </div>`);
}
async function runAIInvoiceScan(){
  const text=document.getElementById('inv-scan-text')?.value?.trim();
  if(!text){toast('Paste invoice text first','error');return;}
  const resultDiv=document.getElementById('inv-scan-result');
  if(resultDiv) resultDiv.innerHTML=`<div class="ai-insight"><i class="ti ti-brain" style="animation:pulse 1s infinite"></i><div><div class="ai-insight-label">AI Reading Invoice…</div>Extracting data and matching to inventory...</div></div>`;
  try{
    const result=await aiProcessInvoiceForPricing(text);
    if(result.error){if(resultDiv)resultDiv.innerHTML=`<div class="info-banner amber"><i class="ti ti-alert-triangle"></i>${result.error}</div>`;return;}

    const autoApply = aiCanAutoApply();

    // Invoice record — always create as an AI action
    if(result.vendor && result.total){
      const invoiceObj = {
        id: result.invoiceNumber || `INV-AI-${Date.now()}`,
        vendor: result.vendor, date: result.date||'2026-06-10', due: result.dueDate||'2026-06-24',
        total: result.total, status:'pending',
        notes:`Scanned by AI (${Math.round((result.confidence||0.9)*100)}% confidence)`,
      };
      pushAIAction({
        type:'invoice',
        title:`Invoice from ${result.vendor}`,
        detail:`Total ${fmtMoney(result.total)}, due ${invoiceObj.due}. ${autoApply?'Added to Invoice Tracking automatically.':'Awaiting approval to add to Invoice Tracking.'}`,
        payload:{kind:'addInvoice',invoice:invoiceObj},
      });
    }

    // Price changes — owner: auto-apply via AI action; manager/vendor: pendingPrices queue (existing approval UI on Pricing page)
    let ppCount=0;
    (result.priceChanges||[]).forEach(pc=>{
      ppCount++;
      if(autoApply){
        pushAIAction({
          type:'price',
          title:`Reprice ${pc.itemName}`,
          detail:`Cost ${fmtMoney(pc.oldCost)} → ${fmtMoney(pc.newCost)}. Price ${fmtMoney(pc.oldPrice)} → ${fmtMoney(pc.suggestedPrice)} (${pc.margin}% margin). From invoice ${result.invoiceNumber||'AI scan'}.`,
          payload:{kind:'updatePrice',skuId:pc.skuId,cost:pc.newCost,price:pc.suggestedPrice},
        });
      } else {
        DB.addPendingPrice({
          id:`PP${Date.now()}${ppCount}`, skuId:pc.skuId, itemName:pc.itemName,
          oldCost:pc.oldCost, newCost:pc.newCost, oldPrice:pc.oldPrice, suggestedPrice:pc.suggestedPrice,
          margin:pc.margin, source:`Invoice ${result.invoiceNumber||'AI scan'} (${result.vendor})`, status:'pending',
        });
      }
    });
    saveDB(); updateAlertDot(); refreshAICards();

    if(resultDiv) resultDiv.innerHTML=`<div class="info-banner green"><i class="ti ti-check"></i>
      <div><b>Invoice processed!</b> ${result.vendor} · ${fmtMoney(result.total)}.
      ${ppCount>0?(autoApply?`${ppCount} price update${ppCount>1?'s':''} auto-applied and pushed to POS.`:`${ppCount} price change${ppCount>1?'s':''} sent for approval.`):'No price changes detected.'}
      See the AI Command Center on your Dashboard.</div>
    </div>`;
    setTimeout(()=>{closeModal();showPage('dashboard');},1800);
  }catch(e){
    if(resultDiv)resultDiv.innerHTML=`<div class="info-banner amber"><i class="ti ti-alert-triangle"></i>AI processing failed. Check connection and try again.</div>`;
  }
}

// ===== RESOLVE PENDING PRICE =====
function resolvePending(id,approved){
  const pp=DB.pendingPrices.find(p=>p.id===id);
  DB.resolvePendingPrice(id,approved);
  updateAlertDot();
  toast(approved?`Price approved: ${pp?.itemName} → ${fmtMoney(pp?.suggestedPrice)}`:`Price change rejected: ${pp?.itemName}`, approved?'success':'info');
  showPage(currentPage);
}

// ===== INVOICES =====
function openNewInvoiceModal(){
  const vendors=[...new Set(DB.inventory.map(i=>i.vendor))].sort();
  const id=`INV-2026-${String(DB.invoices.length+1).padStart(3,'0')}`;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-file-invoice"></i> New Invoice</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Invoice #</label><input id="ni-id" value="${id}"/></div>
      <div class="form-group"><label>Vendor</label><select id="ni-v"><option value="">Select...</option>${vendors.map(v=>`<option>${v}</option>`).join('')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Invoice Date</label><input id="ni-d" type="date" value="2026-06-10"/></div>
      <div class="form-group"><label>Due Date</label><input id="ni-due" type="date" value="2026-06-24"/></div>
    </div>
    <div class="form-group"><label>Total Amount ($)</label><input id="ni-t" type="number" step="0.01" placeholder="0.00"/></div>
    <div class="form-group"><label>Notes</label><input id="ni-n" placeholder="Payment terms, notes..."/></div>
    <div class="form-group"><label>Status</label><select id="ni-s"><option value="pending">Pending</option><option value="paid">Paid</option></select></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveInvoice()"><i class="ti ti-check"></i> Add Invoice</button>
    </div>`);
}
function saveInvoice(){
  const vendor=document.getElementById('ni-v')?.value;
  const total=parseFloat(document.getElementById('ni-t')?.value)||0;
  if(!vendor){toast('Select vendor','error');return;}
  if(!total){toast('Enter total','error');return;}
  DB.addInvoice({id:document.getElementById('ni-id')?.value,vendor,date:document.getElementById('ni-d')?.value,due:document.getElementById('ni-due')?.value,total,status:document.getElementById('ni-s')?.value,notes:document.getElementById('ni-n')?.value||''});
  closeModal(); toast('Invoice added!'); showPage('invoices');
}
function viewInvoiceDetail(id){
  const inv=DB.invoices.find(i=>i.id===id); if(!inv)return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-file-invoice"></i> ${inv.id}</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="price-summary">
      <div class="price-row"><span>Vendor</span><span style="font-weight:700">${inv.vendor}</span></div>
      <div class="price-row"><span>Invoice Date</span><span>${inv.date}</span></div>
      <div class="price-row"><span>Due Date</span><span style="color:${inv.status==='overdue'?'var(--red)':'var(--gray-800)'}">${inv.due}</span></div>
      <div class="price-row total"><span>Total</span><span>${fmtMoney(inv.total)}</span></div>
      <div class="price-row"><span>Status</span><span>${badgeStatus(inv.status)}</span></div>
      ${inv.notes?`<div class="price-row"><span>Notes</span><span>${inv.notes}</span></div>`:''}
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Close</button>
      ${inv.status!=='paid'?`<button class="btn btn-primary" onclick="markInvoicePaid('${inv.id}');closeModal()"><i class="ti ti-check"></i> Mark Paid</button>`:''}
    </div>`);
}

// ===== FUEL =====
function openFuelModal(preKey){
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-gas-station"></i> Log Fuel Delivery</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Fuel Type</label>
      <select id="fd-t">
        <option value="unleaded" ${preKey==='unleaded'?'selected':''}>Regular 87</option>
        <option value="premium" ${preKey==='premium'?'selected':''}>Premium 93</option>
        <option value="diesel" ${preKey==='diesel'?'selected':''}>Diesel</option>
      </select>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Gallons Delivered</label><input id="fd-g" type="number" placeholder="5000"/></div>
      <div class="form-group"><label>Cost/Gallon ($)</label><input id="fd-c" type="number" step="0.001" placeholder="3.250"/></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveFuelDelivery()"><i class="ti ti-check"></i> Log</button>
    </div>`);
}
function saveFuelDelivery(){
  const key=document.getElementById('fd-t')?.value;
  const gallons=parseInt(document.getElementById('fd-g')?.value)||0;
  const cpg=parseFloat(document.getElementById('fd-c')?.value)||0;
  if(!gallons){toast('Enter gallons','error');return;}
  const f=DB.fuel[key]; f.gallons=Math.min(f.capacity,f.gallons+gallons);
  f.deliveries=f.deliveries||[]; f.deliveries.push({date:'2026-06-10',gallons,cpg});
  DB.logAI(`Fuel delivery: ${f.label} +${gallons.toLocaleString()} gal`);
  saveDB();closeModal();toast(`${gallons.toLocaleString()} gallons logged!`);showPage('fuel');
}
function openFuelPriceModal(key){
  const f=DB.fuel[key];
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-tag"></i> Update Price — ${f.label}</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>New Price/Gallon ($)</label><input id="fp-p" type="number" step="0.001" value="${f.price}"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveFuelPrice('${key}')"><i class="ti ti-check"></i> Update</button>
    </div>`);
}
function saveFuelPrice(key){
  const p=parseFloat(document.getElementById('fp-p')?.value)||0;
  if(!p){toast('Enter price','error');return;}
  DB.fuel[key].price=p;
  DB.logAI(`Fuel price updated: ${DB.fuel[key].label} → $${p}/gal`);
  saveDB();closeModal();toast('Fuel price updated!');showPage('fuel');
}

// ===== DELIVERY =====
function openLogDeliveryModal(){
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-truck"></i> Log Vendor Delivery</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Item</label>
      <select id="ld-sk" onchange="ldLoad()">
        <option value="">Select item...</option>
        ${DB.inventory.map(i=>`<option value="${i.id}" data-v="${i.vendor}" data-n="${i.name}">${i.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Vendor</label><input id="ld-v" placeholder="Vendor name"/></div>
      <div class="form-group"><label>Units Brought</label><input id="ld-q" type="number" placeholder="48"/></div>
    </div>
    <div class="info-banner green"><i class="ti ti-info-circle"></i>Stock will be updated automatically.</div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveDelivery()"><i class="ti ti-check"></i> Log Delivery</button>
    </div>`);
}
function ldLoad(){
  const sel=document.getElementById('ld-sk'),opt=sel.options[sel.selectedIndex];
  const v=document.getElementById('ld-v');if(v&&opt.dataset.v)v.value=opt.dataset.v;
}
function saveDelivery(){
  const skuId=document.getElementById('ld-sk')?.value;
  const q=parseInt(document.getElementById('ld-q')?.value)||0;
  const vendor=document.getElementById('ld-v')?.value?.trim();
  if(!skuId){toast('Select item','error');return;}
  if(!q){toast('Enter quantity','error');return;}
  const item=DB.inventory.find(i=>i.id===skuId);
  DB.logDelivery({vendor,item:item?.name||'',skuId,brought:q,sold:0,date:'2026-06-10'});
  DB.logAI(`Delivery logged: ${item?.name} +${q} units from ${vendor}`);
  updateAlertDot();closeModal();toast(`Delivery logged! +${q} units`);showPage('vendor-deliveries');
}

// ===== REORDER =====
function openReorderModal(id){
  const item=DB.inventory.find(i=>i.id===id); if(!item)return;
  const sugQty=item.minStock*3;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-truck"></i> Reorder — ${item.name}</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="price-summary" style="margin-bottom:14px">
      <div class="price-row"><span>Current stock</span><span style="color:var(--red);font-weight:700">${item.stock} units</span></div>
      <div class="price-row"><span>Minimum stock</span><span>${item.minStock} units</span></div>
      <div class="price-row"><span>AI suggested qty</span><span style="color:var(--green);font-weight:700">${sugQty} units</span></div>
      <div class="price-row"><span>Vendor</span><span>${item.vendor}</span></div>
      <div class="price-row total"><span>Est. cost</span><span>${fmtMoney(sugQty*item.cost)}</span></div>
    </div>
    <div class="form-group"><label>Order Quantity</label><input id="ro-q" type="number" value="${sugQty}"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="sendReorder('${id}')"><i class="ti ti-send"></i> Send Reorder to ${item.vendor}</button>
    </div>`);
}
function sendReorder(id){
  const item=DB.inventory.find(i=>i.id===id);
  const qty=parseInt(document.getElementById('ro-q')?.value)||0;
  DB.logAI(`Reorder sent: ${item?.name} × ${qty} to ${item?.vendor}`);
  saveDB();closeModal();toast(`Reorder sent to ${item?.vendor} for ${qty} units!`);
}

// ===== LEDGER ENTRY (HISAB) =====
function openLedgerEntryModal(){
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-receipt-2"></i> Add Ledger Entry</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Date</label><input id="le-date" type="date" value="2026-06-10"/></div>
      <div class="form-group"><label>Type</label><select id="le-type" onchange="leUpdateCats()"><option value="income">Income</option><option value="expense">Expense</option></select></div>
    </div>
    <div class="form-group"><label>Category</label>
      <select id="le-cat">
        <option>Sales</option><option>Fuel</option><option>Other Income</option>
      </select>
    </div>
    <div class="form-group"><label>Description</label><input id="le-desc" placeholder="e.g. Daily POS sales, vendor restock..."/></div>
    <div class="form-group"><label>Amount ($)</label><input id="le-amt" type="number" step="0.01" placeholder="0.00"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveLedgerEntry()"><i class="ti ti-check"></i> Add Entry</button>
    </div>`);
}
function leUpdateCats(){
  const type=document.getElementById('le-type').value;
  const sel=document.getElementById('le-cat');
  const cats = type==='income' ? ['Sales','Fuel','Other Income'] : ['Inventory','Fuel','Utilities','Payroll','Rent','Maintenance','Other Expense'];
  sel.innerHTML = cats.map(c=>`<option>${c}</option>`).join('');
}
function saveLedgerEntry(){
  const date=document.getElementById('le-date')?.value;
  const type=document.getElementById('le-type')?.value;
  const category=document.getElementById('le-cat')?.value;
  const desc=document.getElementById('le-desc')?.value?.trim();
  const amount=parseFloat(document.getElementById('le-amt')?.value)||0;
  if(!desc){toast('Enter description','error');return;}
  if(!amount){toast('Enter amount','error');return;}
  DB.addLedgerEntry({date,type,category,desc,amount});
  closeModal(); toast('Ledger entry added!'); showPage('hisab');
}
