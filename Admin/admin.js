import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, doc, deleteDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const app = initializeApp({ 
    apiKey:"AIzaSyCtb9i-vTz2W8g2nbfJqxYGEphmeJ32w7Y", 
    authDomain:"bwrwsai.firebaseapp.com", 
    projectId:"bwrwsai", 
    storageBucket:"bwrwsai.appspot.com", 
    messagingSenderId:"782123757031", 
    appId:"1:782123757031:web:9165b772993f8441fba142" 
});
const db = getFirestore(app);

/* Toast Notification */
function toast(msg, type='i') {
  const icons = {s:'✓',e:'✕',i:'ℹ'};
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span> ${msg}`;
  document.getElementById('toast-root').appendChild(el);
  setTimeout(()=>{ 
    el.classList.add('out'); 
    setTimeout(()=>el.remove(), 250); 
  }, 3400);
}

/* Date Initialization */
document.getElementById('date-now').textContent = new Date().toLocaleDateString('en-PH',{weekday:'short',year:'numeric',month:'long',day:'numeric'});

/* Sidebar toggle */
document.getElementById('menu-toggle').onclick = () => {
  document.getElementById('sidebar').classList.toggle('open');
};

/* Section switch */
window.showSection = (id, el) => {
  document.querySelectorAll('.page-section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  el.classList.add('active');
};

/* Global keyboard shortcut */
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    document.getElementById('global-search').focus();
  }
  if (e.key === 'Escape') document.getElementById('global-search').blur();
});

let allConsumers = [];

/* Load Firebase data */
onSnapshot(collection(db, 'consumers'), snap => {
  allConsumers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  const pending = allConsumers.filter(c => c.status === 'pending').length;
  document.getElementById('stat-total').textContent = snap.size;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('pending-badge').textContent = pending;
  renderMasterlist(allConsumers);
});

onSnapshot(doc(db,'settings','waterConfig'), snap => {
  const rate = snap.exists() ? snap.data().rate : '0.00';
  document.getElementById('stat-rate').textContent = `₱${rate}`;
  document.getElementById('rate-display-big').textContent = `₱${rate}`;
});

function renderMasterlist(data) {
  const tbody = document.getElementById('master-list-body');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:2rem;color:var(--ink-3)">No consumers registered yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = data.map(r => `
    <tr>
      <td><span class="tag tag-mono">${r.tag}</span></td>
      <td>
        <div style="font-weight:600">${r.name}</div>
        <div style="font-size:.78rem;color:var(--ink-3)">${r.address}</div>
      </td>
      <td>
        <span class="badge ${r.status==='pending' ? 'badge-red' : 'badge-green'}">
          ${r.status === 'pending' ? 'Pending' : 'Active'}
        </span>
      </td>
      <td><button class="btn-ghost-red" onclick="deleteResident('${r.id}')">Remove</button></td>
    </tr>
  `).join('');
}

window.filterMasterlist = () => {
  const q = document.getElementById('adminSearch').value.toLowerCase();
  renderMasterlist(allConsumers.filter(c =>
    c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
  ));
};

window.globalSearch = () => {
  const q = document.getElementById('global-search').value.toLowerCase();
  renderMasterlist(allConsumers.filter(c =>
    c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
  ));
  
  // Navigate to consumer section if searching
  document.querySelectorAll('.page-section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('consumer-mgmt').classList.add('active');
  document.getElementById('nav-consumer').classList.add('active');
};

window.registerConsumer = async () => {
  const name = document.getElementById('res-name').value.trim();
  const addr = document.getElementById('res-address').value.trim();
  if (!name || !addr) { toast('Please fill in both fields', 'e'); return; }
  const dogTag = 'DT-' + (1000 + Math.floor(Math.random() * 9000));
  try {
    await addDoc(collection(db,'consumers'), { tag:dogTag, name, address:addr, status:'pending', createdAt:new Date() });
    document.getElementById('res-name').value = '';
    document.getElementById('res-address').value = '';
    toast(`Consumer ${name} registered as ${dogTag}`, 's');
  } catch(e) { toast('Error: ' + e.message, 'e'); }
};

window.deleteResident = async (id) => {
  if (!confirm('Remove this consumer from the masterlist?')) return;
  try { 
    await deleteDoc(doc(db,'consumers',id)); 
    toast('Consumer removed','s'); 
  } catch(e) { 
    toast('Error: ' + e.message,'e'); 
  }
};

window.updateRate = async () => {
  const val = document.getElementById('rate-input').value;
  if (!val) { toast('Please enter a rate value','e'); return; }
  try {
    await setDoc(doc(db,'settings','waterConfig'),{ rate: parseFloat(val).toFixed(2) });
    document.getElementById('rate-input').value = '';
    toast(`System rate updated to ₱${parseFloat(val).toFixed(2)}/m³`,'s');
  } catch(e) { toast('Error: ' + e.message,'e'); }
};