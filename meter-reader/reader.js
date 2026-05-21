import { db } from '../firebase-config.js';
import { collection, onSnapshot, doc, updateDoc, query } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let systemRate = 0;
let selectedDocId = null;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('date-now').innerText = new Date().toDateString();
    syncSystemSettings();
    loadConsumerList(); 
});

// --- FIREBASE SYNC ---
function syncSystemSettings() {
    onSnapshot(doc(db, "settings", "waterConfig"), (docSnap) => {
        systemRate = docSnap.exists() ? parseFloat(docSnap.data().rate) : 5.00;
        document.getElementById('display-rate').innerText = `₱${systemRate.toFixed(2)} / m³`;
    });
}

function loadConsumerList() {
    onSnapshot(collection(db, "consumers"), (snapshot) => {
        const tbody = document.getElementById('reader-list-body');
        tbody.innerHTML = '';

        snapshot.forEach((docSnap) => {
            const r = docSnap.data();
            const id = docSnap.id;
            const isDone = r.status === 'completed';
            
            tbody.innerHTML += `
                <tr>
                    <td><b>${r.name}</b><br><small style="color:gray;">${r.tag}</small></td>
                    <td><span class="badge" style="background-color: ${isDone ? '#2ecc71' : '#e74c3c'}; color: white;">
                        ${isDone ? 'LOGGED' : 'PENDING'}</span>
                    </td>
                    <td><span style="font-size:0.8rem;">● Active</span></td>
                    <td style="font-weight: 600;">${isDone ? `₱${r.total_bill}` : '---'}</td>
                    <td>
                        ${isDone ? `<button disabled style="opacity:0.5;">✔ Saved</button>` : 
                        `<button class="btn-confirm" onclick="openReadingModal('${id}', '${r.name}')">Enter Reading</button>`}
                    </td>
                </tr>
            `;
        });
    });
}

// --- METER READING MODAL ---
window.openReadingModal = function(id, name) {
    selectedDocId = id;
    document.getElementById('target-name').innerText = name;
    document.getElementById('reading-modal').style.display = 'flex';
}

window.closeModal = function() {
    document.getElementById('reading-modal').style.display = 'none';
}

window.saveReading = async function() {
    const currentVal = parseFloat(document.getElementById('meter-input').value);
    if(isNaN(currentVal) || currentVal < 0) return alert("Valid reading required.");

    try {
        const total = (currentVal * systemRate).toFixed(2);
        await updateDoc(doc(db, "consumers", selectedDocId), {
            status: 'completed',
            currentReading: currentVal,
            total_bill: total,
            readingDate: new Date().toLocaleDateString()
        });
        closeModal();
        document.getElementById('meter-input').value = '';
    } catch (e) {
        alert("Error: " + e.message);
    }
}

// --- ACCOUNT SETTINGS (PROFILE UPDATE) ---
window.openSettingsModal = function() {
    document.getElementById('settings-modal').style.display = 'flex';
    document.getElementById('edit-name').value = document.getElementById('current-user-name').innerText;
}

window.closeSettingsModal = function() {
    document.getElementById('settings-modal').style.display = 'none';
}

window.saveAccountSettings = function() {
    const newName = document.getElementById('edit-name').value;
    const photoInput = document.getElementById('edit-photo-file');
    const sidebarPhoto = document.getElementById('display-photo'); // This matches your HTML ID

    // 1. Update the Name
    if(newName) {
        document.getElementById('current-user-name').innerText = newName;
    }

    // 2. Update the Photo using FileReader
    if (photoInput.files && photoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            // Update the sidebar image source to the selected file
            sidebarPhoto.src = e.target.result;
        };
        reader.readAsDataURL(photoInput.files[0]);
    }

    alert("Profile Updated locally!");
    closeSettingsModal();
}