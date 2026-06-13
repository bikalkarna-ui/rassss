// ===== RA SOLUTION — AI ENGINE =====
const AI_MODEL = 'claude-sonnet-4-20250514';

async function callClaude(systemPrompt, userMsg, maxTokens=1000) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      // 'x-api-key': 'YOUR_ANTHROPIC_API_KEY_HERE',
      // 'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: maxTokens, system: systemPrompt, messages:[{role:'user',content:userMsg}] })
  });
  const data = await res.json();
  if(data.error) throw new Error(data.error.message);
  return data.content.map(c=>c.text||'').join('');
}

// ===== BARCODE SCAN =====
async function aiScanBarcode(barcodeValue) {
  const invJSON = JSON.stringify(DB.inventory.map(i=>({id:i.id,name:i.name,barcode:i.barcode,price:i.price,cost:i.cost,stock:i.stock,cat:i.cat})));
  const prompt = `Scanned barcode: "${barcodeValue}". Inventory: ${invJSON}
Match it. Respond ONLY JSON: {"found":true,"id":"SKU001","name":"...","price":1.25,"cost":0.75,"stock":50,"message":"..."} or {"found":false,"message":"..."}`;
  try{
    const raw=await callClaude('Store AI. JSON only.',prompt,400);
    return JSON.parse(raw.replace(/```json|```/g,'').trim());
  }catch(e){
    const item=DB.inventory.find(i=>i.barcode===barcodeValue);
    if(item) return {found:true,...item,message:`Found: ${item.name}`};
    return {found:false,message:'Barcode not in system.'};
  }
}

// ===== INVOICE → PRICING (with manager approval) =====
async function aiProcessInvoiceForPricing(rawText) {
  const invJSON = JSON.stringify(DB.inventory.map(i=>({id:i.id,name:i.name,cost:i.cost,price:i.price})));
  const prompt = `You are processing a vendor invoice for a convenience store to update inventory pricing.

Invoice text: ${rawText}

Current inventory (for matching): ${invJSON}

Extract invoice details AND for each line item, match it to an existing SKU (fuzzy match by name) and calculate a suggested new sell price using a 40% margin on the new cost (unless line item clearly states a different margin).

Respond ONLY with JSON:
{
  "vendor": "Vendor Name",
  "invoiceNumber": "INV-XXX",
  "date": "2026-06-10",
  "dueDate": "2026-06-24",
  "total": 0.00,
  "priceChanges": [
    {"skuId":"SKU006","itemName":"Item Name","oldCost":0.90,"newCost":1.05,"oldPrice":2.19,"suggestedPrice":2.59,"margin":40}
  ],
  "confidence": 0.9
}
If a line item doesn't match any SKU, omit it from priceChanges. If you can't read the invoice, return {"error":"reason"}.`;

  try{
    const raw=await callClaude('Invoice processing AI for retail pricing. JSON only.',prompt,800);
    return JSON.parse(raw.replace(/```json|```/g,'').trim());
  }catch(e){
    return {error:'Could not process invoice. Try again or enter manually.'};
  }
}

// ===== WEEKLY AI PURCHASE RECOMMENDATION =====
async function aiWeeklyRecommendation() {
  const data = DB.inventory.map(i=>({
    id:i.id, name:i.name, stock:i.stock, minStock:i.minStock, cost:i.cost, price:i.price, vendor:i.vendor,
    weeklySales: DB.weeklyHistory[i.id]||[0,0,0,0,0,0,0],
    weeklyTotal: DB.weeklyTotalForSku(i.id),
  }));
  const prompt = `You are an AI inventory purchasing assistant for a convenience store. Analyze last 7 days of sales per item and recommend what to order for next week and how much.

Items: ${JSON.stringify(data)}

For each item that should be reordered this week (based on sales velocity vs current stock — order enough to cover ~2 weeks of sales, accounting for current stock), respond ONLY with JSON array:
[
  {"skuId":"SKU001","name":"Item Name","weeklyAvgSold":40,"currentStock":142,"recommendedOrderQty":80,"vendor":"VendorName","priority":"high/medium/low","reasoning":"short reason"}
]
Only include items that genuinely need ordering. Sort by priority (high first).`;

  try{
    const raw=await callClaude('Inventory purchasing AI. JSON array only.',prompt,1000);
    return JSON.parse(raw.replace(/```json|```/g,'').trim());
  }catch(e){
    // local fallback
    return data.filter(d=>{
      const weeklyAvg=d.weeklyTotal/7;
      const weeksOfStock=d.stock/(weeklyAvg||1);
      return weeksOfStock<2;
    }).map(d=>{
      const weeklyAvg=Math.round(d.weeklyTotal/7);
      const target=Math.round(weeklyAvg*14);
      return {skuId:d.id,name:d.name,weeklyAvgSold:weeklyAvg,currentStock:d.stock,
        recommendedOrderQty:Math.max(0,target-d.stock),vendor:d.vendor,
        priority: d.stock<=d.minStock?'high':'medium',
        reasoning:`Selling ~${weeklyAvg}/day, current stock covers ~${(d.stock/(weeklyAvg||1)).toFixed(1)} days.`};
    }).sort((a,b)=> (a.priority==='high'?0:1)-(b.priority==='high'?0:1));
  }
}

// ===== REORDER ANALYSIS (alerts) =====
async function aiReorderAnalysis() {
  const lowItems = DB.lowStock;
  const topItems = DB.topItems.slice(0,10);
  const prompt = `Low stock items: ${JSON.stringify(lowItems.map(i=>({name:i.name,stock:i.stock,min:i.minStock,vendor:i.vendor,id:i.id})))}
Top sellers today: ${JSON.stringify(topItems.map(i=>({name:i.name,qty:i.qty})))}

Respond ONLY JSON array: [{"item":"Name","skuId":"SKU001","vendor":"Vendor","urgency":"critical/high/medium","recommendedQty":48,"reasoning":"why"}]`;
  try{
    const raw=await callClaude('Inventory AI. JSON array only.',prompt,600);
    return JSON.parse(raw.replace(/```json|```/g,'').trim());
  }catch(e){
    return DB.lowStock.map(i=>({item:i.name,skuId:i.id,vendor:i.vendor,urgency:'high',recommendedQty:i.minStock*3,reasoning:`Stock at ${i.stock}, below minimum ${i.minStock}.`}));
  }
}

// ===== AI CHAT =====
async function aiChat(userMessage) {
  const context = `You are the RA SOLUTION assistant for "${DB.store.name}", a convenience store management system.

Today: revenue $${DB.todayTotals.rev.toFixed(2)}, profit $${DB.todayTotals.profit.toFixed(2)}
Low stock: ${DB.lowStock.length} items (${DB.lowStock.map(i=>i.name).join(', ')||'none'})
Overdue invoices: ${DB.invoices.filter(i=>i.status==='overdue').length} ($${DB.invoices.filter(i=>i.status==='overdue').reduce((s,i)=>s+i.total,0).toFixed(2)})
Top seller: ${DB.topItems[0]?.name||'none'} (${DB.topItems[0]?.qty||0} units)
Pending price approvals: ${DB.pendingPrices.length}
This month income: $${DB.monthTotals.income.toFixed(2)}, expenses: $${DB.monthTotals.expense.toFixed(2)}, net: $${DB.monthTotals.net.toFixed(2)}

Full inventory: ${JSON.stringify(DB.inventory.map(i=>({id:i.id,name:i.name,stock:i.stock,price:i.price,cost:i.cost,minStock:i.minStock})))}

Be concise, specific, professional. When recommending a price change, end with: [ACTION:{"type":"updatePrice","skuId":"SKU001","price":1.49}]`;
  return await callClaude(context, userMessage, 600);
}

// ===== DAILY INSIGHT =====
async function aiDailyInsight() {
  const t = DB.todayTotals;
  const prompt = `Store: ${DB.store.name}
Revenue: $${t.rev.toFixed(2)}, Profit: $${t.profit.toFixed(2)} (${t.rev>0?Math.round(t.profit/t.rev*100):0}% margin)
Low stock: ${DB.lowStock.map(i=>i.name+' ('+i.stock+' left)').join(', ')||'none'}
Top seller: ${DB.topItems[0]?.name} (${DB.topItems[0]?.qty} units)
Overdue invoices: $${DB.invoices.filter(i=>i.status==='overdue').reduce((s,i)=>s+i.total,0).toFixed(2)}
Pending price approvals: ${DB.pendingPrices.length}

Write a 1-2 sentence executive summary and single most important action for the owner today. Direct, specific, no fluff.`;
  try{ return await callClaude('Sharp retail business analyst. Concise.',prompt,200); }
  catch(e){ return `Today's revenue is $${t.rev.toFixed(2)} with ${t.rev>0?(t.profit/t.rev*100).toFixed(0):0}% margin. ${DB.lowStock.length>0?`Urgent: reorder ${DB.lowStock[0].name} — only ${DB.lowStock[0].stock} left.`:'Inventory levels look healthy.'}`; }
}

function parseAndExecuteAIAction(responseText) {
  const m = responseText.match(/\[ACTION:(\{.*?\})\]/);
  if(!m) return null;
  try{
    const action=JSON.parse(m[1]);
    if(action.type==='updatePrice'&&action.skuId&&action.price){
      DB.updateItem(action.skuId,{price:action.price});
      DB.logAI(`AI updated price of ${DB.inventory.find(i=>i.id===action.skuId)?.name} to $${action.price}`);
      return {executed:true,message:`Price updated to $${action.price}`};
    }
  }catch(e){}
  return null;
}
