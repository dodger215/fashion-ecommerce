import './style.css';
import { cartStore } from './store.js';
lucide.createIcons();
cartStore.updateBadge();

const API = 'https://dummyjson.com/products';
const grid       = document.getElementById('productsGrid');
const filterCats = document.getElementById('filterCategories');
const searchEl   = document.getElementById('searchInput');
const loadMoreBtn= document.getElementById('loadMoreBtn');
const pageTitle  = document.getElementById('pageTitle');
const resultsCnt = document.getElementById('resultsCount');

let skip = 0, LIMIT = 12;
let currentCat = new URLSearchParams(window.location.search).get('category') || '';
let currentQ   = '';
let timer       = null;

async function loadCategories() {
  try {
    const res  = await fetch(`${API}/categories`);
    const cats = await res.json();
    filterCats.innerHTML = '';
    const makeBtn = (label, slug) => {
      const b = document.createElement('button');
      b.className = 'sidebar-cat-btn' + (slug === currentCat ? ' active' : '');
      b.textContent = label;
      b.addEventListener('click', () => setCategory(slug));
      return b;
    };
    filterCats.appendChild(makeBtn('All Products', ''));
    cats.forEach(c => {
      const name = typeof c === 'object' ? c.name : c;
      const slug = typeof c === 'object' ? c.slug : c;
      filterCats.appendChild(makeBtn(name.replace(/-/g,' '), slug));
    });
  } catch { filterCats.innerHTML = '<p style="color:#ef4444;font-size:.8rem">Failed</p>'; }
}

function setCategory(slug) {
  currentCat = slug; currentQ = ''; searchEl.value = '';
  filterCats.querySelectorAll('.sidebar-cat-btn').forEach(b => {
    b.classList.toggle('active', (slug === '' && b.textContent === 'All Products') || b.textContent.toLowerCase() === slug.replace(/-/g,' '));
  });
  const url = new URL(window.location);
  slug ? url.searchParams.set('category', slug) : url.searchParams.delete('category');
  window.history.pushState({}, '', url);
  loadProducts(true);
}

function buildUrl() {
  if (currentQ)   return `${API}/search?q=${encodeURIComponent(currentQ)}&limit=${LIMIT}&skip=${skip}`;
  if (currentCat) return `${API}/category/${currentCat}?limit=${LIMIT}&skip=${skip}`;
  return `${API}?limit=${LIMIT}&skip=${skip}`;
}

function buildCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card fade-up';
  const pJson = JSON.stringify(p).replace(/'/g,"&#39;");
  card.innerHTML = `
    <div class="product-card-thumb">
      <a href="/product.html?id=${p.id}" style="position:absolute;inset:0;z-index:0"></a>
      <img src="${p.thumbnail}" alt="${p.title}" loading="lazy" style="pointer-events:none"/>
      ${p.discountPercentage>0?`<span class="product-card-tag">-${Math.round(p.discountPercentage)}%</span>`:''}
      <button class="product-card-wish"><i data-lucide="heart" style="width:1rem;height:1rem"></i></button>
      <div class="product-card-cta"><button onclick='event.stopPropagation();window.addToCart(${pJson})'>Add to Cart</button></div>
    </div>
    <div class="product-card-body">
      <p class="product-card-cat">${p.category}</p>
      <a class="product-card-title" href="/product.html?id=${p.id}">${p.title}</a>
      <div class="product-card-footer">
        <span class="product-card-price">${cartStore.formatPrice(p.price)}</span>
        <span class="product-card-rating">
          <svg viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          ${p.rating}
        </span>
      </div>
    </div>
  `;
  return card;
}

async function loadProducts(reset = false) {
  if (reset) { skip = 0; grid.innerHTML = `<div style="grid-column:1/-1;display:flex;justify-content:center;padding:5rem 0"><div class="loader"></div></div>`; loadMoreBtn.style.display = 'none'; }
  pageTitle.textContent = currentQ ? `"${currentQ}"` : currentCat ? currentCat.replace(/-/g,' ') : 'All Products';
  try {
    const res = await fetch(buildUrl());
    const data = await res.json();
    if (reset) grid.innerHTML = '';
    resultsCnt.textContent = `${skip + data.products.length} of ${data.total} products`;
    if (!data.products.length && reset) { grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:5rem 0;color:var(--neutral-4)">No products found.</div>`; return; }
    data.products.forEach(p => grid.appendChild(buildCard(p)));
    lucide.createIcons();
    skip += LIMIT;
    loadMoreBtn.style.display = skip < data.total ? 'inline-flex' : 'none';
  } catch { if (reset) grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:#ef4444">Failed to load.</div>`; }
}

window.addToCart = p => cartStore.addToCart(p);

searchEl.addEventListener('input', e => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    currentQ = e.target.value.trim(); currentCat = '';
    filterCats.querySelectorAll('.sidebar-cat-btn').forEach((b,i) => b.classList.toggle('active', i===0 && !currentQ));
    const url = new URL(window.location); url.searchParams.delete('category'); window.history.pushState({}, '', url);
    loadProducts(true);
  }, 450);
});
loadMoreBtn.addEventListener('click', () => loadProducts(false));

document.addEventListener('DOMContentLoaded', async () => { await loadCategories(); loadProducts(true); });
