// ===== RA SOLUTION — DATA STORE =====
const DB = {
  store: { name:'Sunrise C-Store', address:'1240 Main St, Dallas TX 75201', tax:8.25, googleReviewUrl:'https://g.page/r/your-store-id/review' },

  users:[
    {username:'owner',  password:'1234',role:'owner',  name:'Alex Johnson', color:'#E8001D'},
    {username:'manager',password:'1234',role:'manager',name:'Maria Garcia',  color:'#0D9E5A'},
    {username:'vendor', password:'1234',role:'vendor', name:'Tom Williams',  color:'#0A6EBD'},
  ],

  inventory:[
    {id:'SKU001',name:"Lay's Classic 1oz",    cat:'Snacks',   cost:0.75, price:1.25, stock:142,minStock:30, vendor:'SnackCo',         barcode:'012345678901',unit:'bag'},
    {id:'SKU002',name:'Red Bull 8.4oz',        cat:'Beverages',cost:1.10, price:2.49, stock:8,  minStock:24, vendor:'RedBull Dist',    barcode:'012345678902',unit:'can'},
    {id:'SKU003',name:'Marlboro Red King',      cat:'Tobacco',  cost:7.20, price:10.99,stock:45, minStock:20, vendor:'Philip Morris',   barcode:'012345678903',unit:'pack'},
    {id:'SKU004',name:'5-Hour Energy 1.93oz',  cat:'Beverages',cost:1.40, price:3.49, stock:6,  minStock:12, vendor:'Living Essentials',barcode:'012345678904',unit:'bottle'},
    {id:'SKU005',name:'Snickers 1.86oz',       cat:'Candy',    cost:0.55, price:1.29, stock:89, minStock:40, vendor:'Mars Inc',        barcode:'012345678905',unit:'bar'},
    {id:'SKU006',name:'Gatorade Fruit Punch 32oz',cat:'Beverages',cost:0.90,price:2.19,stock:52,minStock:30,vendor:'PepsiCo',         barcode:'012345678906',unit:'bottle'},
    {id:'SKU007',name:'Bic Classic Lighter',   cat:'Misc',     cost:0.40, price:1.49, stock:33, minStock:20, vendor:'Bic Corp',        barcode:'012345678907',unit:'unit'},
    {id:'SKU008',name:'Newport 100s Box',       cat:'Tobacco',  cost:7.50, price:11.49,stock:3,  minStock:20, vendor:'Reynolds',        barcode:'012345678908',unit:'pack'},
    {id:'SKU009',name:'Cheetos Crunchy 1oz',   cat:'Snacks',   cost:0.70, price:1.19, stock:98, minStock:30, vendor:'SnackCo',         barcode:'012345678909',unit:'bag'},
    {id:'SKU010',name:'Monster Energy 16oz',   cat:'Beverages',cost:1.50, price:3.29, stock:28, minStock:24, vendor:'Monster Beverage',barcode:'012345678910',unit:'can'},
    {id:'SKU011',name:'Pepsi 20oz Bottle',     cat:'Beverages',cost:0.60, price:1.89, stock:64, minStock:36, vendor:'PepsiCo',         barcode:'012345678911',unit:'bottle'},
    {id:'SKU012',name:'Kit Kat 1.5oz',         cat:'Candy',    cost:0.60, price:1.39, stock:55, minStock:30, vendor:'Nestle',          barcode:'012345678912',unit:'bar'},
    {id:'SKU013',name:'Camel Blue King',        cat:'Tobacco',  cost:7.00, price:10.49,stock:18, minStock:20, vendor:'Reynolds',        barcode:'012345678913',unit:'pack'},
    {id:'SKU014',name:'Doritos Nacho 1oz',     cat:'Snacks',   cost:0.72, price:1.25, stock:110,minStock:30, vendor:'SnackCo',         barcode:'012345678914',unit:'bag'},
    {id:'SKU015',name:'Aquafina 16.9oz',       cat:'Beverages',cost:0.30, price:0.99, stock:200,minStock:48, vendor:'PepsiCo',         barcode:'012345678915',unit:'bottle'},
    {id:'SKU016',name:'Tylenol Extra Strength 24ct',cat:'OTC', cost:3.20, price:6.99, stock:12, minStock:10, vendor:'J&J',             barcode:'012345678916',unit:'box'},
    {id:'SKU017',name:'Rolling Papers 1¼',     cat:'Misc',     cost:0.50, price:1.99, stock:40, minStock:15, vendor:'OCB',             barcode:'012345678917',unit:'pack'},
    {id:'SKU018',name:'Red Bull Sugar Free 8.4oz',cat:'Beverages',cost:1.10,price:2.49,stock:14,minStock:24,vendor:'RedBull Dist',    barcode:'012345678918',unit:'can'},
  ],

  invoices:[
    {id:'INV-2026-001',vendor:'SnackCo',         date:'2026-06-08',due:'2026-06-22',total:340.50,status:'paid',   notes:''},
    {id:'INV-2026-002',vendor:'PepsiCo',          date:'2026-06-07',due:'2026-06-21',total:214.00,status:'pending',notes:'Net 14 terms'},
    {id:'INV-2026-003',vendor:'RedBull Dist',     date:'2026-06-06',due:'2026-06-20',total:132.00,status:'paid',   notes:''},
    {id:'INV-2026-004',vendor:'Reynolds',         date:'2026-05-25',due:'2026-06-08',total:450.00,status:'overdue',notes:'PAST DUE — 2nd notice'},
    {id:'INV-2026-005',vendor:'Mars Inc',         date:'2026-06-04',due:'2026-06-18',total:165.00,status:'paid',   notes:''},
    {id:'INV-2026-006',vendor:'Monster Beverage', date:'2026-06-03',due:'2026-06-17',total:72.00, status:'pending',notes:''},
    {id:'INV-2026-007',vendor:'Philip Morris',    date:'2026-06-01',due:'2026-06-15',total:360.00,status:'overdue',notes:'Contact rep'},
  ],

  // pending price changes awaiting manager approval (from invoice uploads)
  pendingPrices:[
    {id:'PP001', skuId:'SKU006', itemName:'Gatorade Fruit Punch 32oz', oldCost:0.90, newCost:1.05, oldPrice:2.19, suggestedPrice:2.59, margin:40, source:'Invoice INV-2026-002 (PepsiCo)', status:'pending'},
  ],

  deliveries:[
    {vendor:'SnackCo',          item:"Lay's Classic 1oz",   skuId:'SKU001',brought:50,sold:32,date:'2026-06-08'},
    {vendor:'PepsiCo',          item:'Gatorade Fruit Punch', skuId:'SKU006',brought:48,sold:15,date:'2026-06-07'},
    {vendor:'RedBull Dist',     item:'Red Bull 8.4oz',       skuId:'SKU002',brought:24,sold:16,date:'2026-06-06'},
    {vendor:'Mars Inc',         item:'Snickers 1.86oz',      skuId:'SKU005',brought:100,sold:42,date:'2026-06-04'},
    {vendor:'Reynolds',         item:'Newport 100s Box',     skuId:'SKU008',brought:25,sold:22,date:'2026-05-25'},
    {vendor:'Monster Beverage', item:'Monster Energy 16oz',  skuId:'SKU010',brought:48,sold:20,date:'2026-06-03'},
    {vendor:'SnackCo',          item:'Cheetos Crunchy 1oz',  skuId:'SKU009',brought:96,sold:30,date:'2026-06-08'},
  ],

  sales:[
    {id:'TX001',time:'08:12',date:'2026-06-10',items:[{sku:'SKU001',name:"Lay's Classic 1oz",   qty:3,price:1.25,cost:0.75}],cashier:'Maria Garcia', method:'cash'},
    {id:'TX002',time:'08:45',date:'2026-06-10',items:[{sku:'SKU002',name:'Red Bull 8.4oz',       qty:2,price:2.49,cost:1.10}],cashier:'Maria Garcia', method:'card'},
    {id:'TX003',time:'09:10',date:'2026-06-10',items:[{sku:'SKU003',name:'Marlboro Red King',    qty:1,price:10.99,cost:7.20},{sku:'SKU007',name:'Bic Classic Lighter',qty:1,price:1.49,cost:0.40}],cashier:'Maria Garcia',method:'cash'},
    {id:'TX004',time:'09:34',date:'2026-06-10',items:[{sku:'SKU005',name:'Snickers 1.86oz',      qty:4,price:1.29,cost:0.55}],cashier:'Maria Garcia', method:'cash'},
    {id:'TX005',time:'10:02',date:'2026-06-10',items:[{sku:'SKU006',name:'Gatorade Fruit Punch', qty:3,price:2.19,cost:0.90}],cashier:'Alex Johnson', method:'card'},
    {id:'TX006',time:'10:30',date:'2026-06-10',items:[{sku:'SKU004',name:'5-Hour Energy 1.93oz', qty:2,price:3.49,cost:1.40}],cashier:'Alex Johnson', method:'card'},
    {id:'TX007',time:'11:15',date:'2026-06-10',items:[{sku:'SKU001',name:"Lay's Classic 1oz",    qty:5,price:1.25,cost:0.75},{sku:'SKU015',name:'Aquafina 16.9oz',qty:2,price:0.99,cost:0.30}],cashier:'Maria Garcia',method:'cash'},
    {id:'TX008',time:'11:48',date:'2026-06-10',items:[{sku:'SKU003',name:'Marlboro Red King',    qty:2,price:10.99,cost:7.20}],cashier:'Maria Garcia',method:'cash'},
    {id:'TX009',time:'12:20',date:'2026-06-10',items:[{sku:'SKU010',name:'Monster Energy 16oz',  qty:1,price:3.29,cost:1.50},{sku:'SKU014',name:'Doritos Nacho 1oz',qty:2,price:1.25,cost:0.72}],cashier:'Alex Johnson',method:'card'},
    {id:'TX010',time:'13:05',date:'2026-06-10',items:[{sku:'SKU011',name:'Pepsi 20oz Bottle',    qty:3,price:1.89,cost:0.60}],cashier:'Maria Garcia', method:'cash'},
  ],

  // Daily sales history for last 7 days (for weekly recommendations) — qty sold per SKU per day
  weeklyHistory: {
    'SKU001': [38,42,35,40,37,45,40], // Lay's
    'SKU002': [12,14,11,16,15,18,16], // Red Bull
    'SKU003': [9,7,8,10,9,11,9],
    'SKU004': [4,5,3,6,5,4,5],
    'SKU005': [30,28,32,35,33,38,34],
    'SKU006': [14,12,16,15,13,17,15],
    'SKU007': [3,4,2,3,4,5,3],
    'SKU008': [5,4,6,5,4,6,5],
    'SKU009': [22,20,25,24,22,28,25],
    'SKU010': [10,11,9,12,10,13,11],
    'SKU011': [16,18,15,17,16,19,17],
    'SKU012': [12,10,14,13,11,15,13],
    'SKU013': [6,5,7,6,5,8,6],
    'SKU014': [20,22,19,24,21,26,23],
    'SKU015': [40,38,45,42,40,48,44],
    'SKU016': [2,1,3,2,1,2,2],
    'SKU017': [4,3,5,4,3,6,4],
    'SKU018': [7,6,8,7,6,9,7],
  },

  fuel:{
    unleaded:{label:'Regular 87',  price:3.45,gallons:8420, capacity:10000,deliveries:[{date:'2026-06-05',gallons:5000,cpg:3.25}]},
    premium: {label:'Premium 93',  price:3.89,gallons:5100, capacity:8000, deliveries:[{date:'2026-06-03',gallons:4000,cpg:3.64}]},
    diesel:  {label:'Diesel',       price:3.79,gallons:1800, capacity:6000, deliveries:[{date:'2026-05-28',gallons:3000,cpg:3.52}]},
  },

  // monthly ledger (hisab) — income & expenses
  ledger:[
    {date:'2026-06-01',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1820.40},
    {date:'2026-06-01',type:'expense',category:'Inventory', desc:'SnackCo restock',     amount:340.50},
    {date:'2026-06-02',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1654.20},
    {date:'2026-06-02',type:'income', category:'Fuel',      desc:'Fuel sales',          amount:2240.00},
    {date:'2026-06-03',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1910.75},
    {date:'2026-06-03',type:'expense',category:'Inventory', desc:'Monster Beverage restock', amount:72.00},
    {date:'2026-06-04',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1788.30},
    {date:'2026-06-04',type:'expense',category:'Inventory', desc:'Mars Inc restock',    amount:165.00},
    {date:'2026-06-05',type:'income', category:'Fuel',      desc:'Fuel sales',          amount:2105.50},
    {date:'2026-06-05',type:'expense',category:'Fuel',      desc:'Regular 87 delivery (5000 gal)', amount:16250.00},
    {date:'2026-06-06',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1742.10},
    {date:'2026-06-06',type:'expense',category:'Inventory', desc:'RedBull Dist restock', amount:132.00},
    {date:'2026-06-07',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1899.60},
    {date:'2026-06-07',type:'expense',category:'Inventory', desc:'PepsiCo restock',     amount:214.00},
    {date:'2026-06-08',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:2010.85},
    {date:'2026-06-08',type:'expense',category:'Inventory', desc:'SnackCo restock',     amount:340.50},
    {date:'2026-06-09',type:'income', category:'Sales',     desc:'Daily POS sales',     amount:1655.40},
    {date:'2026-06-10',type:'expense',category:'Utilities', desc:'Electricity bill',    amount:480.00},
    {date:'2026-06-10',type:'expense',category:'Payroll',   desc:'Staff wages (weekly)', amount:1850.00},
  ],

  // Employees — staff roster with clock status
  employees:[
    {id:'EMP001',name:'Maria Garcia',  role:'Manager', color:'#0D9E5A', status:'clocked_in', lastClockIn:'07:58', hoursToday:5.2, hoursWeek:34.5},
    {id:'EMP002',name:'Alex Johnson',  role:'Owner',   color:'#E8001D', status:'clocked_in', lastClockIn:'08:10', hoursToday:5.0, hoursWeek:38.0},
    {id:'EMP003',name:'Tom Williams',  role:'Vendor',  color:'#0A6EBD', status:'clocked_out',lastClockIn:'—',     hoursToday:0,   hoursWeek:18.0},
    {id:'EMP004',name:'Priya Patel',   role:'Cashier', color:'#C47800', status:'clocked_out',lastClockIn:'—',     hoursToday:0,   hoursWeek:29.0},
    {id:'EMP005',name:'Jordan Lee',    role:'Cashier', color:'#0A6EBD', status:'clocked_in', lastClockIn:'09:00', hoursToday:4.0, hoursWeek:31.5},
  ],
  clockLog:[
    {emp:'Maria Garcia',action:'in', time:'07:58', date:'2026-06-10'},
    {emp:'Alex Johnson',action:'in', time:'08:10', date:'2026-06-10'},
    {emp:'Jordan Lee',  action:'in', time:'09:00', date:'2026-06-10'},
    {emp:'Priya Patel', action:'in', time:'07:45', date:'2026-06-10'},
    {emp:'Priya Patel', action:'out',time:'13:00', date:'2026-06-10'},
  ],


  // Action cards shown on dashboard — AI-generated decisions/recommendations
  // status: 'applied' (owner auto-apply / informational), 'pending' (needs approval), 'resolved'
  aiLog:[],
  aiActions:[],

  // ===== COMPUTED =====
  get lowStock(){ return this.inventory.filter(i=>i.stock<=i.minStock); },
  get todayTotals(){
    let rev=0,profit=0,units=0;
    this.sales.forEach(tx=>tx.items.forEach(it=>{rev+=it.price*it.qty;profit+=(it.price-it.cost)*it.qty;units+=it.qty;}));
    return {rev,profit,units,txCount:this.sales.length};
  },
  get topItems(){
    const m={};
    this.sales.forEach(tx=>tx.items.forEach(it=>{
      if(!m[it.name])m[it.name]={qty:0,rev:0,profit:0,sku:it.sku};
      m[it.name].qty+=it.qty;m[it.name].rev+=it.price*it.qty;m[it.name].profit+=(it.price-it.cost)*it.qty;
    }));
    return Object.entries(m).map(([name,v])=>({name,...v})).sort((a,b)=>b.qty-a.qty);
  },
  get monthTotals(){
    const inc=this.ledger.filter(l=>l.type==='income').reduce((s,l)=>s+l.amount,0);
    const exp=this.ledger.filter(l=>l.type==='expense').reduce((s,l)=>s+l.amount,0);
    return {income:inc,expense:exp,net:inc-exp};
  },
  get weeklyTotalForSku(){
    return (skuId)=> (this.weeklyHistory[skuId]||[]).reduce((s,v)=>s+v,0);
  },
  get weeklyAvgForSku(){
    return (skuId)=>{ const h=this.weeklyHistory[skuId]||[]; return h.length? h.reduce((s,v)=>s+v,0)/h.length : 0; };
  },

  // ===== MUTATIONS =====
  addSale(tx){
    this.sales.push(tx);
    tx.items.forEach(it=>{
      const i=this.inventory.find(x=>x.id===it.sku);
      if(i)i.stock=Math.max(0,i.stock-it.qty);
      // push into weekly history (shift window)
      if(!this.weeklyHistory[it.sku]) this.weeklyHistory[it.sku]=[0,0,0,0,0,0,0];
      this.weeklyHistory[it.sku][6]+=it.qty;
    });
    // log income to ledger for today (aggregate handled in reports)
    saveDB();
  },
  addItem(item){this.inventory.push(item);saveDB();},
  updateItem(id,ch){const i=this.inventory.findIndex(x=>x.id===id);if(i>=0)Object.assign(this.inventory[i],ch);saveDB();},
  deleteItem(id){const i=this.inventory.findIndex(x=>x.id===id);if(i>=0)this.inventory.splice(i,1);saveDB();},
  addInvoice(inv){this.invoices.push(inv);saveDB();},
  markPaid(id){const i=this.invoices.find(x=>x.id===id);if(i)i.status='paid';saveDB();},
  logDelivery(d){this.deliveries.push(d);const i=this.inventory.find(x=>x.id===d.skuId);if(i)i.stock+=d.brought;saveDB();},
  logAI(action,icon='ti-robot',color='red'){
    this.aiLog.unshift({time:new Date().toLocaleTimeString(),action,icon,color});
    if(this.aiLog.length>80)this.aiLog.pop();
  },
  addAIAction(action){
    // action: {id,type,icon,title,detail,status,skuId?,payload?,time}
    action.time = action.time || new Date().toLocaleTimeString();
    action.id = action.id || `ACT${Date.now()}${Math.floor(Math.random()*1000)}`;
    this.aiActions.unshift(action);
    if(this.aiActions.length>40) this.aiActions.pop();
    saveDB();
    return action;
  },
  resolveAIAction(id,approved){
    const a=this.aiActions.find(x=>x.id===id);
    if(!a)return;
    a.status = approved?'approved':'rejected';
    saveDB();
    return a;
  },
  addPendingPrice(pp){this.pendingPrices.push(pp);saveDB();},
  resolvePendingPrice(id,approved){
    const idx=this.pendingPrices.findIndex(p=>p.id===id);
    if(idx<0)return;
    const pp=this.pendingPrices[idx];
    if(approved){ this.updateItem(pp.skuId,{cost:pp.newCost,price:pp.suggestedPrice}); this.logAI(`Price approved: ${pp.itemName} → $${pp.suggestedPrice} (cost $${pp.newCost})`); }
    else { this.logAI(`Price change rejected: ${pp.itemName}`); }
    this.pendingPrices.splice(idx,1);
    saveDB();
  },
  addLedgerEntry(entry){ this.ledger.push(entry); saveDB(); },
  clockToggle(empName){
    const emp=this.employees.find(e=>e.name===empName); if(!emp)return;
    const now=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
    if(emp.status==='clocked_out'){
      emp.status='clocked_in'; emp.lastClockIn=now;
      this.clockLog.unshift({emp:empName,action:'in',time:now,date:'2026-06-10'});
    } else {
      emp.status='clocked_out';
      this.clockLog.unshift({emp:empName,action:'out',time:now,date:'2026-06-10'});
    }
    saveDB();
    return emp;
  },
};

function saveDB(){
  const snapshot={
    inventory:DB.inventory,invoices:DB.invoices,deliveries:DB.deliveries,sales:DB.sales,fuel:DB.fuel,
    store:DB.store,aiLog:DB.aiLog,aiActions:DB.aiActions,pendingPrices:DB.pendingPrices,weeklyHistory:DB.weeklyHistory,ledger:DB.ledger,
    employees:DB.employees,clockLog:DB.clockLog
  };
  // Always cache locally for instant reload
  try{localStorage.setItem('ra_db',JSON.stringify(snapshot));}catch(e){}
  flashSyncBadge();
  // Persist to shared storage (visible to all logins) if available — debounced
  if(typeof window!=='undefined' && window.storage && typeof window.storage.set==='function'){
    clearTimeout(window.__raSaveTimer);
    window.__raSaveTimer=setTimeout(()=>{
      window.storage.set('ra_store_data', JSON.stringify(snapshot), true)
        .then(()=>flashSyncBadge())
        .catch(()=>{});
    }, 400);
  }
}

function flashSyncBadge(){
  const b=document.getElementById('sync-badge'); if(!b)return;
  b.style.display='inline-flex';
  clearTimeout(window.__raSyncBadgeTimer);
  window.__raSyncBadgeTimer=setTimeout(()=>{ b.style.display='none'; },1800);
}

function loadDB(){
  // 1. instant local cache so the UI has data immediately
  try{
    const r=localStorage.getItem('ra_db');
    if(r){
      const s=JSON.parse(r);
      ['inventory','invoices','deliveries','sales','fuel','aiLog','aiActions','pendingPrices','weeklyHistory','ledger','employees','clockLog'].forEach(k=>{if(s[k])DB[k]=s[k];});
      if(s.store)Object.assign(DB.store,s.store);
    }
  }catch(e){}

  // 2. then check shared storage for the latest data from any device/login
  if(typeof window!=='undefined' && window.storage && typeof window.storage.get==='function'){
    window.storage.get('ra_store_data', true).then(result=>{
      if(result && result.value){
        try{
          const s=JSON.parse(result.value);
          ['inventory','invoices','deliveries','sales','fuel','aiLog','aiActions','pendingPrices','weeklyHistory','ledger','employees','clockLog'].forEach(k=>{if(s[k])DB[k]=s[k];});
          if(s.store)Object.assign(DB.store,s.store);
          // refresh UI if app already rendered a page
          if(typeof refreshAfterLoad==='function') refreshAfterLoad();
        }catch(e){}
      }
    }).catch(()=>{});
  }
}
loadDB();

