import './style.css';
import { cartStore } from './store.js';
lucide.createIcons();
cartStore.updateBadge();

const cartItems  = document.getElementById('cartItems');
const subTotal   = document.getElementById('subTotal');
const taxAmt     = document.getElementById('taxAmt');
const totalAmt   = document.getElementById('totalAmt');

function renderCart() {
  const cart = cartStore.getCart();
  if (!cart.length) {
    cartItems.innerHTML = `
      <div style="text-align:center;padding:4rem 2rem">
        <i data-lucide="shopping-bag" style="width:3rem;height:3rem;color:var(--neutral-2);margin:0 auto 1rem"></i>
        <h3 style="font-size:1.125rem;font-weight:700;color:var(--dark);margin-bottom:.5rem">Your cart is empty</h3>
        <p style="font-size:.875rem;color:var(--neutral-4);margin-bottom:1.5rem">Add something beautiful to get started.</p>
        <a href="/products.html" class="btn-blue" style="display:inline-flex">Shop Now</a>
      </div>`;
    lucide.createIcons();
    updateSummary(0); return;
  }

  cartItems.innerHTML = '';
  let sub = 0;
  cart.forEach(item => {
    sub += item.price * item.quantity;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:1.25rem;padding:1.25rem 1.5rem;border-bottom:1.5px solid var(--neutral-1)';
    row.innerHTML = `
      <div style="width:5rem;height:5rem;flex-shrink:0;background:var(--neutral-1);border-radius:1rem;padding:.5rem;display:flex;align-items:center;justify-content:center">
        <img src="${item.thumbnail}" alt="${item.title}" style="width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply"/>
      </div>
      <div style="flex:1;min-width:0">
        <a href="/product.html?id=${item.id}" style="font-size:.9375rem;font-weight:600;color:var(--dark);text-decoration:none;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:.25rem">${item.title}</a>
        <p style="font-size:.8125rem;color:var(--neutral-4);margin-bottom:.625rem">${cartStore.formatPrice(item.price)} each</p>
        <div style="display:flex;align-items:center;gap:1rem">
          <div style="display:flex;align-items:center;background:var(--neutral-1);border:1.5px solid var(--neutral-2);border-radius:9999px;padding:.125rem">
            <button style="width:1.875rem;height:1.875rem;border:none;background:transparent;cursor:pointer;border-radius:50%;font-size:1rem;color:var(--neutral-4)" onclick="window.updateQty(${item.id},${item.quantity-1})">−</button>
            <span style="width:1.75rem;text-align:center;font-size:.875rem;font-weight:700;color:var(--dark)">${item.quantity}</span>
            <button style="width:1.875rem;height:1.875rem;border:none;background:transparent;cursor:pointer;border-radius:50%;font-size:1rem;color:var(--neutral-4)" onclick="window.updateQty(${item.id},${item.quantity+1})">+</button>
          </div>
          <button style="font-size:.8125rem;font-weight:600;color:#ef4444;background:none;border:none;cursor:pointer;padding:0" onclick="window.removeItem(${item.id})">Remove</button>
        </div>
      </div>
      <div style="font-size:1rem;font-weight:800;color:var(--dark);white-space:nowrap">${cartStore.formatPrice(item.price*item.quantity)}</div>
    `;
    cartItems.appendChild(row);
  });
  updateSummary(sub);
}

function updateSummary(sub) {
  const tax = sub * 0.08, total = sub + tax;
  subTotal.textContent = cartStore.formatPrice(sub);
  taxAmt.textContent   = cartStore.formatPrice(tax);
  totalAmt.textContent = cartStore.formatPrice(total);
}

window.updateQty  = (id, qty) => { if (qty < 1) return; cartStore.updateQuantity(id, qty); renderCart(); };
window.removeItem = id => { cartStore.removeFromCart(id); renderCart(); };

document.addEventListener('DOMContentLoaded', renderCart);
