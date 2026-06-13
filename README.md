# RA SOLUTION — Store Intelligence System

A "register tape" themed AI store OS — warm paper background, ink black, ember red, and mint green accents, with monospace numerals throughout for that receipt/terminal feel. Fully mobile-responsive (sidebar becomes a bottom tab bar on phones, tables become stacked cards).

---

## Data Persistence — Saves Automatically, Shared Across Logins

All store data (inventory, sales, invoices, ledger, employees, AI activity, pending approvals) saves automatically:
- A "Saved" indicator flashes in the top bar after every change
- Data is shared — owner, manager, and vendor logins all see the same live store data
- A local cache also keeps things working instantly even offline
- Settings → "Reset All Data" wipes everything back to the demo starting state (use with care — it's shared)

---

## NEW: Landing Page
Opening the app shows a landing page explaining what RA SOLUTION does, with a "Launch App" button leading to login.

---

## SETUP — ADD YOUR API KEY (for AI features)

Open `js/ai.js`, find `callClaude`, and add to the headers:

```javascript
headers: {
  'Content-Type': 'application/json',
  'x-api-key': 'YOUR_ANTHROPIC_API_KEY_HERE',
  'anthropic-version': '2023-06-01',
},
```

Get a key at console.anthropic.com. Without it, every feature still works using built-in smart fallback logic.

---

## Deploy

Unzip → open `index.html` directly. Or run `npx serve .` for local network access. Or upload the folder to any web host.

---

## Login Accounts

| Username | Password | Role |
|---|---|---|
| owner | 1234 | Owner |
| manager | 1234 | Manager |
| vendor | 1234 | Vendor |

---

## How AI Autonomy Works

- **Owner**: AI auto-applies price updates, stock changes, and invoice records immediately — and logs everything to the AI Activity Feed for transparency.
- **Manager / Vendor**: AI prepares the same changes but places them in the "AI Recommended Actions" queue on the Dashboard — approve or reject with one click.

---

## AI Command Center (Dashboard)
- **AI Daily Briefing** — auto-generated on load, summarizes performance and the #1 action to take
- **AI Recommended Actions** — cards for reorders, repricing, invoices, and insights. Owner sees "Auto-applied"; manager/vendor see Approve/Reject
- **Live AI Activity Feed** — real-time scroll of every AI action (scans, sales, price changes, clock-ins, vendor orders)
- **Run Full AI Scan** button — triggers AI to analyze pricing, stock, and invoices all at once

---

## Everything Modisoft Has — Plus AI

### Inventory (connected live to POS)
- Available stock vs sold-today, per item
- Out-of-stock and low-stock flags
- "Selling Most" — live top seller pulled from today's transactions
- "Should Order" — items below minimum, with direct link to vendor ordering

### Smart Ordering
- **Weekly Orders** — 7-day sales history per item + AI order plan
- **Order by Vendor** — AI groups everything that needs reordering by company (SnackCo, PepsiCo, RedBull Dist, etc.) into one consolidated order per supplier, with quantities and estimated cost

### Pricing via Invoice Upload
- AI reads invoices, matches line items to SKUs, suggests new prices at 40% margin
- Owner: auto-applied immediately. Manager/Vendor: approval queue on Pricing page

### Invoice Tracking
- Paid/pending/overdue tracking; AI-scanned invoices auto-create records

### Daily Reports & Live Sales
- Live transaction feed, best sellers, closing summary, by-cashier breakdown

### Employee Management
- **Clock In/Out** — staff clock in/out from the dashboard; live "who's on shift" view
- **Employees** — roster with hours, status, sales & profit per employee, performance ranking

### Monthly Hisab (Ledger)
- Income vs expenses by category, net profit, manual entries, export/print

### Fuel Management
- Tank levels, deliveries, pricing per grade

### Free Google Review Card
- Printable QR card linking to your Google review page

---

## Files
```
rasolution/
├── index.html       (landing + login + app shell)
├── css/style.css
└── js/
    ├── data.js       (inventory, sales, ledger, employees, AI action queue)
    ├── ai.js          (Claude API calls)
    ├── app.js          (auth, nav, POS, clock, exports)
    ├── pages.js        (all pages incl. AI Command Center, Vendor Orders, Employees)
    └── modals.js       (all dialogs)
```
