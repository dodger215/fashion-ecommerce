export const cartStore = {
  getCart()  { return JSON.parse(localStorage.getItem('luxe-cart')) || []; },
  saveCart(c){ localStorage.setItem('luxe-cart', JSON.stringify(c)); },

  addToCart(product, quantity = 1) {
    const cart = this.getCart();
    const existing = cart.find(i => i.id === product.id);
    if (existing) { existing.quantity += quantity; }
    else           { cart.push({ ...product, quantity }); }
    this.saveCart(cart);
    this.updateBadge();
    this._toast(`✓ ${product.title.slice(0, 28)} added`);
  },
  removeFromCart(id) {
    this.saveCart(this.getCart().filter(i => i.id !== id));
    this.updateBadge();
  },
  updateQuantity(id, qty) {
    const cart = this.getCart();
    const item = cart.find(i => i.id === id);
    if (item) { item.quantity = Math.max(1, qty); this.saveCart(cart); this.updateBadge(); }
  },
  updateBadge() {
    const count = this.getCart().reduce((s, i) => s + i.quantity, 0);
    document.querySelectorAll('.cart-badge').forEach(b => {
      b.textContent = count;
      b.style.transform = 'scale(1.4)';
      setTimeout(() => b.style.transform = '', 200);
    });
  },
  formatPrice(p) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(p); },
  _toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> ${msg}`;
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 2200);
  }
};
