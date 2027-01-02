const CONFIG = {
  WHATSAPP_NUMBER: '254768394866'
};

const PRODUCTS = [
  {id:1,name:'Wireless Headphones',category:'Electronics',price:3500,description:'Bluetooth, noise cancelling, 30hr battery',image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'},
  {id:2,name:'Smart Watch',category:'Electronics',price:4500,description:'Fitness tracking, heart rate, calls',image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'},
  {id:3,name:'Sneakers',category:'Fashion',price:2800,description:'Comfortable running shoes',image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'},
  {id:4,name:'Leather Jacket',category:'Fashion',price:5500,description:'Premium black leather jacket',image:'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600'},
  {id:5,name:'Sofa Chair',category:'Furniture',price:18500,description:'Modern comfortable lounge chair',image:'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600'},
  {id:6,name:'Wooden Table',category:'Furniture',price:12000,description:'Solid wood dining table',image:'https://images.pexels.com/photos/2995012/pexels-photo-2995012.jpeg?auto=compress&cs=tinysrgb&w=600'},
  {id:7,name:'Basketball',category:'Sports',price:1800,description:'Official size indoor/outdoor ball',image:'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=600'},
  {id:8,name:'Dumbbells Set',category:'Sports',price:4200,description:'Adjustable weights for home gym',image:'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600'},
  {id:9,name:'Sunglasses',category:'Accessories',price:1200,description:'UV protection stylish shades',image:'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600'},
  {id:10,name:'Backpack',category:'Accessories',price:2200,description:'Water resistant laptop backpack',image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600'},
  {id:11,name:'Skincare Set',category:'Beauty',price:2600,description:'Cleanser, moisturizer and serum',image:'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600'},
  {id:12,name:'Perfume',category:'Beauty',price:3800,description:'Long lasting luxury fragrance',image:'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600'},
  {id:13,name:'Table Lamp',category:'Home',price:1900,description:'Warm light modern lamp',image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600'},
  {id:14,name:'Coffee Maker',category:'Home',price:6500,description:'Automatic drip coffee machine',image:'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600'}
];

let state = {
  cart: JSON.parse(localStorage.getItem('cart')) || [],
  products: PRODUCTS,
  categories: ['All','Electronics','Fashion','Home','Furniture','Sports','Accessories','Beauty'],
  currentCategory: 'All',
  map: null,
  marker: null
};

document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderProducts();
  updateCartBadge();

  document.getElementById('searchInput')?.addEventListener('input', renderProducts);

  document.querySelectorAll('#rateStars i').forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.dataset.val);
      document.querySelectorAll('#rateStars i').forEach((s,i)=>{
        s.className = i < val ? 'fa-solid fa-star active' : 'fa-regular fa-star';
      });
    });
  });

  // Location search using OpenStreetMap, no backend needed
  let timer;
  document.getElementById('locationSearch')?.addEventListener('input', e=>{
    clearTimeout(timer);
    timer=setTimeout(()=>searchLocation(e.target.value),500);
  });
});

function renderCategories(){
  document.getElementById('categories').innerHTML = state.categories.map(cat=>`
    <button class="cat-btn ${cat===state.currentCategory?'active':''}" onclick="filterByCategory('${cat}')">${cat}</button>
  `).join('');
}

function filterByCategory(cat){
  state.currentCategory = cat;
  renderCategories();
  renderProducts();
}

function renderProducts(){
  const search = document.getElementById('searchInput')?.value.toLowerCase().trim() || '';
  let list = PRODUCTS.filter(p =>
    (state.currentCategory==='All' || p.category===state.currentCategory) &&
    p.name.toLowerCase().includes(search)
  );
  state.products = list;

  document.getElementById('products').innerHTML = list.length ? list.map(p=>`
    <div class="product-card">
      <div class="img-wrap"><img src="${p.image}" class="product-img" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600'"></div>
      <div class="product-info">
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.description}</p>
        <div class="price-row">
          <div class="price-badge">KSH ${p.price.toLocaleString()}</div>
          <button class="add-cart-btn" onclick="addToCart(${p.id},event)">Add</button>
        </div>
      </div>
    </div>`).join('')
  : `<div class="no-products">No products found</div>`;
}

function addToCart(id,e){
  const product = PRODUCTS.find(p=>p.id===id);
  const existing = state.cart.find(i=>i.id===id);
  existing ? existing.qty++ : state.cart.push({...product,qty:1});
  saveCart(); updateCartBadge();
  const btn=e.target.closest('button');
  btn.innerHTML='<i class="fas fa-check"></i> Added';
  setTimeout(()=>btn.innerHTML='Add',800);
}

function saveCart(){ localStorage.setItem('cart',JSON.stringify(state.cart)); }

function updateCartBadge(){
  const qty=state.cart.reduce((s,i)=>s+i.qty,0);
  const badge=document.getElementById('cartCount');
  badge.textContent=qty;
  badge.style.display=qty>0?'flex':'none';
}

function toggleCart(){
  const modal=document.getElementById('cartModal');
  modal.classList.toggle('open');
  renderCart();
  if(modal.classList.contains('open')){
    setTimeout(()=> state.map ? state.map.invalidateSize() : initMap(-1.2921,36.8219),100);
  }
}

function renderCart(){
  const box=document.getElementById('cartItems');
  if(!state.cart.length){
    box.innerHTML='<p style="text-align:center;padding:40px;color:var(--gray)">Your cart is empty</p>';
    document.getElementById('cartTotal').textContent='0'; return;
  }
  box.innerHTML=state.cart.map(item=>`
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div style="flex:1">
        <div style="font-weight:600">${item.name}</div>
        <div style="color:var(--primary);font-weight:700">KSH ${item.price.toLocaleString()}</div>
        <div class="cart-qty">
          <button onclick="updateQty(${item.id},-1)">-</button><span>${item.qty}</span>
          <button onclick="updateQty(${item.id},1)">+</button>
        </div>
      </div>
      <button onclick="removeFromCart(${item.id})" style="background:none;border:none;color:var(--danger);font-size:1.2rem"><i class="fas fa-trash"></i></button>
    </div>`).join('');
  document.getElementById('cartTotal').textContent =
    state.cart.reduce((s,i)=>s+i.price*i.qty,0).toLocaleString();
}

function updateQty(id,change){
  const item=state.cart.find(i=>i.id===id);
  item.qty+=change;
  if(item.qty<=0) state.cart=state.cart.filter(i=>i.id!==id);
  saveCart(); updateCartBadge(); renderCart();
}

function removeFromCart(id){
  state.cart=state.cart.filter(i=>i.id!==id);
  saveCart(); updateCartBadge(); renderCart();
}

function checkout(){
  const name=document.getElementById('customerName').value.trim();
  const phone=document.getElementById('customerPhone').value.trim();
  const street=document.getElementById('streetAddress').value.trim();
  const coords=document.getElementById('deliveryAddress').value.trim();
  if(!name||!phone) return alert('Please enter your name and phone number');
  if(!state.cart.length) return alert('Cart is empty');

  const total=state.cart.reduce((s,i)=>s+i.price*i.qty,0);
  let msg=`Hello ShopMart, I want to order:\n\n`;
  state.cart.forEach(i=> msg+=`• ${i.name} x${i.qty} - KSH ${(i.price*i.qty).toLocaleString()}\n`);
  msg+=`\nTotal: KSH ${total.toLocaleString()}\n\nName: ${name}\nPhone: ${phone}\nAddress: ${street||'Not provided'}`;
  if(coords) msg+=`\n📍 Location: https://www.google.com/maps?q=${coords}`;

  window.open(`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,'_blank');
  state.cart=[]; saveCart(); updateCartBadge(); toggleCart();
}

async function searchLocation(q){
  const box=document.getElementById('searchResults');
  if(q.length<3){box.style.display='none';return;}
  const res=await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q+', Kenya')}`);
  const data=await res.json();
  box.innerHTML=data.map(d=>`<div onclick="selectLocation(${d.lat},${d.lon},'${d.display_name.replace(/'/g,'')}')">${d.display_name}</div>`).join('');
  box.style.display=data.length?'block':'none';
}

function selectLocation(lat,lng,name){
  document.getElementById('searchResults').style.display='none';
  document.getElementById('locationSearch').value=name;
  initMap(parseFloat(lat),parseFloat(lng));
}

function getLocation(){
  navigator.geolocation?.getCurrentPosition(
    pos=>initMap(pos.coords.latitude,pos.coords.longitude),
    err=>alert('Location denied: '+err.message)
  );
}

function initMap(lat,lng){
  if(state.map){state.map.remove();}
  state.map=L.map('mapPreview').setView([lat,lng],15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(state.map);
  state.map.on('click',e=>setMarker(e.latlng.lat,e.latlng.lng));
  setMarker(lat,lng);
  setTimeout(()=>state.map.invalidateSize(),200);
}

function setMarker(lat,lng){
  if(state.marker) state.map.removeLayer(state.marker);
  state.marker=L.marker([lat,lng]).addTo(state.map);
  document.getElementById('locationStatus').textContent=`Location set: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  document.getElementById('deliveryAddress').value=`${lat},${lng}`;
}

function openSettings(){document.getElementById('settingsModal').classList.add('open')}
function closeSettings(){document.getElementById('settingsModal').classList.remove('open')}
function toggleTheme(){
  const t=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';
  document.documentElement.setAttribute('data-theme',t);
  localStorage.setItem('theme',t);
}
function openFeedback(){closeSettings();document.getElementById('feedbackModal').classList.add('open')}
function closeFeedback(){document.getElementById('feedbackModal').classList.remove('open')}
function sendFeedback(){
  const text=document.getElementById('feedbackText').value.trim();
  if(!text) return alert('Please write feedback');
  window.open(`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent('Feedback: '+text)}`,'_blank');
  closeFeedback();
}
function openRateModal(){closeSettings();document.getElementById('rateModal').classList.add('open')}
function closeRateModal(){document.getElementById('rateModal').classList.remove('open')}
function sendRating(){
  const stars=document.querySelectorAll('#rateStars i.active').length;
  const comment=document.getElementById('rateComment').value.trim();
  if(!stars) return alert('Please select rating');
  window.open(`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(`Rating: ${stars} stars. ${comment}`)}`,'_blank');
  closeRateModal();
}
function openWhatsAppSupport(){window.open(`https://wa.me/${CONFIG.WHATSAPP_NUMBER}`,'_blank')}

const savedTheme=localStorage.getItem('theme');
if(savedTheme) document.documentElement.setAttribute('data-theme',savedTheme);
