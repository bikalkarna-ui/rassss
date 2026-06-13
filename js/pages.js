// ===== PAGE RENDERERS =====
const pageRenderers = {

dashboard(){
  const t=DB.todayTotals, low=DB.lowStock, top=DB.topItems;
  const overdue=DB.invoices.filter(i=>i.status==='overdue');
  const pending=DB.pendingPrices;
  const pendingActions=DB.aiActions.filter(a=>a.status==='pending');
  const recentActions=DB.aiActions.slice(0,8);
  return `
  <div class="page-header">
    <div><h2><i class="ti ti-brain" style="color:var(--red)"></i> AI Command Center</div><div class="page-sub">${DB.store.name} · ${new Date().toDateString()} · ${currentUser.role==='owner'?'AI is auto-managing pricing, stock & invoices for you':'AI prepares changes — you approve them below'}</div></div>
    <div class="page-actions"><button class="btn btn-ai" onclick="runFullAIScan()"><i class="ti ti-brain"></i> Run Full AI Scan</button></div>
  </div>

  <div id="ai-insight-box"></div>

  ${pending.length?`<div class="alert-card warning">
    <i class="ti ti-tag"></i>
    <div style="flex:1"><div style="font-weight:700">${pending.length} price ${pending.length===1?'change':'changes'} awaiting approval</div>
    <div style="font-size:12px">From invoice uploads — review before they apply to POS</div></div>
    <button class="btn btn-sm btn-primary" onclick="showPage('pricing')"><i class="ti ti-arrow-right"></i> Review</button>
  </div>`:''}

  <div class="stats-grid">
    <div class="stat-card green"><div class="stat-label">Today's Revenue</div><div class="stat-value">${fmtMoney(t.rev)}</div><div class="stat-sub">${t.txCount} transactions · ${t.units} units</div></div>
    <div class="stat-card green"><div class="stat-label">Today's Profit</div><div class="stat-value">${fmtMoney(t.profit)}</div><div class="stat-sub">Margin ${fmtPct(t.rev>0?t.profit/t.rev*100:0)}</div></div>
    <div class="stat-card ${low.length>0?'red':''}"><div class="stat-label">Low Stock Alerts</div><div class="stat-value">${low.length}</div><div class="stat-sub">${low.length>0?low.slice(0,2).map(i=>i.name).join(', '):'All items stocked'}</div></div>
    <div class="stat-card ${overdue.length>0?'amber':''}"><div class="stat-label">Overdue Invoices</div><div class="stat-value">${overdue.length}</div><div class="stat-sub">${fmtMoney(overdue.reduce((s,i)=>s+i.total,0))} past due</div></div>
  </div>

  <!-- AI ACTION CARDS -->
  <div class="panel" style="border-left:4px solid var(--red)">
    <div class="panel-header">
      <div class="panel-title"><i class="ti ti-bolt" style="color:var(--red)"></i> AI Recommended Actions ${pendingActions.length?`<span class="badge badge-red">${pendingActions.length} pending</span>`:''}</div>
    </div>
    <div id="ai-action-cards">${renderAIActionCards()}</div>
  </div>

  <div class="panel-2">
    <div class="panel">
      <div class="panel-header"><div class="panel-title"><i class="ti ti-trophy" style="color:var(--amber)"></i>Top Sellers Today</div></div>
      <table><thead><tr><th>#</th><th>Item</th><th>Units</th><th>Revenue</th></tr></thead><tbody>
      ${top.slice(0,6).map((item,i)=>`<tr>
        <td><span class="badge badge-red">${i+1}</span></td>
        <td style="font-weight:600">${item.name}</td><td>${item.qty}</td>
        <td style="color:var(--green);font-weight:600">${fmtMoney(item.rev)}</td>
      </tr>`).join('')}
      </tbody></table>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title"><i class="ti ti-gas-station" style="color:var(--blue)"></i>Fuel Levels</div><button class="btn btn-sm" onclick="showPage('fuel')">Manage</button></div>
      ${Object.entries(DB.fuel).map(([k,f])=>{
        const pct=Math.round(f.gallons/f.capacity*100);
        const color=pct<25?'var(--red)':pct<50?'var(--amber)':'var(--green)';
        return `<div class="fuel-bar-wrap">
          <div class="fuel-bar-header"><span style="font-weight:600">${f.label}</span><span style="color:var(--gray-400)">${f.gallons.toLocaleString()} / ${f.capacity.toLocaleString()} gal · ${fmtMoney(f.price)}/gal</span></div>
          <div class="progress prog-md"><div class="prog-bar" style="width:${pct}%;background:${color}"></div></div>
          ${pct<25?`<div style="font-size:11px;color:var(--red);margin-top:3px"><i class="ti ti-alert-triangle"></i> Critical — schedule refill</div>`:''}
        </div>`;
      }).join('')}
    </div>
  </div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-clock"></i>Recent Transactions</div><button class="btn btn-sm" onclick="showPage('reports')">Full Report</button></div>
    <div class="table-wrap"><table><thead><tr><th>Time</th><th>Items</th><th>Revenue</th><th>Profit</th><th>Cashier</th><th>Method</th></tr></thead><tbody>
    ${[...DB.sales].reverse().slice(0,6).map(tx=>{
      const rev=tx.items.reduce((s,i)=>s+i.price*i.qty,0), prf=tx.items.reduce((s,i)=>s+(i.price-i.cost)*i.qty,0);
      return `<tr><td style="color:var(--gray-400)">${tx.time}</td>
        <td>${tx.items.map(i=>`<span class="badge badge-gray" style="margin:1px">${i.name} ×${i.qty}</span>`).join('')}</td>
        <td style="font-weight:700">${fmtMoney(rev)}</td><td style="color:var(--green)">${fmtMoney(prf)}</td>
        <td>${tx.cashier}</td><td><span class="badge ${tx.method==='card'?'badge-blue':'badge-gray'}">${tx.method}</span></td>
      </tr>`;
    }).join('')}
    </tbody></table></div>
  </div>

  <!-- LIVE AI FEED -->
  <div class="panel">
    <div class="panel-header">
      <div class="panel-title"><i class="ti ti-activity" style="color:var(--red)"></i> Live AI Activity Feed</div>
      <button class="btn btn-sm" onclick="showPage('ai-log')">Full Log</button>
    </div>
    <div id="ai-live-feed">${renderAILiveFeed()}</div>
  </div>`;
},


reports(){
  const t=DB.todayTotals, top=DB.topItems;
  return `
  <div class="page-header"><h2>Daily Reports</h2>
    <div class="page-actions">
      <button class="btn" onclick="exportSalesCSV()"><i class="ti ti-download"></i> Export CSV</button>
      <button class="btn" onclick="window.print()"><i class="ti ti-printer"></i> Print</button>
    </div>
  </div>
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-label">Opening Float</div><div class="stat-value">$200.00</div></div>
    <div class="stat-card green"><div class="stat-label">Total Revenue</div><div class="stat-value">${fmtMoney(t.rev)}</div></div>
    <div class="stat-card green"><div class="stat-label">Gross Profit</div><div class="stat-value">${fmtMoney(t.profit)}</div><div class="stat-sub">${fmtPct(t.rev>0?t.profit/t.rev*100:0)} margin</div></div>
    <div class="stat-card"><div class="stat-label">Units Sold</div><div class="stat-value">${t.units}</div><div class="stat-sub">${t.txCount} transactions</div></div>
  </div>
  <div class="tabs">
    <button class="tab-btn rep-btn active" id="tb-live" onclick="switchTab('live','rep')">Live Sales</button>
    <button class="tab-btn rep-btn" id="tb-top" onclick="switchTab('top','rep')">Top Items</button>
    <button class="tab-btn rep-btn" id="tb-close" onclick="switchTab('close','rep')">Closing</button>
    <button class="tab-btn rep-btn" id="tb-cashier" onclick="switchTab('cashier','rep')">By Cashier</button>
  </div>
  <div class="tab-pane rep-pane active" id="tp-live">
    <div class="panel"><div class="panel-header"><div class="panel-title">Today's Transactions</div><span class="badge badge-green"><i class="ti ti-circle-filled" style="font-size:8px"></i>Live</span></div>
    <div class="table-wrap"><table><thead><tr><th>Time</th><th>ID</th><th>Items</th><th>Revenue</th><th>Profit</th><th>Cashier</th><th>Method</th></tr></thead><tbody>
    ${[...DB.sales].reverse().map(tx=>{
      const rev=tx.items.reduce((s,i)=>s+i.price*i.qty,0), prf=tx.items.reduce((s,i)=>s+(i.price-i.cost)*i.qty,0);
      return `<tr><td style="color:var(--gray-400)">${tx.time}</td>
        <td style="font-family:monospace;color:var(--red);font-size:12px">${tx.id}</td>
        <td>${tx.items.map(i=>`<span class="badge badge-gray" style="margin:1px">${i.name} ×${i.qty}</span>`).join('')}</td>
        <td style="font-weight:700">${fmtMoney(rev)}</td><td style="color:var(--green)">${fmtMoney(prf)}</td>
        <td>${tx.cashier}</td><td><span class="badge ${tx.method==='card'?'badge-blue':'badge-gray'}">${tx.method}</span></td>
      </tr>`;
    }).join('')}
    </tbody></table></div></div>
  </div>
  <div class="tab-pane rep-pane" id="tp-top">
    <div class="panel"><div class="panel-header"><div class="panel-title">Best Sellers — Which Item Sold the Most</div></div>
    <table><thead><tr><th>Rank</th><th>Item</th><th>Units</th><th>Revenue</th><th>Profit</th><th>Margin</th></tr></thead><tbody>
    ${top.map((item,i)=>`<tr>
      <td><span class="badge badge-red">#${i+1}</span></td>
      <td style="font-weight:700">${item.name}</td><td>${item.qty}</td>
      <td>${fmtMoney(item.rev)}</td><td style="color:var(--green)">${fmtMoney(item.profit)}</td>
      <td><span class="badge ${item.rev>0&&item.profit/item.rev>=.35?'badge-green':'badge-amber'}">${fmtPct(item.rev>0?item.profit/item.rev*100:0)}</span></td>
    </tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="tab-pane rep-pane" id="tp-close">
    <div class="panel"><div class="panel-header"><div class="panel-title">Closing Summary</div>
    ${currentUser.role==='manager'?`<button class="btn btn-primary btn-sm" onclick="toast('Report sent to owner!')"><i class="ti ti-send"></i> Send to Owner</button>`:''}
    </div>
    <div class="price-summary">
      <div class="price-row"><span>Opening float</span><span>$200.00</span></div>
      <div class="price-row"><span>Cash sales (est. 60%)</span><span>${fmtMoney(t.rev*.6)}</span></div>
      <div class="price-row"><span>Card sales (est. 40%)</span><span>${fmtMoney(t.rev*.4)}</span></div>
      <div class="price-row"><span>Transactions</span><span>${t.txCount}</span></div>
      <div class="price-row total"><span>Expected closing cash</span><span>${fmtMoney(200+t.rev*.6)}</span></div>
      <div class="price-row"><span style="color:var(--green)">Gross profit</span><span style="color:var(--green)">${fmtMoney(t.profit)}</span></div>
    </div></div>
  </div>
  <div class="tab-pane rep-pane" id="tp-cashier">
    <div class="panel">${(()=>{
      const m={};
      DB.sales.forEach(tx=>{if(!m[tx.cashier])m[tx.cashier]={t:0,r:0,p:0,u:0};const c=m[tx.cashier];c.t++;tx.items.forEach(i=>{c.r+=i.price*i.qty;c.p+=(i.price-i.cost)*i.qty;c.u+=i.qty;});});
      return `<table><thead><tr><th>Cashier</th><th>Transactions</th><th>Units</th><th>Revenue</th><th>Profit</th></tr></thead><tbody>
      ${Object.entries(m).map(([name,d])=>`<tr><td style="font-weight:700">${name}</td><td>${d.t}</td><td>${d.u}</td><td>${fmtMoney(d.r)}</td><td style="color:var(--green)">${fmtMoney(d.p)}</td></tr>`).join('')}
      </tbody></table>`;
    })()}</div>
  </div>`;
},

// ===== MONTHLY HISAB (LEDGER) =====
hisab(){
  const m=DB.monthTotals;
  const byCategory={};
  DB.ledger.forEach(l=>{
    const key=`${l.type}_${l.category}`;
    if(!byCategory[key])byCategory[key]={type:l.type,category:l.category,total:0,count:0};
    byCategory[key].total+=l.amount; byCategory[key].count++;
  });
  return `
  <div class="page-header"><h2>Monthly Hisab</h2>
    <div class="page-actions">
      <button class="btn btn-primary" onclick="openLedgerEntryModal()"><i class="ti ti-plus"></i> Add Entry</button>
      <button class="btn" onclick="exportLedgerCSV()"><i class="ti ti-download"></i> Export</button>
      <button class="btn" onclick="window.print()"><i class="ti ti-printer"></i> Print</button>
    </div>
  </div>
  <div class="page-sub" style="margin-top:-14px;margin-bottom:18px">June 2026 · Complete income & expense ledger</div>

  <div class="stats-grid">
    <div class="stat-card green"><div class="stat-label">Total Income</div><div class="stat-value">${fmtMoney(m.income)}</div></div>
    <div class="stat-card red"><div class="stat-label">Total Expenses</div><div class="stat-value">${fmtMoney(m.expense)}</div></div>
    <div class="stat-card ${m.net>=0?'green':'red'}"><div class="stat-label">Net Profit (Hisab)</div><div class="stat-value">${fmtMoney(m.net)}</div><div class="stat-sub">${m.income>0?fmtPct(m.net/m.income*100):0} margin</div></div>
    <div class="stat-card"><div class="stat-label">Entries</div><div class="stat-value">${DB.ledger.length}</div></div>
  </div>

  <div class="panel-2">
    <div class="panel">
      <div class="panel-header"><div class="panel-title" style="color:var(--green)"><i class="ti ti-arrow-down-left"></i> Income by Category</div></div>
      ${Object.values(byCategory).filter(c=>c.type==='income').map(c=>`
        <div class="ledger-row income"><span>${c.category} <span style="color:var(--gray-400);font-size:11px">(${c.count})</span></span><span style="font-weight:700">${fmtMoney(c.total)}</span></div>
      `).join('')}
      <div class="ledger-row total"><span>Total Income</span><span style="color:var(--green)">${fmtMoney(m.income)}</span></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title" style="color:var(--red)"><i class="ti ti-arrow-up-right"></i> Expenses by Category</div></div>
      ${Object.values(byCategory).filter(c=>c.type==='expense').map(c=>`
        <div class="ledger-row expense"><span>${c.category} <span style="color:var(--gray-400);font-size:11px">(${c.count})</span></span><span style="font-weight:700">${fmtMoney(c.total)}</span></div>
      `).join('')}
      <div class="ledger-row total"><span>Total Expenses</span><span style="color:var(--red)">${fmtMoney(m.expense)}</span></div>
    </div>
  </div>

  <div class="panel" style="border-left:4px solid ${m.net>=0?'var(--green)':'var(--red)'}">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-calculator"></i> Bottom Line</div></div>
    <div class="price-summary">
      <div class="price-row"><span>Income</span><span style="color:var(--green)">+${fmtMoney(m.income)}</span></div>
      <div class="price-row"><span>Expenses</span><span style="color:var(--red)">−${fmtMoney(m.expense)}</span></div>
      <div class="price-row total"><span>Net (Hisab)</span><span style="color:${m.net>=0?'var(--green)':'var(--red)'}">${fmtMoney(m.net)}</span></div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-list"></i> All Entries</div></div>
    <div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead><tbody>
    ${[...DB.ledger].reverse().map(l=>`<tr>
      <td style="color:var(--gray-400)">${l.date}</td>
      <td><span class="badge ${l.type==='income'?'badge-green':'badge-red'}">${l.type}</span></td>
      <td><span class="badge badge-gray">${l.category}</span></td>
      <td>${l.desc}</td>
      <td style="font-weight:700;color:${l.type==='income'?'var(--green)':'var(--red)'}">${l.type==='income'?'+':'−'}${fmtMoney(l.amount)}</td>
    </tr>`).join('')}
    </tbody></table></div>
  </div>`;
},

inventory(){
  const canEdit=currentUser.role!=='vendor';
  const cats=[...new Set(DB.inventory.map(i=>i.cat))];
  const totalSoldToday = DB.sales.reduce((s,tx)=>s+tx.items.reduce((ss,i)=>ss+i.qty,0),0);
  const outOfStock = DB.inventory.filter(i=>i.stock<=0);
  const top = DB.topItems[0];
  const toOrder = DB.inventory.filter(i=>i.stock<=i.minStock);
  return `
  <div class="page-header"><h2>Inventory</h2>
    <div class="page-actions">
      ${canEdit?`<button class="btn btn-ai" onclick="openAddItemModal()"><i class="ti ti-plus"></i> Add Item</button>`:''}
      <button class="btn" onclick="exportInventoryCSV()"><i class="ti ti-download"></i> Export</button>
    </div>
  </div>

  <div class="panel" style="border-left:4px solid var(--red)">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-brain" style="color:var(--red)"></i> AI Inventory Intelligence — Live from POS</div></div>
    <div class="panel-3">
      <div>
        <div class="stat-label" style="margin-bottom:6px"><i class="ti ti-trophy" style="color:var(--amber)"></i> Selling Most</div>
        ${top?`<div style="font-weight:700">${top.name}</div><div style="font-size:12px;color:var(--gray-400)">${top.qty} units sold today · ${fmtMoney(top.rev)} revenue</div>`:'<div style="color:var(--gray-400);font-size:13px">No sales yet today</div>'}
      </div>
      <div>
        <div class="stat-label" style="margin-bottom:6px"><i class="ti ti-circle-x" style="color:var(--red)"></i> Out of Stock</div>
        ${outOfStock.length?outOfStock.slice(0,3).map(i=>`<div style="font-size:13px;font-weight:600">${i.name}</div>`).join(''):'<div style="color:var(--green);font-size:13px">Nothing is out of stock</div>'}
        ${outOfStock.length>3?`<div style="font-size:11px;color:var(--gray-400)">+${outOfStock.length-3} more</div>`:''}
      </div>
      <div>
        <div class="stat-label" style="margin-bottom:6px"><i class="ti ti-truck" style="color:var(--blue)"></i> Should Order</div>
        ${toOrder.length?`<div style="font-weight:700">${toOrder.length} item${toOrder.length>1?'s':''} below minimum</div><div style="font-size:12px;color:var(--gray-400)">${toOrder.slice(0,2).map(i=>i.name).join(', ')}${toOrder.length>2?'…':''}</div><button class="btn btn-sm btn-primary" style="margin-top:6px" onclick="showPage('vendor-orders')"><i class="ti ti-arrow-right"></i> Order by Vendor</button>`:'<div style="color:var(--green);font-size:13px">Stock levels look good</div>'}
      </div>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-card"><div class="stat-label">Total SKUs</div><div class="stat-value">${DB.inventory.length}</div></div>
    <div class="stat-card green"><div class="stat-label">Total Available Stock</div><div class="stat-value">${DB.inventory.reduce((s,i)=>s+i.stock,0).toLocaleString()}</div><div class="stat-sub">units across all items</div></div>
    <div class="stat-card blue"><div class="stat-label">Sold Today</div><div class="stat-value">${totalSoldToday}</div><div class="stat-sub">units sold out today</div></div>
    <div class="stat-card ${DB.lowStock.length?'red':''}"><div class="stat-label">Low Stock</div><div class="stat-value">${DB.lowStock.length}</div></div>
  </div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
    <div style="position:relative;flex:1;min-width:180px"><i class="ti ti-search" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--gray-300);font-size:16px"></i><input id="inv-q" style="padding-left:34px" placeholder="Search..." oninput="filterInventory()"/></div>
    <select id="inv-cat" onchange="filterInventory()" style="width:150px"><option value="">All categories</option>${cats.map(c=>`<option>${c}</option>`).join('')}</select>
    <select id="inv-sts" onchange="filterInventory()" style="width:140px"><option value="">All status</option><option value="low">Low stock</option><option value="ok">In stock</option></select>
  </div>
  <div class="panel" style="padding:0">
  <div class="table-wrap" style="margin:0;padding:0"><table>
    <thead><tr><th>SKU</th><th>Item</th><th>Category</th><th>Cost</th><th>Sell Price</th><th>Margin</th><th>Available</th><th>Sold Today</th><th>Vendor</th><th>Status</th>${canEdit?'<th>Actions</th>':''}</tr></thead>
    <tbody id="inv-tbody">
    ${DB.inventory.map(item=>{
      const soldToday = DB.sales.reduce((s,tx)=>s+tx.items.filter(i=>i.sku===item.id).reduce((ss,i)=>ss+i.qty,0),0);
      return `<tr data-cat="${item.cat}" data-sts="${item.stock<=item.minStock?'low':'ok'}">
      <td style="font-family:monospace;font-size:12px;color:var(--gray-400)">${item.id}</td>
      <td style="font-weight:700">${item.name}</td>
      <td><span class="badge badge-gray">${item.cat}</span></td>
      <td>${fmtMoney(item.cost)}</td>
      <td style="color:var(--red);font-weight:700">${fmtMoney(item.price)}</td>
      <td><span class="badge ${marginPct(item.price,item.cost)>=35?'badge-green':'badge-amber'}">${fmtPct(marginPct(item.price,item.cost))}</span></td>
      <td>
        <span style="font-weight:700;color:${stockColor(item)}">${item.stock}</span>
        <div class="progress prog-sm" style="width:72px;margin-top:3px"><div class="prog-bar" style="width:${Math.min(100,Math.round(item.stock/(item.minStock*3)*100))}%;background:${stockColor(item)}"></div></div>
        <span style="font-size:10px;color:var(--gray-400)">min ${item.minStock}</span>
      </td>
      <td><span class="badge badge-blue">${soldToday}</span></td>
      <td style="font-size:12px;color:var(--gray-400)">${item.vendor}</td>
      <td>${item.stock<=item.minStock?'<span class="badge badge-red"><i class="ti ti-alert-triangle"></i>Low</span>':'<span class="badge badge-green">OK</span>'}</td>
      ${canEdit?`<td><div style="display:flex;gap:4px">
        <button class="btn btn-xs btn-icon" onclick="openEditItemModal('${item.id}')" title="Edit"><i class="ti ti-edit"></i></button>
        <button class="btn btn-xs btn-icon" onclick="openAdjStockModal('${item.id}')" title="Adjust"><i class="ti ti-adjustments"></i></button>
        <button class="btn btn-xs btn-icon" style="color:var(--red)" onclick="confirmDeleteItem('${item.id}')" title="Delete"><i class="ti ti-trash"></i></button>
      </div></td>`:''}
    </tr>`;}).join('')}
    </tbody>
  </table></div></div>`;
},

pos(){
  return `
  <div class="page-header"><h2>POS / Register</h2><span class="badge badge-green" style="padding:6px 12px;font-size:13px"><i class="ti ti-circle-filled" style="font-size:8px"></i>Live</span></div>
  <div style="display:grid;grid-template-columns:1fr 360px;gap:18px">
    <div>
      <div class="scan-zone" id="scan-zone" onclick="handleScan()">
        <i class="ti ti-scan"></i>
        <div style="font-size:14px;font-weight:700;margin-bottom:4px">Click to Scan Barcode</div>
        <div style="font-size:12px;color:var(--gray-400)">AI auto-identifies item & loads approved price</div>
      </div>
      <div id="scan-result-panel"></div>
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title">Quick Add</div>
          <div style="position:relative;width:180px"><i class="ti ti-search" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--gray-300);font-size:14px"></i><input style="padding-left:30px;font-size:12px" placeholder="Search items..." oninput="filterQuick(this.value)"/></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px" id="quick-grid">
          ${DB.inventory.map(item=>`<button class="btn" data-n="${item.name.toLowerCase()}" style="justify-content:space-between;text-align:left;font-size:12px" onclick="addToCart('${item.id}','${item.name.replace(/'/g,"\\'")}',${item.price},${item.cost})">
            <span>${item.name.length>20?item.name.slice(0,20)+'…':item.name}</span>
            <span style="color:var(--red);font-weight:700;margin-left:6px">${fmtMoney(item.price)}</span>
          </button>`).join('')}
        </div>
      </div>
    </div>
    <div>
      <div class="panel" style="position:sticky;top:0">
        <div class="panel-header"><div class="panel-title"><i class="ti ti-shopping-cart"></i>Cart</div><span class="badge badge-red" id="cart-count">0 items</span></div>
        <div id="cart-body" style="min-height:100px;max-height:300px;overflow-y:auto">
          <div class="empty-state" style="padding:20px 0" id="cart-empty"><i class="ti ti-shopping-cart" style="font-size:28px"></i><p>Cart is empty</p></div>
        </div>
        <div class="divider"></div>
        <div style="font-size:13px;color:var(--gray-400);margin-bottom:4px;display:flex;justify-content:space-between"><span>Subtotal</span><span id="cart-sub">$0.00</span></div>
        <div style="font-size:13px;color:var(--gray-400);margin-bottom:10px;display:flex;justify-content:space-between"><span>Tax</span><span id="cart-tax">$0.00</span></div>
        <div style="display:flex;justify-content:space-between;font-size:22px;font-weight:800;margin-bottom:14px;font-family:'Space Grotesk',sans-serif"><span>Total</span><span id="cart-total" style="color:var(--red)">$0.00</span></div>
        <div style="display:flex;gap:8px;margin-bottom:10px">
          <button class="btn btn-primary" id="pay-cash" style="flex:1" onclick="setPayMethod('cash')"><i class="ti ti-cash"></i>Cash</button>
          <button class="btn" id="pay-card" style="flex:1" onclick="setPayMethod('card')"><i class="ti ti-credit-card"></i>Card</button>
        </div>
        <div id="cash-calc" style="margin-bottom:10px">
          <div class="form-group" style="margin-bottom:6px"><label>Cash tendered</label><input type="number" id="cash-tendered" placeholder="0.00" oninput="calcChange()"/></div>
          <div style="display:flex;justify-content:space-between;font-weight:700;color:var(--green)"><span>Change due</span><span id="change-due">$0.00</span></div>
        </div>
        <button class="btn btn-primary" style="width:100%;padding:13px;font-size:15px;font-weight:700" onclick="checkout()"><i class="ti ti-receipt"></i>Complete Sale</button>
        <button class="btn" style="width:100%;margin-top:8px" onclick="clearCart()"><i class="ti ti-x"></i>Clear Cart</button>
      </div>
    </div>
  </div>`;
},

pricing(){
  const canApprove=currentUser.role!=='vendor';
  const pending=DB.pendingPrices;
  return `
  <div class="page-header"><h2>Pricing</h2>
    ${canApprove?`<div class="page-actions"><button class="btn btn-ai" onclick="openAIScanInvoice()"><i class="ti ti-brain"></i> Upload Invoice → Price</button><button class="btn btn-primary" onclick="openPricingModal()"><i class="ti ti-calculator"></i> Price Calculator</button></div>`:''}
  </div>
  ${!canApprove?'<div class="info-banner amber"><i class="ti ti-lock"></i>Pricing is managed by your store manager.</div>':''}

  ${pending.length?`<div class="panel" style="border-left:4px solid var(--amber)">
    <div class="panel-header"><div class="panel-title" style="color:var(--amber)"><i class="ti ti-clock"></i> Pending Price Approvals (${pending.length})</div></div>
    ${pending.map(pp=>`<div class="vendor-delivery-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">
        <div>
          <div style="font-weight:700">${pp.itemName}</div>
          <div style="font-size:12px;color:var(--gray-400);margin-top:2px">${pp.source}</div>
          <div style="font-size:13px;margin-top:8px">
            Cost: <span style="text-decoration:line-through;color:var(--gray-400)">${fmtMoney(pp.oldCost)}</span> → <b style="color:var(--gray-800)">${fmtMoney(pp.newCost)}</b>
            &nbsp;·&nbsp; Price: <span style="text-decoration:line-through;color:var(--gray-400)">${fmtMoney(pp.oldPrice)}</span> → <b style="color:var(--red)">${fmtMoney(pp.suggestedPrice)}</b>
            &nbsp;·&nbsp; Margin: <span class="badge badge-green">${pp.margin}%</span>
          </div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm btn-primary" onclick="resolvePending('${pp.id}',true)"><i class="ti ti-check"></i> Approve</button>
          <button class="btn btn-sm" onclick="resolvePending('${pp.id}',false)"><i class="ti ti-x"></i> Reject</button>
        </div>
      </div>
    </div>`).join('')}
  </div>`:''}

  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI Pricing</div>Approved prices automatically push to POS. Upload an invoice to let AI suggest new prices — manager approval required before they apply.</div></div>
  <div class="panel" style="padding:0"><div class="table-wrap" style="margin:0;padding:0"><table>
    <thead><tr><th>SKU</th><th>Item</th><th>Cost</th><th>Sell Price</th><th>Margin</th><th>Profit/Unit</th><th>Profit/Case(24)</th><th>Approved</th>${canApprove?'<th>Actions</th>':''}</tr></thead>
    <tbody>${DB.inventory.map(item=>{
      const m=marginPct(item.price,item.cost), p=item.price-item.cost;
      return `<tr>
        <td style="font-family:monospace;font-size:12px;color:var(--gray-400)">${item.id}</td>
        <td style="font-weight:700">${item.name}</td>
        <td>${fmtMoney(item.cost)}</td>
        <td style="color:var(--red);font-weight:800;font-size:15px">${fmtMoney(item.price)}</td>
        <td><span class="badge ${m>=40?'badge-green':m>=30?'badge-amber':'badge-red'}">${fmtPct(m)}</span></td>
        <td style="color:var(--green)">${fmtMoney(p)}</td>
        <td style="color:var(--green)">${fmtMoney(p*24)}</td>
        <td><span class="badge badge-gray">Manager</span></td>
        ${canApprove?`<td><div style="display:flex;gap:4px">
          <button class="btn btn-xs btn-icon" onclick="openEditPriceModal('${item.id}')"><i class="ti ti-edit"></i></button>
        </div></td>`:''}
      </tr>`;
    }).join('')}
    </tbody>
  </table></div></div>`;
},

// ===== WEEKLY SMART ORDERING =====
weekly(){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  return `
  <div class="page-header"><h2>Weekly Smart Ordering</h2>
    <div class="page-actions"><button class="btn btn-ai" onclick="runWeeklyAI()"><i class="ti ti-brain"></i> Generate AI Order Plan</button></div>
  </div>
  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI Weekly Purchase Recommendation</div>AI analyzes the last 7 days of sales for every item and recommends what to order this week and how much — focused on your best sellers so you never run out, and avoiding overstock on slow movers.</div></div>

  <div id="weekly-ai-results"></div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-chart-line"></i> Last 7 Days — Units Sold per Item</div></div>
    <div class="table-wrap"><table><thead><tr><th>Item</th>${days.map(d=>`<th>${d}</th>`).join('')}<th>Total</th><th>Daily Avg</th><th>Current Stock</th></tr></thead><tbody>
    ${DB.inventory.map(item=>{
      const hist=DB.weeklyHistory[item.id]||[0,0,0,0,0,0,0];
      const total=hist.reduce((s,v)=>s+v,0);
      const avg=(total/7).toFixed(1);
      return `<tr>
        <td style="font-weight:700">${item.name}</td>
        ${hist.map(v=>`<td style="text-align:center">${v}</td>`).join('')}
        <td style="font-weight:700;color:var(--red)">${total}</td>
        <td>${avg}/day</td>
        <td><span style="color:${stockColor(item)};font-weight:700">${item.stock}</span></td>
      </tr>`;
    }).join('')}
    </tbody></table></div>
  </div>`;
},

invoices(){
  const paid=DB.invoices.filter(i=>i.status==='paid');
  const pending=DB.invoices.filter(i=>i.status==='pending');
  const overdue=DB.invoices.filter(i=>i.status==='overdue');
  return `
  <div class="page-header"><h2>Invoice Tracking</h2>
    <div class="page-actions">
      <button class="btn btn-ai" onclick="openAIScanInvoice()"><i class="ti ti-brain"></i> AI Scan Invoice</button>
      <button class="btn btn-primary" onclick="openNewInvoiceModal()"><i class="ti ti-plus"></i> Add Invoice</button>
      <button class="btn" onclick="exportInvoicesCSV()"><i class="ti ti-download"></i> Export</button>
    </div>
  </div>
  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI Invoice Scanning</div>Upload or paste an invoice — AI extracts vendor, totals, and line items, creates the invoice record, and suggests price updates (which go to Pricing for manager approval).</div></div>
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-label">Total</div><div class="stat-value">${DB.invoices.length}</div></div>
    <div class="stat-card green"><div class="stat-label">Paid</div><div class="stat-value">${paid.length}</div><div class="stat-sub">${fmtMoney(paid.reduce((s,i)=>s+i.total,0))}</div></div>
    <div class="stat-card amber"><div class="stat-label">Pending</div><div class="stat-value">${pending.length}</div><div class="stat-sub">${fmtMoney(pending.reduce((s,i)=>s+i.total,0))}</div></div>
    <div class="stat-card red"><div class="stat-label">Overdue</div><div class="stat-value">${overdue.length}</div><div class="stat-sub">${fmtMoney(overdue.reduce((s,i)=>s+i.total,0))}</div></div>
  </div>
  <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap">
    <select id="inv-fs" onchange="filterInvoices()" style="width:155px"><option value="">All status</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="overdue">Overdue</option></select>
    <div style="position:relative;flex:1;min-width:160px"><i class="ti ti-search" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--gray-300);font-size:16px"></i><input id="inv-fq" style="padding-left:34px" placeholder="Search vendor or invoice #..." oninput="filterInvoices()"/></div>
  </div>
  <div class="panel" style="padding:0"><div class="table-wrap" style="margin:0;padding:0"><table>
    <thead><tr><th>Invoice #</th><th>Vendor</th><th>Date</th><th>Due</th><th>Amount</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead>
    <tbody id="inv-ftbody">
    ${DB.invoices.map(inv=>`<tr data-sts="${inv.status}">
      <td style="font-family:monospace;color:var(--red);font-weight:600">${inv.id}</td>
      <td style="font-weight:700">${inv.vendor}</td>
      <td style="color:var(--gray-400)">${inv.date}</td>
      <td style="color:${inv.status==='overdue'?'var(--red)':'var(--gray-400)'}">${inv.due}</td>
      <td style="font-weight:700">${fmtMoney(inv.total)}</td>
      <td>${badgeStatus(inv.status)}</td>
      <td style="font-size:12px;color:var(--gray-400)">${inv.notes||'—'}</td>
      <td><div style="display:flex;gap:4px">
        ${inv.status!=='paid'?`<button class="btn btn-xs" style="color:var(--green)" onclick="markInvoicePaid('${inv.id}')"><i class="ti ti-check"></i>Pay</button>`:''}
        <button class="btn btn-xs btn-icon" onclick="viewInvoiceDetail('${inv.id}')"><i class="ti ti-eye"></i></button>
      </div></td>
    </tr>`).join('')}
    </tbody>
  </table></div></div>`;
},

fuel(){
  return `
  <div class="page-header"><h2>Fuel Tracking</h2><button class="btn btn-primary" onclick="openFuelModal()"><i class="ti ti-plus"></i> Log Delivery</button></div>
  <div class="stats-grid">
    ${Object.entries(DB.fuel).map(([k,f])=>{
      const pct=Math.round(f.gallons/f.capacity*100);
      const type=pct<25?'red':pct<50?'amber':'green';
      return `<div class="stat-card ${type}"><div class="stat-label">${f.label}</div><div class="stat-value">${fmtMoney(f.price)}<span style="font-size:14px;font-weight:400">/gal</span></div>
      <div class="stat-sub">${f.gallons.toLocaleString()} gal · ${pct}% full</div></div>`;
    }).join('')}
  </div>
  ${Object.entries(DB.fuel).map(([key,f])=>{
    const pct=Math.round(f.gallons/f.capacity*100);
    const color=pct<25?'var(--red)':pct<50?'var(--amber)':'var(--green)';
    return `<div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">${f.label} — ${pct}% Full</div><div class="panel-sub">${f.gallons.toLocaleString()} / ${f.capacity.toLocaleString()} gal · Est. value: ${fmtMoney(f.gallons*f.price)}</div></div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm" onclick="openFuelPriceModal('${key}')"><i class="ti ti-tag"></i> Update Price</button>
          <button class="btn btn-sm btn-primary" onclick="openFuelModal('${key}')"><i class="ti ti-plus"></i> Log Fill</button>
        </div>
      </div>
      <div class="progress prog-lg" style="margin-bottom:8px"><div class="prog-bar" style="width:${pct}%;background:${color}"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--gray-400);margin-bottom:10px">
        <span>0</span><span>${(f.capacity/4).toLocaleString()}</span><span>${(f.capacity/2).toLocaleString()}</span><span>${(f.capacity*3/4).toLocaleString()}</span><span>${f.capacity.toLocaleString()} gal</span>
      </div>
      ${pct<25?`<div class="alert-card danger"><i class="ti ti-alert-triangle"></i><div><b>Critical — schedule refill immediately</b><div style="font-size:12px">Tank below 25%. Revenue at risk.</div></div></div>`:''}
      ${f.deliveries?.length?`<div style="font-size:12px;color:var(--gray-400)">Last delivery: ${f.deliveries[f.deliveries.length-1].date} — ${f.deliveries[f.deliveries.length-1].gallons.toLocaleString()} gal at ${fmtMoney(f.deliveries[f.deliveries.length-1].cpg)}/gal</div>`:''}
    </div>`;
  }).join('')}`;
},

'vendor-deliveries'(){
  return `
  <div class="page-header"><h2>${currentUser.role==='vendor'?'My Deliveries & Storage View':'Vendor Management'}</h2>
    <button class="btn btn-primary" onclick="openLogDeliveryModal()"><i class="ti ti-truck"></i> Log Delivery</button>
  </div>
  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">Live Storage View</div>Real-time inventory from all deliveries — no warehouse visit needed. See exactly what to order and what to skip.</div></div>
  <div class="panel">
    <div class="panel-header"><div class="panel-title">Delivery Tracker — In / Sold / In Storage</div></div>
    <div class="table-wrap"><table><thead><tr><th>Vendor</th><th>Item</th><th>Brought</th><th>Sold</th><th>In Storage</th><th>Sell-Through</th><th>Action</th><th>Date</th></tr></thead><tbody>
    ${DB.deliveries.map(d=>{
      const inv=DB.inventory.find(i=>i.id===d.skuId);
      const inStorage=d.brought-d.sold;
      const st=Math.round(d.sold/d.brought*100);
      const needsReorder=inv&&inv.stock<=inv.minStock;
      return `<tr>
        <td style="font-size:12px;color:var(--gray-400)">${d.vendor}</td>
        <td style="font-weight:700">${d.item}</td>
        <td>${d.brought}</td>
        <td style="color:var(--green);font-weight:700">${d.sold}</td>
        <td>
          <span style="font-weight:700;color:${inStorage<5?'var(--red)':inStorage<10?'var(--amber)':'var(--gray-800)'}">${inStorage}</span>
          <div class="progress prog-sm" style="width:60px;margin-top:3px"><div class="prog-bar" style="width:${Math.round(inStorage/d.brought*100)}%;background:${inStorage<5?'var(--red)':'var(--green)'}"></div></div>
        </td>
        <td><span class="badge ${st>=70?'badge-green':st>=40?'badge-amber':'badge-gray'}">${st}%</span></td>
        <td>${needsReorder?`<span class="badge badge-red"><i class="ti ti-arrow-up"></i>Order now</span>`:`<span class="badge badge-green">Stocked</span>`}</td>
        <td style="font-size:12px;color:var(--gray-400)">${d.date}</td>
      </tr>`;
    }).join('')}
    </tbody></table></div>
  </div>
  <div class="panel-2">
    <div class="panel" style="border-left:4px solid var(--red)">
      <div class="panel-header"><div class="panel-title" style="color:var(--red)"><i class="ti ti-arrow-bar-up"></i>Order These</div></div>
      ${DB.deliveries.filter(d=>{const i=DB.inventory.find(x=>x.id===d.skuId);return i&&i.stock<=i.minStock;}).map(d=>`
        <div class="vendor-delivery-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-weight:700">${d.item}</span>
            <button class="btn btn-xs btn-danger" onclick="toast('Reorder sent to ${d.vendor}!')"><i class="ti ti-truck"></i>Order</button>
          </div>
          <div style="font-size:12px;color:var(--gray-400)">${d.sold} of ${d.brought} sold — stock critical. Vendor: ${d.vendor}</div>
        </div>`).join('')||'<div style="color:var(--gray-400);font-size:13px">No urgent reorders.</div>'}
    </div>
    <div class="panel" style="border-left:4px solid var(--green)">
      <div class="panel-header"><div class="panel-title" style="color:var(--green)"><i class="ti ti-circle-check"></i>Skip These</div></div>
      ${DB.deliveries.filter(d=>{const i=DB.inventory.find(x=>x.id===d.skuId);return !i||i.stock>i.minStock;}).map(d=>`
        <div class="vendor-delivery-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-weight:700">${d.item}</span><span class="badge badge-green">Well stocked</span>
          </div>
          <div style="font-size:12px;color:var(--gray-400)">${d.brought-d.sold} units still in storage. Don't bring more yet.</div>
        </div>`).join('')||'<div style="color:var(--gray-400);font-size:13px">All items need reorder.</div>'}
    </div>
  </div>`;
},

alerts(){
  const low=DB.lowStock, overdue=DB.invoices.filter(i=>i.status==='overdue');
  const fuelLow=Object.entries(DB.fuel).filter(([,f])=>f.gallons/f.capacity<0.3);
  const pending=DB.pendingPrices;
  return `
  <div class="page-header"><h2>Alerts</h2>
    <button class="btn btn-ai" onclick="aiReorderAndShow()"><i class="ti ti-brain"></i> AI Reorder Plan</button>
  </div>

  ${pending.length?`<div class="panel" style="border-left:4px solid var(--amber)">
    <div class="panel-header"><div class="panel-title" style="color:var(--amber)"><i class="ti ti-tag"></i> Price Approvals Needed — ${pending.length}</div></div>
    ${pending.map(pp=>`<div class="alert-card warning">
      <i class="ti ti-tag"></i>
      <div style="flex:1"><div style="font-weight:700">${pp.itemName}</div>
      <div style="font-size:12px">New price: ${fmtMoney(pp.suggestedPrice)} (was ${fmtMoney(pp.oldPrice)}) — ${pp.source}</div></div>
      <button class="btn btn-sm btn-primary" onclick="showPage('pricing')"><i class="ti ti-arrow-right"></i> Review</button>
    </div>`).join('')}
  </div>`:''}

  ${low.length?`<div class="panel" style="border-left:4px solid var(--red)">
    <div class="panel-header"><div class="panel-title" style="color:var(--red)"><i class="ti ti-alert-triangle"></i>Low Stock — ${low.length} items</div></div>
    ${low.map(item=>`<div class="alert-card danger">
      <i class="ti ti-package"></i>
      <div style="flex:1"><div style="font-weight:700">${item.name}</div>
      <div style="font-size:12px;margin-top:2px">Only <b style="color:var(--red)">${item.stock} units</b> left (min: ${item.minStock}) · ${item.vendor}</div></div>
      <button class="btn btn-sm btn-danger" onclick="openReorderModal('${item.id}')"><i class="ti ti-truck"></i>Reorder</button>
    </div>`).join('')}
  </div>`:'<div class="alert-card info" style="margin-bottom:16px"><i class="ti ti-check"></i><span>All inventory is sufficiently stocked.</span></div>'}

  ${overdue.length?`<div class="panel" style="border-left:4px solid var(--amber)">
    <div class="panel-header"><div class="panel-title" style="color:var(--amber)"><i class="ti ti-file-invoice"></i>Overdue Invoices — ${overdue.length}</div></div>
    ${overdue.map(inv=>`<div class="alert-card warning">
      <i class="ti ti-clock"></i>
      <div style="flex:1"><div style="font-weight:700">${inv.id} — ${inv.vendor}</div>
      <div style="font-size:12px">${fmtMoney(inv.total)} past due since ${inv.due}. ${inv.notes}</div></div>
      <button class="btn btn-sm" onclick="markInvoicePaid('${inv.id}')"><i class="ti ti-check"></i>Pay</button>
    </div>`).join('')}
  </div>`:''}

  ${fuelLow.length?`<div class="panel" style="border-left:4px solid var(--blue)">
    <div class="panel-header"><div class="panel-title" style="color:var(--blue)"><i class="ti ti-gas-station"></i>Low Fuel Levels</div></div>
    ${fuelLow.map(([key,f])=>`<div class="alert-card info">
      <i class="ti ti-droplet"></i>
      <div style="flex:1"><div style="font-weight:700">${f.label}</div>
      <div style="font-size:12px">${f.gallons.toLocaleString()} gal (${Math.round(f.gallons/f.capacity*100)}%) — schedule refill</div></div>
      <button class="btn btn-sm" onclick="openFuelModal('${key}')"><i class="ti ti-plus"></i>Log Fill</button>
    </div>`).join('')}
  </div>`:''}`;
},

// ===== GOOGLE REVIEWS =====
reviews(){
  return `
  <div class="page-header"><h2>Google Reviews</h2>
    <div class="page-actions"><button class="btn btn-primary" onclick="window.print()"><i class="ti ti-printer"></i> Print Card</button></div>
  </div>
  <div class="info-banner blue"><i class="ti ti-info-circle"></i>Print this card and place it near the register or with receipts. Customers scan the QR code to leave a Google review instantly — boosts your store's rating and visibility.</div>

  <div class="review-card" id="review-card-print">
    <div class="rc-stars">★★★★★</div>
    <div class="rc-title">${DB.store.name}</div>
    <div class="rc-sub">Loved your visit? Tell the world!</div>
    <div class="rc-qr">${qrSVG(DB.store.googleReviewUrl)}</div>
    <div style="font-size:13px;font-weight:700">Scan to leave a Google Review</div>
    <div class="rc-footer">Thank you for shopping with us 🙏</div>
  </div>

  <div class="panel mt-16">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-link"></i> Review Link</div></div>
    <div class="form-group"><label>Google Review URL</label><input id="rev-url" value="${DB.store.googleReviewUrl}"/></div>
    <button class="btn btn-primary" onclick="saveReviewLink()"><i class="ti ti-check"></i> Save & Regenerate QR</button>
  </div>`;
},

'ai-log'(){
  return `
  <div class="page-header"><h2>AI Activity Log</h2>
    <button class="btn" onclick="DB.aiLog=[];saveDB();showPage('ai-log')"><i class="ti ti-trash"></i> Clear Log</button>
  </div>
  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">What the AI has done</div>Every AI action — price approvals, invoice scans, barcode reads, reorder flags, weekly recommendations — is logged here in real time.</div></div>
  <div class="panel">
    ${DB.aiLog.length?renderAILiveFeedFull():`<div class="empty-state"><i class="ti ti-robot"></i><p>No AI actions yet.</p></div>`}
  </div>`;
},

// ===== CLOCK IN/OUT =====
clock(){
  const me=DB.employees.find(e=>e.name===currentUser.name);
  const status=me?.status||'clocked_out';
  return `
  <div class="page-header"><h2>Clock In / Out</h2></div>
  <div class="panel" style="text-align:center;padding:34px">
    <div class="user-av" style="width:64px;height:64px;font-size:22px;margin:0 auto 12px;background:${currentUser.color}">${currentUser.name.split(' ').map(w=>w[0]).join('')}</div>
    <div style="font-weight:800;font-size:18px;font-family:'Space Grotesk',sans-serif">${currentUser.name}</div>
    <div style="color:var(--gray-400);font-size:13px;margin-bottom:18px">${currentUser.role.charAt(0).toUpperCase()+currentUser.role.slice(1)}</div>
    <div style="margin-bottom:18px">
      <span class="badge ${status==='clocked_in'?'badge-green':'badge-gray'}" style="font-size:14px;padding:8px 18px">
        <i class="ti ${status==='clocked_in'?'ti-player-play':'ti-player-pause'}"></i> ${status==='clocked_in'?'Clocked In':'Clocked Out'}
      </span>
    </div>
    ${status==='clocked_in'?`<div style="font-size:13px;color:var(--gray-400);margin-bottom:18px">Since ${me?.lastClockIn||'—'} · ${me?.hoursToday||0} hrs today</div>`:''}
    <button class="btn ${status==='clocked_in'?'btn-danger':'btn-primary'}" style="padding:13px 32px;font-size:15px" onclick="toggleClock()">
      <i class="ti ${status==='clocked_in'?'ti-logout':'ti-login'}"></i> ${status==='clocked_in'?'Clock Out':'Clock In'}
    </button>
  </div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-users"></i> Who's On Shift Now</div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
    ${DB.employees.filter(e=>e.status==='clocked_in').map(e=>`
      <div class="badge badge-green" style="padding:8px 14px;font-size:13px"><i class="ti ti-circle-filled" style="font-size:8px"></i> ${e.name} — ${e.role}</div>
    `).join('')||'<span style="color:var(--gray-400);font-size:13px">Nobody is currently clocked in.</span>'}
    </div>
  </div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-history"></i> Today's Clock Log</div></div>
    <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Action</th><th>Time</th><th>Date</th></tr></thead><tbody>
    ${DB.clockLog.map(c=>`<tr>
      <td style="font-weight:700">${c.emp}</td>
      <td><span class="badge ${c.action==='in'?'badge-green':'badge-gray'}"><i class="ti ${c.action==='in'?'ti-login':'ti-logout'}"></i> Clock ${c.action==='in'?'In':'Out'}</span></td>
      <td style="font-family:monospace">${c.time}</td>
      <td style="color:var(--gray-400)">${c.date}</td>
    </tr>`).join('')}
    </tbody></table></div>
  </div>`;
},

// ===== EMPLOYEES (REPORTS) =====
employees(){
  // Build per-cashier sales stats
  const m={};
  DB.sales.forEach(tx=>{
    if(!m[tx.cashier])m[tx.cashier]={t:0,r:0,p:0,u:0};
    const c=m[tx.cashier]; c.t++;
    tx.items.forEach(i=>{c.r+=i.price*i.qty;c.p+=(i.price-i.cost)*i.qty;c.u+=i.qty;});
  });
  return `
  <div class="page-header"><h2>Employees</h2>
    ${currentUser.role==='owner'?`<button class="btn btn-primary" onclick="toast('Add employee form coming soon')"><i class="ti ti-plus"></i> Add Employee</button>`:''}
  </div>
  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI Staff Insight</div>${aiStaffInsight()}</div></div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-users"></i> Roster</div></div>
    <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Role</th><th>Status</th><th>Last Clock In</th><th>Hours Today</th><th>Hours This Week</th><th>Sales Today</th><th>Profit Generated</th></tr></thead><tbody>
    ${DB.employees.map(e=>{
      const s=m[e.name]||{r:0,p:0,t:0,u:0};
      return `<tr>
        <td style="display:flex;align-items:center;gap:8px">
          <div class="user-av" style="width:28px;height:28px;font-size:11px;background:${e.color}">${e.name.split(' ').map(w=>w[0]).join('')}</div>
          <span style="font-weight:700">${e.name}</span>
        </td>
        <td><span class="badge badge-gray">${e.role}</span></td>
        <td><span class="badge ${e.status==='clocked_in'?'badge-green':'badge-gray'}">${e.status==='clocked_in'?'On Shift':'Off'}</span></td>
        <td style="font-family:monospace">${e.lastClockIn}</td>
        <td>${e.hoursToday}</td>
        <td>${e.hoursWeek}</td>
        <td style="font-weight:700">${fmtMoney(s.r)} <span style="color:var(--gray-400);font-size:11px">(${s.t} sales)</span></td>
        <td style="color:var(--green);font-weight:700">${fmtMoney(s.p)}</td>
      </tr>`;
    }).join('')}
    </tbody></table></div>
  </div>

  <div class="panel">
    <div class="panel-header"><div class="panel-title"><i class="ti ti-chart-bar"></i> Performance Ranking — Today</div></div>
    ${Object.entries(m).sort((a,b)=>b[1].r-a[1].r).map(([name,d],i)=>{
      const emp=DB.employees.find(e=>e.name===name);
      const max=Math.max(...Object.values(m).map(x=>x.r),1);
      return `<div class="week-card">
        <div class="wc-rank">${i+1}</div>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between"><b>${name}</b><span style="font-size:12px;color:var(--gray-400)">${d.t} transactions · ${d.u} units</span></div>
          <div class="wc-bar"><div class="wc-bar-fill" style="width:${Math.round(d.r/max*100)}%;background:${emp?.color||'var(--red)'}"></div></div>
        </div>
        <div style="text-align:right;flex-shrink:0"><div style="font-family:'Space Grotesk',sans-serif;font-size:18px;font-weight:800;color:var(--green)">${fmtMoney(d.r)}</div><div style="font-size:11px;color:var(--gray-400)">revenue</div></div>
      </div>`;
    }).join('')}
  </div>`;
},

// ===== ORDER BY VENDOR (advanced smart ordering, grouped by company) =====
'vendor-orders'(){
  return `
  <div class="page-header"><h2>Order by Vendor</h2>
    <div class="page-actions"><button class="btn btn-ai" onclick="runVendorOrderAI()"><i class="ti ti-brain"></i> AI Generate Vendor Orders</button></div>
  </div>
  <div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI reads your full inventory + sales</div>It groups every item that needs reordering by vendor/company — so you get one consolidated order per supplier (SnackCo, PepsiCo, RedBull Dist, etc.) instead of checking each item one by one.</div></div>
  <div id="vendor-order-results">${renderVendorOrders()}</div>`;
},
};


// ===== AI COMMAND CENTER =====

function actionIconColor(type){
  const map = {
    price:{icon:'ti-tag',bg:'var(--red-bg)',fg:'var(--red)'},
    reorder:{icon:'ti-truck',bg:'var(--amber-bg)',fg:'var(--amber)'},
    invoice:{icon:'ti-file-invoice',bg:'var(--blue-bg)',fg:'var(--blue)'},
    stock:{icon:'ti-package',bg:'var(--green-bg)',fg:'var(--green)'},
    insight:{icon:'ti-bulb',bg:'var(--red-bg)',fg:'var(--red)'},
    scan:{icon:'ti-scan',bg:'var(--blue-bg)',fg:'var(--blue)'},
  };
  return map[type]||{icon:'ti-robot',bg:'var(--gray-100)',fg:'var(--gray-600)'};
}

function renderAIActionCards(){
  const actions = DB.aiActions.slice(0,8);
  if(!actions.length) return `<div class="empty-state" style="padding:24px 0"><i class="ti ti-brain"></i><p>No AI actions yet. Click "Run Full AI Scan" to have AI analyze pricing, stock, and invoices right now.</p></div>`;
  return actions.map(a=>{
    const c=actionIconColor(a.type);
    let statusBadge='';
    if(a.status==='applied') statusBadge=`<span class="badge badge-green"><i class="ti ti-check"></i> Auto-applied</span>`;
    else if(a.status==='approved') statusBadge=`<span class="badge badge-green"><i class="ti ti-check"></i> Approved</span>`;
    else if(a.status==='rejected') statusBadge=`<span class="badge badge-gray"><i class="ti ti-x"></i> Rejected</span>`;
    else if(a.status==='info') statusBadge=`<span class="badge badge-blue">Info</span>`;
    return `<div class="rec-card">
      <div class="rec-icon" style="background:${c.bg};color:${c.fg}"><i class="ti ${c.icon}"></i></div>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">
          <div style="font-weight:700">${a.title}</div>
          <div style="font-size:11px;color:var(--gray-400);white-space:nowrap">${a.time}</div>
        </div>
        <div style="font-size:12px;color:var(--gray-400);margin-top:3px">${a.detail}</div>
        <div style="margin-top:8px">
          ${a.status==='pending'?`
            <button class="btn btn-sm btn-primary" onclick="approveAIAction('${a.id}')"><i class="ti ti-check"></i> Approve</button>
            <button class="btn btn-sm" onclick="rejectAIAction('${a.id}')"><i class="ti ti-x"></i> Reject</button>
          `:statusBadge}
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderAILiveFeed(){
  if(!DB.aiLog.length) return `<div class="empty-state" style="padding:24px 0"><i class="ti ti-activity"></i><p>AI activity will appear here as soon as it starts analyzing your store.</p></div>`;
  return `<div style="display:flex;flex-direction:column;gap:2px">${DB.aiLog.slice(0,12).map(entry=>{
    const color = entry.color==='green'?'var(--green)':entry.color==='blue'?'var(--blue)':entry.color==='amber'?'var(--amber)':'var(--red)';
    const bg = entry.color==='green'?'var(--green-bg)':entry.color==='blue'?'var(--blue-bg)':entry.color==='amber'?'var(--amber-bg)':'var(--red-bg)';
    return `<div style="display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid var(--gray-100)">
      <div style="width:28px;height:28px;border-radius:8px;background:${bg};color:${color};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:14px"><i class="ti ${entry.icon||'ti-robot'}"></i></div>
      <div style="flex:1;font-size:13px">${entry.action}</div>
      <div style="font-size:11px;color:var(--gray-400);white-space:nowrap;font-family:monospace">${entry.time}</div>
    </div>`;
  }).join('')}</div>`;
}

function refreshAICards(){
  const cardsBox=document.getElementById('ai-action-cards'); if(cardsBox)cardsBox.innerHTML=renderAIActionCards();
  const feedBox=document.getElementById('ai-live-feed'); if(feedBox)feedBox.innerHTML=renderAILiveFeed();
  updateAlertDot();
}

function approveAIAction(id){
  const a=DB.aiActions.find(x=>x.id===id); if(!a)return;
  applyAIActionPayload(a);
  DB.resolveAIAction(id,true);
  DB.logAI(`Approved: ${a.title}`,'ti-check','green');
  saveDB(); refreshAICards();
  toast(`Applied: ${a.title}`);
}
function rejectAIAction(id){
  const a=DB.aiActions.find(x=>x.id===id); if(!a)return;
  DB.resolveAIAction(id,false);
  DB.logAI(`Rejected: ${a.title}`,'ti-x','gray');
  saveDB(); refreshAICards();
  toast(`Rejected: ${a.title}`,'info');
}
function applyAIActionPayload(a){
  if(!a.payload) return;
  if(a.payload.kind==='updatePrice'){
    DB.updateItem(a.payload.skuId,{cost:a.payload.cost,price:a.payload.price});
  } else if(a.payload.kind==='updateStock'){
    DB.updateItem(a.payload.skuId,{stock:a.payload.stock});
  } else if(a.payload.kind==='addInvoice'){
    DB.addInvoice(a.payload.invoice);
  }
}

// Pushes a new AI action — auto-applies for owner, queues for approval otherwise
function pushAIAction({type,title,detail,payload}){
  const autoApply = aiCanAutoApply();
  if(autoApply && payload) applyAIActionPayload({payload});
  const action = DB.addAIAction({type,title,detail,payload,status: autoApply?'applied':'pending'});
  const c=actionIconColor(type);
  DB.logAI(`${autoApply?'Auto-applied':'Flagged for approval'}: ${title}`, c.icon, autoApply?'green':'amber');
  saveDB();
  return action;
}

// ===== RUN FULL AI SCAN — analyzes pricing, stock, invoices all at once =====
async function runFullAIScan(){
  toast('AI scanning store: pricing, stock, invoices…','info');
  DB.logAI('Full AI scan started — analyzing pricing, inventory, and invoices','ti-brain','red');
  saveDB(); refreshAICards();

  // 1. Reorder analysis
  try{
    const recs = await aiReorderAnalysis();
    recs.slice(0,3).forEach(r=>{
      pushAIAction({
        type:'reorder',
        title:`Reorder ${r.item}`,
        detail:`${r.reasoning} Suggested: ${r.recommendedQty} units from ${r.vendor}.`,
        payload:null, // reorder needs vendor action, not a DB field change
      });
    });
  }catch(e){}

  // 2. Price check on low-margin items
  try{
    const lowMargin = DB.inventory.filter(i=>marginPct(i.price,i.cost)<30).slice(0,2);
    for(const item of lowMargin){
      const rec = await aiRecommendPriceLocal(item);
      pushAIAction({
        type:'price',
        title:`Reprice ${item.name}`,
        detail:`Current margin ${fmtPct(marginPct(item.price,item.cost))} is below target. AI suggests ${fmtMoney(rec.price)} (${rec.margin}% margin).`,
        payload:{kind:'updatePrice',skuId:item.id,cost:item.cost,price:rec.price},
      });
    }
  }catch(e){}

  // 3. Daily insight
  try{
    const insight = await aiDailyInsight();
    pushAIAction({type:'insight',title:'Daily Briefing',detail:insight,payload:null});
  }catch(e){}

  refreshAICards();
  toast('AI scan complete — see Recommended Actions');
  loadDashboardInsight();
}

// local margin-based price suggestion (40% target margin)
function aiRecommendPriceLocal(item){
  const target=0.40;
  const price=Math.round((item.cost/(1-target))*100)/100;
  return Promise.resolve({price, margin:40});
}

// ===== AI DAILY INSIGHT BOX =====
async function loadDashboardInsight(){
  const box=document.getElementById('ai-insight-box'); if(!box)return;
  box.innerHTML=`<div class="ai-insight"><i class="ti ti-brain" style="animation:pulse 1s infinite"></i><div><div class="ai-insight-label">AI Analyzing Store Data…</div>Please wait.</div></div>`;
  try{
    const insight=await aiDailyInsight();
    box.innerHTML=`<div class="ai-insight"><i class="ti ti-brain"></i><div><div class="ai-insight-label">AI Daily Briefing</div>${insight}</div></div>`;
    DB.logAI('Generated daily briefing','ti-bulb','red');saveDB();
    refreshAICards();
  }catch(e){box.innerHTML='';}
}

// ===== AI REORDER PLAN =====
async function aiReorderAndShow(){
  toast('AI analyzing inventory…','info');
  try{
    const recs=await aiReorderAnalysis();
    openModal(`
      <div class="modal-title"><h3><i class="ti ti-brain"></i> AI Reorder Plan</h3><button class="btn btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
      ${recs.map(r=>`<div class="rec-card">
        <div class="rec-icon" style="background:${r.urgency==='critical'?'var(--red-bg)':r.urgency==='high'?'var(--amber-bg)':'var(--green-bg)'};color:${r.urgency==='critical'?'var(--red)':r.urgency==='high'?'var(--amber)':'var(--green)'}"><i class="ti ti-package"></i></div>
        <div style="flex:1"><div style="font-weight:700">${r.item} <span class="badge ${r.urgency==='critical'?'badge-red':r.urgency==='high'?'badge-amber':'badge-green'}">${r.urgency}</span></div>
        <div style="font-size:12px;color:var(--gray-400);margin-top:3px">${r.reasoning}</div>
        <div style="font-size:12px;color:var(--green);margin-top:2px">Suggested qty: <b>${r.recommendedQty}</b> units · Vendor: ${r.vendor}</div></div>
        <button class="btn btn-sm btn-danger" onclick="toast('Reorder sent to ${r.vendor}!')"><i class="ti ti-truck"></i></button>
      </div>`).join('')}
      <div class="modal-footer"><button class="btn btn-primary" onclick="closeModal();toast('All reorders sent!')"><i class="ti ti-send"></i> Send All Reorders</button></div>`);
    DB.logAI('Generated AI reorder plan: '+recs.length+' items'); saveDB();
  }catch(e){toast('AI analysis failed. Check connection.','error');}
}

// ===== WEEKLY AI =====
async function runWeeklyAI(){
  const box=document.getElementById('weekly-ai-results');
  if(!box)return;
  box.innerHTML=`<div class="ai-insight"><i class="ti ti-brain" style="animation:pulse 1s infinite"></i><div><div class="ai-insight-label">AI Analyzing 7-Day Sales…</div>Calculating optimal order quantities for next week.</div></div>`;
  try{
    const recs=await aiWeeklyRecommendation();
    if(!recs.length){box.innerHTML=`<div class="alert-card info"><i class="ti ti-check"></i><span>All items have sufficient stock for next week. No orders needed.</span></div>`;return;}
    box.innerHTML=`<div class="panel">
      <div class="panel-header"><div class="panel-title"><i class="ti ti-calendar-stats" style="color:var(--red)"></i> This Week's Order Plan</div>
      <button class="btn btn-primary btn-sm" onclick="sendAllWeeklyOrders()"><i class="ti ti-send"></i> Send All Orders</button></div>
      ${recs.map((r,i)=>`<div class="week-card">
        <div class="wc-rank">${i+1}</div>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
            <div><b>${r.name}</b> <span class="badge ${r.priority==='high'?'badge-red':r.priority==='medium'?'badge-amber':'badge-green'}">${r.priority}</span></div>
            <div style="font-size:12px;color:var(--gray-400)">Avg ${r.weeklyAvgSold}/day · Stock ${r.currentStock} · ${r.vendor}</div>
          </div>
          <div style="font-size:12px;color:var(--gray-400);margin-top:4px">${r.reasoning}</div>
          <div class="wc-bar"><div class="wc-bar-fill" style="width:${Math.min(100,Math.round(r.currentStock/(r.weeklyAvgSold*14)*100))}%"></div></div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-size:11px;color:var(--gray-400);text-transform:uppercase;font-weight:700">Order</div>
          <div style="font-family:'Space Grotesk',sans-serif;font-size:22px;font-weight:800;color:var(--red)">${r.recommendedOrderQty}</div>
          <div style="font-size:11px;color:var(--gray-400)">units</div>
        </div>
      </div>`).join('')}
    </div>`;
    DB.logAI(`Generated weekly order plan: ${recs.length} items`); saveDB();
  }catch(e){box.innerHTML=`<div class="alert-card warning"><i class="ti ti-alert-triangle"></i><span>AI analysis failed. Check connection and try again.</span></div>`;}
}
function sendAllWeeklyOrders(){
  DB.logAI('Weekly order plan sent to all vendors'); saveDB();
  toast('All weekly orders sent to vendors!');
}

// ===== GOOGLE REVIEW QR =====
function qrSVG(url){
  // Simple QR-like pattern placeholder using a real QR via API image would need network;
  // Generate a deterministic pseudo-QR pattern as SVG for offline use, plus encode URL as data for scanning apps via a real QR generator service if online.
  const size=29; const cell=6;
  let seed=0; for(const c of url) seed=(seed*31+c.charCodeAt(0))%100000;
  let svg=`<svg width="${size*cell}" height="${size*cell}" viewBox="0 0 ${size*cell} ${size*cell}" xmlns="http://www.w3.org/2000/svg" style="display:block">`;
  svg+=`<rect width="100%" height="100%" fill="#fff"/>`;
  // pseudo-random pattern based on seed (visual only — for real scanning, replace with actual QR lib or API)
  let rnd=seed;
  function next(){rnd=(rnd*9301+49297)%233280;return rnd/233280;}
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      // finder patterns corners
      const inFinder=(x<7&&y<7)||(x>size-8&&y<7)||(x<7&&y>size-8);
      if(inFinder){
        const lx=x<7?x:x-(size-7), ly=y<7?y:y-(size-7);
        const border = lx===0||lx===6||ly===0||ly===6;
        const inner = lx>=2&&lx<=4&&ly>=2&&ly<=4;
        if(border||inner) svg+=`<rect x="${x*cell}" y="${y*cell}" width="${cell}" height="${cell}" fill="#E8001D"/>`;
      } else if(next()>0.55){
        svg+=`<rect x="${x*cell}" y="${y*cell}" width="${cell}" height="${cell}" fill="#0F0F12"/>`;
      }
    }
  }
  svg+=`</svg>`;
  return svg;
}
function saveReviewLink(){
  DB.store.googleReviewUrl=document.getElementById('rev-url').value;
  saveDB(); toast('Review link updated!'); showPage('reviews');
}

// ===== CLOCK IN/OUT =====
function toggleClock(){
  const emp=DB.clockToggle(currentUser.name);
  if(!emp){toast('Employee record not found','error');return;}
  DB.logAI(`${currentUser.name} clocked ${emp.status==='clocked_in'?'in':'out'}`,'ti-clock-hour-4', emp.status==='clocked_in'?'green':'gray');
  saveDB();
  toast(emp.status==='clocked_in'?'Clocked in!':'Clocked out!');
  showPage('clock');
}

// ===== AI STAFF INSIGHT =====
function aiStaffInsight(){
  const onShift=DB.employees.filter(e=>e.status==='clocked_in');
  const m={};
  DB.sales.forEach(tx=>{ if(!m[tx.cashier])m[tx.cashier]=0; m[tx.cashier]+=tx.items.reduce((s,i)=>s+i.price*i.qty,0); });
  const top=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];
  return `${onShift.length} staff currently on shift (${onShift.map(e=>e.name).join(', ')||'none'}). ${top?`${top[0]} is leading today's sales with ${fmtMoney(top[1])}.`:'No sales recorded yet today.'} Staffing looks ${onShift.length>=2?'adequate':'light'} for current traffic.`;
}

// ===== AI LIVE FEED — FULL VERSION (for AI Activity page) =====
function renderAILiveFeedFull(){
  return `<div style="display:flex;flex-direction:column;gap:2px">${DB.aiLog.map(entry=>{
    const color = entry.color==='green'?'var(--green)':entry.color==='blue'?'var(--blue)':entry.color==='amber'?'var(--amber)':entry.color==='gray'?'var(--gray-400)':'var(--red)';
    const bg = entry.color==='green'?'var(--green-bg)':entry.color==='blue'?'var(--blue-bg)':entry.color==='amber'?'var(--amber-bg)':entry.color==='gray'?'var(--gray-100)':'var(--red-bg)';
    return `<div style="display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--gray-100)">
      <div style="width:30px;height:30px;border-radius:8px;background:${bg};color:${color};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:15px"><i class="ti ${entry.icon||'ti-robot'}"></i></div>
      <div style="flex:1;font-size:13px">${entry.action}</div>
      <div style="font-size:11px;color:var(--gray-400);white-space:nowrap;font-family:monospace">${entry.time}</div>
    </div>`;
  }).join('')}</div>`;
}

// ===== ORDER BY VENDOR =====
function renderVendorOrders(){
  // Group low/needs-reorder items by vendor using existing AI weekly data as baseline
  const groups={};
  DB.inventory.forEach(item=>{
    const weeklyAvg = DB.weeklyAvgForSku(item.id);
    const weeksOfStock = item.stock/(weeklyAvg||1);
    const needsOrder = item.stock<=item.minStock || weeksOfStock<2;
    if(!needsOrder) return;
    if(!groups[item.vendor]) groups[item.vendor]=[];
    const suggestedQty = Math.max(item.minStock*2 - item.stock, Math.round(weeklyAvg*14 - item.stock), 0);
    groups[item.vendor].push({
      item, suggestedQty: Math.max(suggestedQty, item.minStock),
      urgency: item.stock<=item.minStock ? 'critical' : 'medium',
    });
  });
  const vendors=Object.keys(groups);
  if(!vendors.length) return `<div class="alert-card info"><i class="ti ti-check"></i><span>Everything is well-stocked. No vendor orders needed right now.</span></div>`;

  return vendors.map(vendor=>{
    const items=groups[vendor];
    const totalCost=items.reduce((s,x)=>s+x.suggestedQty*x.item.cost,0);
    const criticalCount=items.filter(x=>x.urgency==='critical').length;
    return `<div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title"><i class="ti ti-building-warehouse" style="color:var(--red)"></i> ${vendor}</div>
          <div class="panel-sub">${items.length} item${items.length>1?'s':''} to order ${criticalCount?`· <span style="color:var(--red)">${criticalCount} critical</span>`:''} · Est. cost ${fmtMoney(totalCost)}</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="sendVendorOrder('${vendor.replace(/'/g,"\\'")}')"><i class="ti ti-send"></i> Send Order to ${vendor}</button>
      </div>
      <table><thead><tr><th>Item</th><th>Current Stock</th><th>Min</th><th>Weekly Avg</th><th>Order Qty</th><th>Est. Cost</th><th>Urgency</th></tr></thead><tbody>
      ${items.map(x=>`<tr>
        <td style="font-weight:700">${x.item.name}</td>
        <td><span style="color:${stockColor(x.item)};font-weight:700">${x.item.stock}</span></td>
        <td>${x.item.minStock}</td>
        <td>${DB.weeklyAvgForSku(x.item.id).toFixed(1)}/day</td>
        <td style="font-weight:800;color:var(--red);font-family:'Space Grotesk',sans-serif">${x.suggestedQty}</td>
        <td>${fmtMoney(x.suggestedQty*x.item.cost)}</td>
        <td><span class="badge ${x.urgency==='critical'?'badge-red':'badge-amber'}">${x.urgency}</span></td>
      </tr>`).join('')}
      </tbody></table>
    </div>`;
  }).join('');
}

async function runVendorOrderAI(){
  const box=document.getElementById('vendor-order-results'); if(!box)return;
  box.innerHTML=`<div class="ai-insight"><i class="ti ti-brain" style="animation:pulse 1s infinite"></i><div><div class="ai-insight-label">AI Analyzing Inventory by Vendor…</div>Reading stock levels, sales velocity, and grouping by supplier.</div></div>`;
  await new Promise(r=>setTimeout(r,600)); // brief delay for perceived analysis
  box.innerHTML=renderVendorOrders();
  DB.logAI('Generated vendor-grouped smart order plan','ti-building-warehouse','red');
  saveDB(); refreshAICards();
  toast('Vendor order plan ready!');
}
function sendVendorOrder(vendor){
  DB.logAI(`Order sent to ${vendor} (AI-generated vendor order plan)`,'ti-send','green');
  saveDB(); refreshAICards();
  toast(`Order sent to ${vendor}!`);
}
