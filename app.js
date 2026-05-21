/* ================================================
   RAJA CLUB ATHLETIC — APP.JS
   ================================================ */

// ── LOADER ──────────────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }, 1900);
  document.body.style.overflow = 'hidden';
});

// ── HEADER SCROLL ────────────────────────────────
window.addEventListener('scroll', () => {
  const header = document.getElementById('main-header');
  if (header) {
    header.style.boxShadow = window.scrollY > 50
      ? '0 4px 30px rgba(0,0,0,0.15)'
      : '0 2px 20px rgba(0,0,0,0.08)';
  }

  // Back to top
  const btn = document.getElementById('back-to-top');
  if (btn) {
    btn.classList.toggle('visible', window.scrollY > 400);
  }

  // Stats counter
  animateStats();
});

// ── BACK TO TOP ──────────────────────────────────
const backBtn = document.getElementById('back-to-top');
if (backBtn) {
  backBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ── HAMBURGER MENU ───────────────────────────────
const hamburger = document.getElementById('hamburger');
const mainNav = document.getElementById('main-nav');
if (hamburger && mainNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mainNav.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mainNav.contains(e.target)) {
      hamburger.classList.remove('open');
      mainNav.classList.remove('open');
    }
  });
}

// ── CART (localStorage) ──────────────────────────
let cart = JSON.parse(localStorage.getItem('rajaCart') || '[]');

function updateCartCount() {
  const counts = document.querySelectorAll('#cart-count');
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  counts.forEach(c => c.textContent = total);
}

function addToCart(name, price, btn) {
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  localStorage.setItem('rajaCart', JSON.stringify(cart));
  updateCartCount();
  renderCartItems();
  showToast(`✅ "${name}" ajouté au panier !`, 'success');

  if (btn) {
    const original = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Ajouté !';
    btn.classList.add('added');
    setTimeout(() => {
      btn.innerHTML = original;
      btn.classList.remove('added');
    }, 2000);
  }
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  localStorage.setItem('rajaCart', JSON.stringify(cart));
  updateCartCount();
  renderCartItems();
}

function renderCartItems() {
  const list = document.getElementById('cart-items-list');
  const total = document.getElementById('cart-total');
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = '<div class="cart-empty"><i class="fas fa-shopping-cart"></i><p>Votre panier est vide</p></div>';
    if (total) total.textContent = '0 MAD';
    return;
  }

  let html = '';
  let sum = 0;
  cart.forEach(item => {
    sum += item.price * item.qty;
    html += `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name} ${item.qty > 1 ? `x${item.qty}` : ''}</div>
          <div class="cart-item-price">${item.price * item.qty} MAD</div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.name}')"><i class="fas fa-trash"></i></button>
      </div>
    `;
  });
  list.innerHTML = html;
  if (total) total.textContent = sum + ' MAD';
}

function toggleCart() {
  const panel = document.getElementById('cart-panel');
  const overlay = document.getElementById('cart-overlay');
  if (!panel) return;
  panel.classList.toggle('hidden');
  if (overlay) overlay.classList.toggle('hidden');
  renderCartItems();
}

// ── CHECKOUT PAGE ────────────────────────────────
function initCheckout() {
  const itemsDiv = document.getElementById('checkout-items');
  const subtotal = document.getElementById('co-subtotal');
  const totalEl = document.getElementById('co-total');
  if (!itemsDiv) return;

  if (cart.length === 0) {
    itemsDiv.innerHTML = '<p style="color:var(--gray);font-size:14px">Aucun article dans le panier</p>';
    return;
  }

  let sum = 0;
  let html = '';
  cart.forEach(item => {
    sum += item.price * item.qty;
    html += `<div class="checkout-item"><span>${item.name} x${item.qty}</span><span>${item.price * item.qty} MAD</span></div>`;
  });
  itemsDiv.innerHTML = html;
  if (subtotal) subtotal.textContent = sum + ' MAD';
  if (totalEl) totalEl.textContent = sum + ' MAD';
}

function processPayment() {
  const name = document.getElementById('co-name');
  const email = document.getElementById('co-email');
  const address = document.getElementById('co-address');
  const card = document.getElementById('co-card');
  const expiry = document.getElementById('co-expiry');
  const cvv = document.getElementById('co-cvv');

  if (!name || !name.value.trim()) { showToast('⚠️ Veuillez entrer votre nom', 'error'); return; }
  if (!email || !email.value.trim()) { showToast('⚠️ Veuillez entrer votre email', 'error'); return; }
  if (!address || !address.value.trim()) { showToast('⚠️ Veuillez entrer votre adresse', 'error'); return; }
  if (!card || card.value.replace(/\s/g,'').length < 16) { showToast('⚠️ Numéro de carte invalide', 'error'); return; }
  if (!expiry || expiry.value.length < 5) { showToast('⚠️ Date d\'expiration invalide', 'error'); return; }
  if (!cvv || cvv.value.length < 3) { showToast('⚠️ CVV invalide', 'error'); return; }

  const btn = document.querySelector('.btn-pay');
  if (btn) {
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Traitement en cours...';
    btn.disabled = true;
  }

  setTimeout(() => {
    const ref = 'RAJA-' + Math.random().toString(36).substring(2,10).toUpperCase();
    document.getElementById('checkout-form-section').classList.add('hidden');
    const success = document.getElementById('payment-success');
    if (success) {
      success.classList.remove('hidden');
      const refEl = document.getElementById('order-ref');
      if (refEl) refEl.textContent = ref;
    }
    cart = [];
    localStorage.setItem('rajaCart', JSON.stringify(cart));
    updateCartCount();
  }, 2500);
}

function formatCard(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = val.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 4);
  if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2);
  input.value = val;
}

// ── HERO SLIDER ──────────────────────────────────
let currentSlide = 0;
const slides = document.querySelectorAll('.hero-slide');
const dots = document.querySelectorAll('.dot');

function goToSlide(index) {
  if (slides.length === 0) return;
  slides[currentSlide].classList.remove('active');
  if (dots[currentSlide]) dots[currentSlide].classList.remove('active');
  currentSlide = index % slides.length;
  slides[currentSlide].classList.add('active');
  if (dots[currentSlide]) dots[currentSlide].classList.add('active');
}

if (slides.length > 0) {
  setInterval(() => goToSlide(currentSlide + 1), 5000);
}

// ── COUNTDOWN TIMER ──────────────────────────────
function startCountdown() {
  const target = new Date('2025-01-15T20:00:00');
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  if (!daysEl) return;

  function update() {
    const now = new Date();
    const diff = target - now;
    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
    secsEl.textContent = String(secs).padStart(2, '0');
  }
  update();
  setInterval(update, 1000);
}
startCountdown();

// ── STATS COUNTER ────────────────────────────────
let statsAnimated = false;
function animateStats() {
  if (statsAnimated) return;
  const statSection = document.querySelector('.stats-section');
  if (!statSection) return;
  const rect = statSection.getBoundingClientRect();
  if (rect.top < window.innerHeight - 100) {
    statsAnimated = true;
    document.querySelectorAll('.stat-number').forEach(el => {
      const target = parseInt(el.getAttribute('data-target'));
      if (!target) return;
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = target.toLocaleString();
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current).toLocaleString();
        }
      }, 16);
    });
  }
}

// ── FILTER MATCHES ───────────────────────────────
function filterMatches(type) {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  document.querySelectorAll('.match-card').forEach(card => {
    const cardType = card.getAttribute('data-type') || '';
    if (type === 'all' || cardType.includes(type)) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

// ── FILTER PRODUCTS ──────────────────────────────
function filterProducts(category) {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  document.querySelectorAll('.product-card-shop').forEach(card => {
    if (category === 'all' || card.getAttribute('data-category') === category) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

// ── FILTER GALLERY ───────────────────────────────
function filterGallery(type) {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  document.querySelectorAll('.gallery-item').forEach(item => {
    if (type === 'all' || item.getAttribute('data-type') === type) {
      item.classList.remove('hidden');
    } else {
      item.classList.add('hidden');
    }
  });
}

// ── LIGHTBOX ─────────────────────────────────────
let allImages = [];
let lightboxIndex = 0;

function openLightbox(el) {
  const img = el.querySelector('img');
  if (!img) return;
  allImages = Array.from(document.querySelectorAll('.gallery-item img')).map(i => i.src);
  lightboxIndex = allImages.indexOf(img.src);
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  if (lightbox && lbImg) {
    lbImg.src = img.src;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  }
}

function prevImage() {
  if (allImages.length === 0) return;
  lightboxIndex = (lightboxIndex - 1 + allImages.length) % allImages.length;
  document.getElementById('lightbox-img').src = allImages[lightboxIndex];
}

function nextImage() {
  if (allImages.length === 0) return;
  lightboxIndex = (lightboxIndex + 1) % allImages.length;
  document.getElementById('lightbox-img').src = allImages[lightboxIndex];
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') prevImage();
  if (e.key === 'ArrowRight') nextImage();
});

// ── TICKETS LOGIC ────────────────────────────────
let selectedMatch = null;
let selectedZone = null;
let zonePrice = 0;
let ticketQty = 1;

function selectMatch(el, match, date, comp) {
  document.querySelectorAll('.match-select-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  selectedMatch = { match, date, comp };
  const btn = document.getElementById('btn-step1');
  if (btn) btn.disabled = false;
}

function selectZone(el, zone, price) {
  document.querySelectorAll('.zone-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.zone-card').forEach(c => {
    if (c.getAttribute('data-zone') === zone) c.classList.add('selected');
  });
  selectedZone = zone;
  zonePrice = price;
  const btn = document.getElementById('btn-step2');
  if (btn) btn.disabled = false;
  showToast(`Tribune ${zone} sélectionnée — ${price} MAD`, 'success');
}

function changeQty(delta) {
  ticketQty = Math.max(1, Math.min(10, ticketQty + delta));
  const display = document.getElementById('qty-display');
  if (display) display.textContent = ticketQty;
}

function goToStep(step) {
  document.querySelectorAll('.ticket-step').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.step').forEach((s, i) => {
    s.classList.toggle('active', i < step);
  });
  const stepEl = document.getElementById('step-' + step);
  if (stepEl) stepEl.classList.remove('hidden');

  if (step === 3 && selectedMatch) {
    document.getElementById('sum-match').textContent = selectedMatch.match;
    document.getElementById('sum-date').textContent = selectedMatch.date;
    document.getElementById('sum-zone').textContent = selectedZone || '—';
    document.getElementById('sum-qty').textContent = ticketQty;
    document.getElementById('sum-total').textContent = (zonePrice * ticketQty) + ' MAD';
  }
}

function confirmTicket() {
  const name = document.getElementById('ticket-name');
  const email = document.getElementById('ticket-email');
  if (!name || !name.value.trim()) { showToast('⚠️ Veuillez entrer votre nom', 'error'); return; }
  if (!email || !email.value.trim()) { showToast('⚠️ Veuillez entrer votre email', 'error'); return; }
  if (!selectedZone) { showToast('⚠️ Veuillez choisir une tribune', 'error'); return; }

  document.querySelectorAll('.ticket-step').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.step').forEach(s => s.classList.add('active'));
  const success = document.getElementById('ticket-success');
  if (success) {
    success.classList.remove('hidden');
    document.getElementById('tc-match-name').textContent = selectedMatch ? selectedMatch.match : '';
    document.getElementById('tc-zone').textContent = '🪑 ' + selectedZone;
    document.getElementById('tc-qty').textContent = '🎟️ x' + ticketQty;
  }
  showToast('🎟️ Ticket réservé avec succès !', 'success');
}

// ── AUTH FORMS ───────────────────────────────────
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const errorEl = document.getElementById('login-error');
  const successEl = document.getElementById('login-success');

  errorEl.classList.add('hidden');
  successEl.classList.add('hidden');

  if (!email || !password) {
    errorEl.textContent = '⚠️ Veuillez remplir tous les champs';
    errorEl.classList.remove('hidden');
    return;
  }
  if (password.length < 6) {
    errorEl.textContent = '⚠️ Mot de passe incorrect';
    errorEl.classList.remove('hidden');
    return;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion...';
  btn.disabled = true;

  setTimeout(() => {
    localStorage.setItem('rajaUser', JSON.stringify({ email, name: email.split('@')[0] }));
    successEl.textContent = '✅ Connexion réussie ! Redirection...';
    successEl.classList.remove('hidden');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
  }, 1500);
}

function handleRegister(e) {
  e.preventDefault();
  const firstname = document.getElementById('reg-firstname').value.trim();
  const lastname = document.getElementById('reg-lastname').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const terms = document.getElementById('reg-terms').checked;
  const errorEl = document.getElementById('register-error');
  const successEl = document.getElementById('register-success');

  errorEl.classList.add('hidden');
  successEl.classList.add('hidden');

  if (!firstname || !lastname || !email || !password) {
    errorEl.textContent = '⚠️ Veuillez remplir tous les champs obligatoires';
    errorEl.classList.remove('hidden');
    return;
  }
  if (password.length < 8) {
    errorEl.textContent = '⚠️ Le mot de passe doit contenir au moins 8 caractères';
    errorEl.classList.remove('hidden');
    return;
  }
  if (password !== confirm) {
    errorEl.textContent = '⚠️ Les mots de passe ne correspondent pas';
    errorEl.classList.remove('hidden');
    return;
  }
  if (!terms) {
    errorEl.textContent = '⚠️ Veuillez accepter les conditions d\'utilisation';
    errorEl.classList.remove('hidden');
    return;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Création du compte...';
  btn.disabled = true;

  setTimeout(() => {
    localStorage.setItem('rajaUser', JSON.stringify({ email, name: firstname + ' ' + lastname }));
    successEl.textContent = '✅ Compte créé avec succès ! Redirection...';
    successEl.classList.remove('hidden');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
  }, 1500);
}

function togglePassword(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  btn.innerHTML = isPassword ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}

function checkPasswordStrength(value) {
  const fill = document.getElementById('strength-fill');
  const text = document.getElementById('strength-text');
  if (!fill || !text) return;

  let strength = 0;
  if (value.length >= 8) strength++;
  if (/[A-Z]/.test(value)) strength++;
  if (/[0-9]/.test(value)) strength++;
  if (/[^A-Za-z0-9]/.test(value)) strength++;

  const colors = ['#e53e3e', '#f0a500', '#3b82f6', '#00a650'];
  const widths = ['25%', '50%', '75%', '100%'];
  const labels = ['Faible', 'Moyen', 'Bien', 'Excellent'];

  if (value.length === 0) { fill.style.width = '0'; text.textContent = ''; return; }
  fill.style.width = widths[strength - 1] || '25%';
  fill.style.background = colors[strength - 1] || colors[0];
  text.textContent = labels[strength - 1] || labels[0];
  text.style.color = colors[strength - 1] || colors[0];
}

// ── DASHBOARD ────────────────────────────────────
function showTab(tab) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.add('hidden'));
  document.querySelectorAll('.dash-nav-item').forEach(i => i.classList.remove('active'));
  const tabEl = document.getElementById('tab-' + tab);
  if (tabEl) tabEl.classList.remove('hidden');
  event.currentTarget.classList.add('active');
}

function saveProfile() {
  showToast('✅ Profil sauvegardé avec succès !', 'success');
}

// Init dashboard user
(function initDashboard() {
  const user = JSON.parse(localStorage.getItem('rajaUser') || '{}');
  const nameEl = document.getElementById('dash-name');
  const usernameEl = document.getElementById('dash-username');
  if (nameEl && user.name) nameEl.textContent = user.name.split(' ')[0];
  if (usernameEl && user.name) usernameEl.textContent = user.name;
})();

// ── TOAST NOTIFICATIONS ──────────────────────────
function showToast(message, type = 'success') {
  const existing = document.querySelectorAll('.toast');
  existing.forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.innerHTML = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 90px;
    right: 30px;
    background: ${type === 'success' ? 'var(--green)' : '#e53e3e'};
    color: white;
    padding: 14px 22px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 8px 30px rgba(0,0,0,0.2);
    z-index: 9999;
    animation: slideInToast 0.3s ease;
    max-width: 320px;
    line-height: 1.4;
  `;

  const style = document.createElement('style');
  style.textContent = `@keyframes slideInToast { from { transform: translateX(120%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
  document.head.appendChild(style);

  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(120%)';
    toast.style.transition = '0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ── INIT ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderCartItems();
  initCheckout();
  animateStats();
});
