import './style.css';
import { cartStore } from './store.js';

AOS.init({ once: true, offset: 60, duration: 700 });
lucide.createIcons();
cartStore.updateBadge();

const API = 'https://dummyjson.com/products';

// ── Category icon map ─────────────────────────────────────
const CAT_ICONS = {
  beauty: 'sparkles', fragrances: 'wind', furniture: 'sofa',
  groceries: 'shopping-basket', 'home-decoration': 'lamp',
  'kitchen-accessories': 'utensils', laptops: 'laptop',
  'mens-shirts': 'shirt', 'mens-shoes': 'footprints',
  'mens-watches': 'watch', 'mobile-accessories': 'smartphone',
  motorcycle: 'bike', 'skin-care': 'leaf',
  smartphones: 'smartphone', 'sports-accessories': 'dumbbell',
  sunglasses: 'glasses', tablets: 'tablet',
  tops: 'shirt', 'vehicle': 'car',
  'womens-bags': 'shopping-bag', 'womens-dresses': 'person-standing',
  'womens-jewellery': 'gem', 'womens-shoes': 'footprints',
  'womens-watches': 'watch',
};

function catIcon(slug) { return CAT_ICONS[slug] || 'tag'; }

// ── Hero Slideshow ───────────────────────────────────────
async function initHero() {
  const heroVisual = document.getElementById('heroVisual');
  if (!heroVisual) return;
  try {
    const res  = await fetch(`${API}/category/womens-dresses?limit=4&select=id,title,thumbnail,price`);
    const data = await res.json();
    const products = data.products;
    if (!products?.length) return;

    let idx = 0;
    const render = () => {
      const p = products[idx];
      heroVisual.innerHTML = `
        <div class="collection-card-inner fade-in">
          <img src="${p.thumbnail}" alt="${p.title}" />
        </div>
        <div class="collection-card-overlay"></div>
        <div class="hero-badge fade-up">
          <div>
            <p class="hero-badge-label">Featured Piece</p>
            <p class="hero-badge-title">${p.title}</p>
            <p class="hero-badge-price">${cartStore.formatPrice(p.price)}</p>
          </div>
          <a href="/product.html?id=${p.id}" class="btn-dark" style="padding:.625rem 1.25rem;font-size:.8rem">View →</a>
        </div>
      `;
      lucide.createIcons();
    };
    render();
    setInterval(() => { idx = (idx + 1) % products.length; render(); }, 4500);
  } catch { /* silent */ }
}

// ── Categories ───────────────────────────────────────────
async function initCategories() {
  const row = document.getElementById('categoriesRow');
  if (!row) return;
  try {
    const res  = await fetch(`${API}/categories`);
    const cats = await res.json();
    row.innerHTML = '';
    cats.slice(0, 12).forEach((cat, i) => {
      const name = typeof cat === 'object' ? cat.name : cat;
      const slug = typeof cat === 'object' ? cat.slug : cat;
      const icon = catIcon(slug);
      const el = document.createElement('a');
      el.href = `/products.html?category=${slug}`;
      el.className = 'cat-card';
      el.setAttribute('data-aos', 'fade-up');
      el.setAttribute('data-aos-delay', String(i * 60));
      el.innerHTML = `
        <div class="cat-icon"><i data-lucide="${icon}"></i></div>
        <span class="cat-name">${name.replace(/-/g, ' ')}</span>
      `;
      row.appendChild(el);
    });
    lucide.createIcons();
  } catch { row.innerHTML = ''; }
}

// ── Product card builder ─────────────────────────────────
function buildCard(product, delay = 0) {
  const card = document.createElement('div');
  card.className = 'product-card fade-up';
  card.style.animationDelay = `${delay}ms`;
  const pJson = JSON.stringify(product).replace(/'/g, "&#39;");
  card.innerHTML = `
    <div class="product-card-thumb">
      <a href="/product.html?id=${product.id}" style="position:absolute;inset:0;z-index:0"></a>
      <img src="${product.thumbnail}" alt="${product.title}" loading="lazy" style="pointer-events:none" />
      ${product.discountPercentage > 0 ? `<span class="product-card-tag">-${Math.round(product.discountPercentage)}%</span>` : ''}
      <button class="product-card-wish"><i data-lucide="heart" style="width:1rem;height:1rem"></i></button>
      <div class="product-card-cta">
        <button onclick='event.stopPropagation();window.addToCart(${pJson})'>Add to Cart</button>
      </div>
    </div>
    <div class="product-card-body">
      <p class="product-card-cat">${product.category}</p>
      <a class="product-card-title" href="/product.html?id=${product.id}">${product.title}</a>
      <div class="product-card-footer">
        <span class="product-card-price">${cartStore.formatPrice(product.price)}</span>
        <span class="product-card-rating">
          <svg viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          ${product.rating}
        </span>
      </div>
    </div>
  `;
  return card;
}

// ── Featured Products ────────────────────────────────────
async function initFeatured() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  try {
    const res  = await fetch(`${API}?limit=8&select=id,title,thumbnail,price,rating,category,discountPercentage`);
    const data = await res.json();
    grid.innerHTML = '';
    data.products.forEach((p, i) => grid.appendChild(buildCard(p, i * 80)));
    lucide.createIcons();
  } catch { grid.innerHTML = ''; }
}

// ── Collections ──────────────────────────────────────────
const COLLECTION_SLUGS = [
  { slug: 'womens-dresses', label: 'The Dress Edit', sub: 'New Season' },
  { slug: 'womens-bags',    label: 'Carry It All',   sub: 'Accessories' },
  { slug: 'beauty',         label: 'Glow Up',        sub: 'Beauty & Skin' },
];
async function initCollections() {
  const grid = document.getElementById('collectionsGrid');
  if (!grid) return;
  try {
    grid.innerHTML = '';
    for (const col of COLLECTION_SLUGS) {
      const res  = await fetch(`${API}/category/${col.slug}?limit=1&select=thumbnail,title`);
      const data = await res.json();
      const img  = data.products?.[0]?.thumbnail || '';
      const card = document.createElement('a');
      card.href  = `/products.html?category=${col.slug}`;
      card.className = 'collection-card';
      card.setAttribute('data-aos', 'fade-up');
      card.innerHTML = `
        <div class="collection-card-inner">
          ${img ? `<img src="${img}" alt="${col.label}" />` : ''}
        </div>
        <div class="collection-card-overlay"></div>
        <div class="collection-card-body">
          <p class="collection-card-sub">${col.sub}</p>
          <h3 class="collection-card-title">${col.label}</h3>
          <span class="collection-card-link">Shop Now <i data-lucide="arrow-right" style="width:.875rem;height:.875rem"></i></span>
        </div>
      `;
      grid.appendChild(card);
    }
    lucide.createIcons();
  } catch { grid.innerHTML = ''; }
}

// ── Global ───────────────────────────────────────────────
window.addToCart = p => cartStore.addToCart(p);

document.addEventListener('DOMContentLoaded', () => {
  initHero();
  initCategories();
  initFeatured();
  initCollections();
});
