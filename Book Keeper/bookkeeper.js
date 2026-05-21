// SHARED DATA HANDLER
let bills = JSON.parse(localStorage.getItem('bk_bills')) || [];
let customers = JSON.parse(localStorage.getItem('bk_customers')) || [
  {tag: 'DT-101', unit: 'Unit 101', name: 'Juan Dela Cruz', contact: '0912-345-6789'}
];

function save() {
    localStorage.setItem('bk_bills', JSON.stringify(bills));
    localStorage.setItem('bk_customers', JSON.stringify(customers));
}

// TOAST SYSTEM
function toast(msg, type='s') {
  const root = document.getElementById('toast-root');
  if(!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = msg;
  root.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3000);
}

// MODAL CONTROLS
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// SHARED SEARCH
function handleSearch(val) {
  const filter = val.toLowerCase();
  const rows = document.querySelectorAll('tbody tr');
  rows.forEach(row => {
    row.style.display = row.innerText.toLowerCase().includes(filter) ? '' : 'none';
  });
}

// BILLING LOGIC
function submitBill() {
  const customer = document.getElementById('bill-customer').value;
  const reading = document.getElementById('bill-reading').value;
  const rate = document.getElementById('bill-rate').value;
  if(!customer || !reading) return toast("Fill all fields", "e");

  const total = (parseFloat(reading) * parseFloat(rate)).toFixed(2);
  const newBill = {
    id: 'INV-' + Date.now(),
    dogTag: 'DT-' + Math.floor(100 + Math.random()*899),
    date: new Date().toISOString().split('T')[0],
    customer, reading, total, rate,
    status: 'Pending'
  };

  bills.unshift(newBill);
  save();
  renderBillingPage();
  closeModal('bill-modal');
  toast("Bill Generated!");
}

function markPaid(id) {
  const idx = bills.findIndex(b => b.id === id);
  if(idx !== -1) {
    bills[idx].status = 'Paid';
    save();
    renderBillingPage();
    toast("Marked as Paid");
  }
}

// CUSTOMER LOGIC
function submitCustomer() {
  const name = document.getElementById('cust-name').value;
  const unit = document.getElementById('cust-unit').value;
  const tag = document.getElementById('cust-tag').value;
  if(!name || !tag) return toast("Name and ID required", "e");
  
  customers.unshift({tag, unit, name, contact: 'N/A'});
  save();
  renderCustomerPage();
  closeModal('cust-modal');
  toast("Resident Added");
}

// PAGE RENDERING
function renderBillingPage() {
  const billTable = document.getElementById('billing-table-body');
  if(!billTable) return;
  
  billTable.innerHTML = bills.map(b => `
    <tr>
      <td><span class="tag-mono">${b.dogTag}</span></td>
      <td>${b.date}</td>
      <td>${b.customer}</td>
      <td>${b.reading} m³</td>
      <td>₱${b.total}</td>
      <td><span class="badge ${b.status==='Paid'?'badge-green':'badge-amber'}">${b.status}</span></td>
      <td>
        <a href="invoice.html?customer=${b.customer}&reading=${b.reading}&rate=${b.rate}&total=${b.total}" class="btn-view">View</a>
        ${b.status==='Pending' ? `<button class="btn-view" style="color:var(--green); margin-left:5px" onclick="markPaid('${b.id}')">Pay</button>` : ''}
      </td>
    </tr>
  `).join('') || '<tr><td colspan="7" style="text-align:center; padding:2rem">No logs found</td></tr>';

  const paidBills = bills.filter(b => b.status === 'Paid');
  const totalColl = paidBills.reduce((acc, curr) => acc + parseFloat(curr.total), 0);
  if(document.getElementById('stat-total')) {
      document.getElementById('stat-total').innerText = bills.length;
      document.getElementById('stat-paid').innerText = paidBills.length;
      document.getElementById('stat-pending').innerText = bills.length - paidBills.length;
      document.getElementById('stat-collected').innerText = `₱${totalColl.toFixed(2)}`;
  }
}

function renderInvoiceListPage() {
  const invTable = document.getElementById('invoice-archive-body');
  if(!invTable) return;
  invTable.innerHTML = bills.map(b => `
    <tr>
      <td>${b.id}</td>
      <td>${b.customer}</td>
      <td>${b.date}</td>
      <td>₱${b.total}</td>
      <td><a href="invoice.html?customer=${b.customer}&reading=${b.reading}&rate=${b.rate}&total=${b.total}" class="btn-view">Open</a></td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center; padding:2rem">Archive empty</td></tr>';
}

function renderCustomerPage() {
  const custTable = document.getElementById('customer-table-body');
  if(!custTable) return;
  custTable.innerHTML = customers.map(c => `
    <tr>
      <td><span class="tag-mono">${c.tag}</span></td>
      <td>${c.unit}</td>
      <td>${c.name}</td>
      <td>${c.contact}</td>
      <td><button class="btn-view">Edit</button></td>
    </tr>
  `).join('');
}

// INIT BASED ON FILE
window.onload = () => {
    renderBillingPage();
    renderInvoiceListPage();
    renderCustomerPage();
};