import './style.css';
import { cartStore } from './store.js';
lucide.createIcons();
cartStore.updateBadge();

const container = document.getElementById('productContainer');
const id = new URLSearchParams(window.location.search).get('id');
let qty = 1;

async function load() {
  if (!id) { container.innerHTML = `<div style="text-align:center;padding:5rem;color:var(--neutral-4)">Product not found. <a href="/products.html" style="color:var(--blue-3)">Go back</a></div>`; return; }
  try {
    const res = await fetch(`https://dummyjson.com/products/${id}`);
    if (!res.ok) throw new Error();
    const p = await res.json();
    document.title = `${p.title} — Luxe`;

    const imgs = [...new Set([p.thumbnail, ...p.images])];
    const imagesHtml = imgs.map((img, i) => `
      <div class="product-image-card">
        <img src="${img}" alt="${p.title} view ${i+1}" loading="${i===0?'eager':'lazy'}" onclick="document.getElementById('mainImg').src='${img}'" style="cursor:pointer"/>
      </div>
    `).join('');

    const pJson = JSON.stringify(p).replace(/'/g,"&#39;");
    const reviewCount = p.reviews?.length ?? (Math.floor(Math.random()*80)+12);
    const origPrice = p.discountPercentage > 0 ? cartStore.formatPrice(p.price / (1 - p.discountPercentage/100)) : null;

    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:.5rem;font-size:.8125rem;color:var(--neutral-3);margin-bottom:2.5rem">
        <a href="/" style="color:inherit;text-decoration:none" onmouseover="this.style.color='var(--dark)'" onmouseout="this.style.color='var(--neutral-3)'">Home</a>
        <i data-lucide="chevron-right" style="width:.875rem;height:.875rem"></i>
        <a href="/products.html" style="color:inherit;text-decoration:none" onmouseover="this.style.color='var(--dark)'" onmouseout="this.style.color='var(--neutral-3)'">Shop</a>
        <i data-lucide="chevron-right" style="width:.875rem;height:.875rem"></i>
        <span style="color:var(--dark);font-weight:500;text-transform:capitalize">${p.category}</span>
      </div>

      <div class="product-layout">
        <!-- Images -->
        <div class="product-images-col fade-in">
          <div class="product-image-card" style="min-height:440px">
            <img id="mainImg" src="${p.thumbnail}" alt="${p.title}" style="width:100%;max-height:520px;object-fit:contain;mix-blend-mode:multiply"/>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:.75rem">
            ${imgs.slice(0,4).map(img => `
              <div style="background:var(--neutral-1);border-radius:1rem;padding:.75rem;cursor:pointer;border:2px solid transparent;transition:border-color .2s" onmouseover="this.style.borderColor='var(--blue-3)'" onmouseout="this.style.borderColor='transparent'" onclick="document.getElementById('mainImg').src='${img}'">
                <img src="${img}" alt="${p.title}" style="width:100%;height:4rem;object-fit:contain;mix-blend-mode:multiply"/>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Details -->
        <div class="product-details-col fade-in" style="animation-delay:.1s">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;flex-wrap:wrap;gap:.75rem">
            <span style="font-size:.75rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--blue-3);background:var(--blue-1);border:1px solid var(--blue-2);padding:.375rem 1rem;border-radius:9999px">${p.brand || p.category}</span>
            <div style="display:flex;align-items:center;gap:.375rem;background:#fefce8;border:1px solid #fef08a;padding:.375rem .875rem;border-radius:9999px">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="#f59e0b"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
              <span style="font-size:.8125rem;font-weight:700;color:#a16207">${p.rating}</span>
              <span style="font-size:.75rem;color:#ca8a04">(${reviewCount})</span>
            </div>
          </div>

          <h1 style="font-family:'Playfair Display',serif;font-size:clamp(1.625rem,4vw,2.25rem);font-weight:700;color:var(--dark);letter-spacing:-.02em;line-height:1.15;margin-bottom:1.25rem">${p.title}</h1>

          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap">
            <span style="font-size:1.875rem;font-weight:800;color:var(--dark)">${cartStore.formatPrice(p.price)}</span>
            ${origPrice ? `<span style="font-size:1.125rem;color:var(--neutral-3);text-decoration:line-through">${origPrice}</span>` : ''}
            ${p.discountPercentage > 0 ? `<span style="font-size:.8rem;font-weight:700;color:#15803d;background:#f0fdf4;border:1px solid #bbf7d0;padding:.25rem .75rem;border-radius:9999px">Save ${Math.round(p.discountPercentage)}%</span>` : ''}
          </div>

          <div style="margin-bottom:1.5rem">
            ${p.stock > 0
              ? `<span style="display:inline-flex;align-items:center;gap:.5rem;font-size:.8125rem;font-weight:600;color:#15803d;background:#f0fdf4;border:1px solid #bbf7d0;padding:.375rem .875rem;border-radius:9999px"><span style="width:.5rem;height:.5rem;border-radius:50%;background:#22c55e;display:inline-block"></span>In Stock — ${p.stock} available</span>`
              : `<span style="display:inline-flex;align-items:center;gap:.5rem;font-size:.8125rem;font-weight:600;color:#dc2626;background:#fef2f2;border:1px solid #fecaca;padding:.375rem .875rem;border-radius:9999px">Out of Stock</span>`}
          </div>

          <p style="font-size:.9375rem;color:var(--neutral-4);line-height:1.75;margin-bottom:2rem">${p.description}</p>

          <hr style="border:none;border-top:1.5px solid var(--neutral-2);margin-bottom:1.75rem"/>

          <!-- Qty + cart -->
          <div style="margin-bottom:1.5rem">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">
              <span style="font-size:.875rem;font-weight:600;color:var(--dark)">Quantity</span>
              <div style="display:flex;align-items:center;background:var(--neutral-1);border:1.5px solid var(--neutral-2);border-radius:9999px;padding:.25rem">
                <button style="width:2.25rem;height:2.25rem;border-radius:50%;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--neutral-4);font-size:1.125rem;transition:background .15s" onmouseover="this.style.background='var(--neutral-2)'" onmouseout="this.style.background='transparent'" onclick="window.updateQty(-1)">−</button>
                <span id="qtyDisplay" style="width:2.5rem;text-align:center;font-weight:700;font-size:.9375rem;color:var(--dark)">1</span>
                <button style="width:2.25rem;height:2.25rem;border-radius:50%;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--neutral-4);font-size:1.125rem;transition:background .15s" onmouseover="this.style.background='var(--neutral-2)'" onmouseout="this.style.background='transparent'" onclick="window.updateQty(1)">+</button>
              </div>
            </div>
            <div style="display:flex;gap:.875rem">
              <button class="btn-dark" style="flex:1" onclick='window.addToCart(${pJson})'>
                <i data-lucide="shopping-bag" style="width:1.125rem;height:1.125rem"></i> Add to Cart
              </button>
              <button style="width:3.25rem;height:3.25rem;flex-shrink:0;border-radius:50%;border:2px solid var(--neutral-2);background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--neutral-3);transition:all .2s" onmouseover="this.style.color='#ef4444';this.style.borderColor='#fca5a5'" onmouseout="this.style.color='var(--neutral-3)';this.style.borderColor='var(--neutral-2)'">
                <i data-lucide="heart" style="width:1.125rem;height:1.125rem"></i>
              </button>
            </div>
          </div>

          <!-- Info grid -->
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.75rem;margin-bottom:2rem">
            <div style="background:var(--neutral-1);border-radius:1rem;padding:1rem;text-align:center;border:1.5px solid var(--neutral-2)">
              <i data-lucide="truck" style="width:1.25rem;height:1.25rem;color:var(--blue-3);margin:0 auto .5rem"></i>
              <p style="font-size:.6875rem;font-weight:600;color:var(--dark)">Free Shipping</p>
            </div>
            <div style="background:var(--neutral-1);border-radius:1rem;padding:1rem;text-align:center;border:1.5px solid var(--neutral-2)">
              <i data-lucide="refresh-cw" style="width:1.25rem;height:1.25rem;color:var(--blue-3);margin:0 auto .5rem"></i>
              <p style="font-size:.6875rem;font-weight:600;color:var(--dark)">30-Day Return</p>
            </div>
            <div style="background:var(--neutral-1);border-radius:1rem;padding:1rem;text-align:center;border:1.5px solid var(--neutral-2)">
              <i data-lucide="shield-check" style="width:1.25rem;height:1.25rem;color:var(--blue-3);margin:0 auto .5rem"></i>
              <p style="font-size:.6875rem;font-weight:600;color:var(--dark)">Warranty</p>
            </div>
          </div>

          <!-- Accordions -->
          <div style="border-top:1.5px solid var(--neutral-2)">
            <details open style="border-bottom:1.5px solid var(--neutral-2)">
              <summary style="display:flex;justify-content:space-between;align-items:center;padding:1.125rem 0;font-size:.875rem;font-weight:600;color:var(--dark);cursor:pointer">
                Product Details <i data-lucide="chevron-down" class="chevron" style="width:1rem;height:1rem;color:var(--neutral-3)"></i>
              </summary>
              <div style="font-size:.8125rem;color:var(--neutral-4);padding-bottom:1.25rem;display:flex;flex-direction:column;gap:.625rem">
                ${p.sku?`<div style="display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px solid var(--neutral-1)"><span style="color:var(--neutral-3)">SKU</span><span style="color:var(--dark);font-weight:500">${p.sku}</span></div>`:''}
                ${p.weight?`<div style="display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px solid var(--neutral-1)"><span style="color:var(--neutral-3)">Weight</span><span style="color:var(--dark);font-weight:500">${p.weight} oz</span></div>`:''}
                ${p.dimensions?`<div style="display:flex;justify-content:space-between;padding:.5rem 0"><span style="color:var(--neutral-3)">Dimensions</span><span style="color:var(--dark);font-weight:500">${p.dimensions.width} × ${p.dimensions.height} × ${p.dimensions.depth} cm</span></div>`:''}
              </div>
            </details>
            <details style="border-bottom:1.5px solid var(--neutral-2)">
              <summary style="display:flex;justify-content:space-between;align-items:center;padding:1.125rem 0;font-size:.875rem;font-weight:600;color:var(--dark);cursor:pointer">
                Shipping & Returns <i data-lucide="chevron-down" class="chevron" style="width:1rem;height:1rem;color:var(--neutral-3)"></i>
              </summary>
              <div style="font-size:.8125rem;color:var(--neutral-4);padding-bottom:1.25rem;display:flex;flex-direction:column;gap:1rem">
                <div style="display:flex;gap:.75rem"><i data-lucide="truck" style="width:1rem;height:1rem;color:var(--blue-3);flex-shrink:0;margin-top:.125rem"></i><div><strong style="color:var(--dark);display:block;margin-bottom:.25rem">Shipping</strong>${p.shippingInformation||'Ships within 2–3 business days.'}</div></div>
                <div style="display:flex;gap:.75rem"><i data-lucide="refresh-cw" style="width:1rem;height:1rem;color:var(--blue-3);flex-shrink:0;margin-top:.125rem"></i><div><strong style="color:var(--dark);display:block;margin-bottom:.25rem">Returns</strong>${p.returnPolicy||'30-day return policy.'}</div></div>
              </div>
            </details>
          </div>
        </div>
      </div>
    `;
    lucide.createIcons();
  } catch (e) {
    console.error(e);
    container.innerHTML = `<div style="text-align:center;padding:5rem;color:var(--neutral-4)">Failed to load. <a href="/products.html" style="color:var(--blue-3)">Go back</a></div>`;
  }
}

window.updateQty = d => { const n = qty + d; if (n >= 1) { qty = n; document.getElementById('qtyDisplay').textContent = n; } };
window.addToCart = p => { cartStore.addToCart(p, qty); qty = 1; const el = document.getElementById('qtyDisplay'); if (el) el.textContent = 1; };

document.addEventListener('DOMContentLoaded', load);
