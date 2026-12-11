// Product data (you can edit/add products here)
const PRODUCTS = [
  { id: 1, name: "Huile nourrissante", price: 5000, img: "assets/product1.jpg", desc: "Nourrit en profondeur, adoucit et redonne de la brillance aux cheveux secs et ternes. Idéale en soin quotidien ou en bain d'huile." },
  { id: 2, name: "Shampoing doux", price: 4500, img: "assets/product2.jpg", desc: "Nettoie en douceur sans agresser le cuir chevelu. Une mousse légère qui laisse les cheveux propres, souples et faciles à démêler." },
  { id: 3, name: "Masque réparateur", price: 6500, img: "assets/product3.jpg", desc: "Répare et fortifie la fibre capillaire. Un soin intense pour les cheveux abîmés, cassants ou qui manquent de vitalité." }
];

const WA_PHONE = '221774283306';
function orderOnWhatsApp(p, qty=1){
  const msg = encodeURIComponent(`Bonjour! Je souhaite commander :\n• ${p.name} x${qty} — ${formatCFA(p.price*qty)}\nMerci de me confirmer la disponibilité.`);
  window.open(`https://wa.me/${WA_PHONE}?text=${msg}`, '_blank');
}

// Helpers
const formatCFA = (n)=> new Intl.NumberFormat('fr-FR').format(n) + ' CFA';
const $ = (sel)=> document.querySelector(sel);
const $$ = (sel)=> document.querySelectorAll(sel);

// State
let cart = JSON.parse(localStorage.getItem('hm_cart')||'{}'); // {id: qty}

// Render products
function renderProducts(){
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';
  PRODUCTS.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p class="product-desc">${p.desc}</p>
      <div class="price">${formatCFA(p.price)}</div>
      <div class="qty-row">
        <input type="number" min="1" value="1" aria-label="Quantité pour ${p.name}"/>
        <button class="btn add">Ajouter</button>
      </div>
      <button class="btn whatsapp-order">💬 Commander sur WhatsApp</button>
    `;
    card.querySelector('.add').addEventListener('click', ()=>{
      const qty = parseInt(card.querySelector('input').value || '1', 10);
      addToCart(p.id, qty);
    });
    card.querySelector('.whatsapp-order').addEventListener('click', ()=>{
      const qty = parseInt(card.querySelector('input').value || '1', 10);
      orderOnWhatsApp(p, qty);
    });
    grid.appendChild(card);
  });
}

// Cart logic
function addToCart(id, qty=1){
  cart[id] = (cart[id]||0) + qty;
  saveCart(); renderCart(); openCart();
}
function updateQty(id, qty){
  if(qty<=0){ delete cart[id]; } else { cart[id] = qty; }
  saveCart(); renderCart();
}
function removeItem(id){ delete cart[id]; saveCart(); renderCart(); }
function saveCart(){
  localStorage.setItem('hm_cart', JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount(){
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  document.getElementById('cartCount').textContent = count;
}
function cartItemsDetailed(){
  return Object.entries(cart).map(([id,qty])=>{
    const p = PRODUCTS.find(x=> x.id === Number(id));
    return { ...p, qty, lineTotal: p.price*qty };
  });
}
function cartTotal(){
  return cartItemsDetailed().reduce((sum, it)=> sum + it.lineTotal, 0);
}
function renderCart(){
  const wrap = document.getElementById('cartItems');
  wrap.innerHTML = '';
  const items = cartItemsDetailed();
  if(items.length === 0){
    wrap.innerHTML = '<p>Votre panier est vide.</p>';
  } else {
    items.forEach(it=>{
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${it.img}" alt="${it.name}" />
        <div>
          <h4>${it.name}</h4>
          <div class="mini">${formatCFA(it.price)} / unité</div>
        </div>
        <div class="actions">
          <input type="number" min="1" value="${it.qty}" aria-label="Quantité ${it.name}"/>
          <button class="remove" aria-label="Supprimer">✕</button>
        </div>
      `;
      row.querySelector('input').addEventListener('change', (e)=> updateQty(it.id, Number(e.target.value)));
      row.querySelector('.remove').addEventListener('click', ()=> removeItem(it.id));
      wrap.appendChild(row);
    });
  }
  document.getElementById('cartTotal').textContent = formatCFA(cartTotal());
}

function openCart(){
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('overlay').classList.add('show');
  document.getElementById('cartDrawer').setAttribute('aria-hidden','false');
}
function closeCart(){
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
  document.getElementById('cartDrawer').setAttribute('aria-hidden','true');
}

// WhatsApp checkout
function checkout(){
  const items = cartItemsDetailed();
  if(items.length === 0){ alert('Votre panier est vide.'); return; }
  const lines = items.map(it=> `• ${it.name} x${it.qty} — ${formatCFA(it.lineTotal)}`);
  const total = formatCFA(cartTotal());
  const msg = `Bonjour! Je souhaite passer commande:%0A${lines.join('%0A')}%0A---%0ATotal: ${total}`;
  const phone = '221774283306'; // change if needed
  window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
}

// Contact form (sends to WhatsApp for simplicity)
function sendContact(e){
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  const text = encodeURIComponent(`Contact: ${name} (${email})\n${message}`);
  window.open(`https://wa.me/221774283306?text=${text}`, '_blank');
  e.target.reset();
  return false;
}

// Init
document.addEventListener('DOMContentLoaded', ()=>{
  renderProducts(); renderCart(); updateCartCount();
  document.getElementById('year').textContent = new Date().getFullYear();

  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);
  document.getElementById('overlay').addEventListener('click', closeCart);
  document.getElementById('checkoutBtn').addEventListener('click', checkout);

  // Mobile nav
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  toggle.addEventListener('click', ()=> links.classList.toggle('show'));
});

    // Handle payment method selection
    document.querySelectorAll('input[name="payment-method"]').forEach(function(el) {
        el.addEventListener('change', function() {
            const selected = document.querySelector('input[name="payment-method"]:checked').value;
            if (selected === 'whatsapp') {
                alert("Vous avez choisi WhatsApp. Votre commande sera envoyée à notre numéro: +221 77 428 33 06");
            } else if (selected === 'sendwave') {
                alert("Vous avez choisi Sendwave. Veuillez envoyer le paiement à: +221 77 428 33 06 puis confirmer par email.");
            }
        });
    });
    