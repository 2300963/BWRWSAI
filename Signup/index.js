import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCtb9i-vTz2W8g2nbfJqxYGEphmeJ32w7Y",
  authDomain: "bwrwsai.firebaseapp.com",
  projectId: "bwrwsai",
  storageBucket: "bwrwsai.appspot.com",
  messagingSenderId: "782123757031",
  appId: "1:782123757031:web:9165b772993f8441fba142"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  el.innerHTML = `<span style="font-size:1rem">${icons[type]}</span> ${msg}`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => { el.classList.add('fade-out'); setTimeout(() => el.remove(), 300); }, 3500);
}

window.switchTab = (tab) => {
  const loginForm   = document.getElementById('login-form');
  const signupForm  = document.getElementById('signup-form');
  const slider      = document.getElementById('tab-slider');
  const tabLogin    = document.getElementById('tab-login');
  const tabSignup   = document.getElementById('tab-signup');
  if (tab === 'login') {
    loginForm.classList.add('active');   signupForm.classList.remove('active');
    tabLogin.classList.add('active');    tabSignup.classList.remove('active');
    slider.classList.remove('right');
  } else {
    signupForm.classList.add('active');  loginForm.classList.remove('active');
    tabSignup.classList.add('active');   tabLogin.classList.remove('active');
    slider.classList.add('right');
  }
};

window.toggleEye = (inputId, btn) => {
  const inp = document.getElementById(inputId);
  const open = btn.querySelector('.eye-open');
  const shut = btn.querySelector('.eye-shut');
  if (inp.type === 'password') {
    inp.type = 'text'; open.style.display = 'none'; shut.style.display = '';
  } else {
    inp.type = 'password'; open.style.display = ''; shut.style.display = 'none';
  }
};

function setMsg(id, msg, type) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.className = `field-msg ${msg ? 'show ' + type : ''}`;
}

window.validateName = () => {
  const v = document.getElementById('su-name').value.trim();
  setMsg('su-name-msg', v.length < 2 ? 'Enter your full name' : '✓ Looks good', v.length >= 2 ? 'ok' : 'err');
};

window.validateEmail = () => {
  const v = document.getElementById('su-email').value;
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  setMsg('su-email-msg', v ? (ok ? '✓ Valid email' : 'Enter a valid email address') : '', ok ? 'ok' : 'err');
};

window.validatePassword = () => {
  const v = document.getElementById('su-pass').value;
  const fill = document.getElementById('strength-fill');
  let strength = 0;
  if (v.length >= 8) strength++;
  if (/[A-Z]/.test(v)) strength++;
  if (/[0-9]/.test(v)) strength++;
  if (/[^A-Za-z0-9]/.test(v)) strength++;
  const colors = ['#f04057','#f5a623','#1a6bfa','#12c48b'];
  const labels = ['Too weak','Fair','Good','Strong'];
  fill.style.width = `${strength * 25}%`;
  fill.style.background = colors[strength - 1] || '#e2e8f0';
  setMsg('su-pass-msg', v ? `${labels[strength - 1] || ''}` : '', strength >= 2 ? 'ok' : 'err');
};

window.validateConfirm = () => {
  const p = document.getElementById('su-pass').value;
  const c = document.getElementById('su-confirm').value;
  setMsg('su-confirm-msg', c ? (p === c ? '✓ Passwords match' : 'Passwords do not match') : '', p === c ? 'ok' : 'err');
};

function setLoading(btnId, on) {
  document.getElementById(btnId).classList.toggle('loading', on);
}

window.handleLogin = async () => {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  if (!email || !pass) { toast('Please fill in all fields', 'error'); return; }
  setLoading('login-btn', true);
  try {
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    if (!snap.exists()) throw new Error('User record not found');
    const role = snap.data().role;
    toast('Login successful! Redirecting…', 'success');
    setTimeout(() => {
      const map = { admin: '../Admin/admin.html', bookkeeper: '../Book Keeper/bookkeeper.html', reader: '../meter-reader/reader.html' };
      window.location.href = map[role] || '../meter-reader/reader.html';
    }, 1200);
  } catch (e) {
    setLoading('login-btn', false);
    toast(e.message, 'error');
  }
};

window.handleSignup = async () => {
  const name    = document.getElementById('su-name').value.trim();
  const email   = document.getElementById('su-email').value.trim();
  const pass    = document.getElementById('su-pass').value;
  const confirm = document.getElementById('su-confirm').value;
  const role    = document.getElementById('su-role').value;
  if (!name || !email || !pass || !confirm) { toast('Please fill in all fields', 'error'); return; }
  if (pass !== confirm) { toast('Passwords do not match', 'error'); return; }
  setLoading('signup-btn', true);
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await setDoc(doc(db, 'users', cred.user.uid), { fullName: name, email, role, createdAt: new Date() });
    toast('Account created! Please sign in.', 'success');
    setTimeout(() => switchTab('login'), 1500);
  } catch (e) {
    toast(e.message, 'error');
  } finally {
    setLoading('signup-btn', false);
  }
};