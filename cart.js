// Enhanced Cart management system for RBRM IT Solutions
class CartManager {
  constructor() {
    this.cart = this.loadCart();
    this.shippingFee = 199;
    this.init();
  }

  // Initialize cart functionality
  init() {
    console.log('Initializing CartManager...');
    this.updateCartCount();
    this.displayCartItems();
    this.updateCartSummary();
    this.bindEvents();
    console.log('CartManager initialized with', this.cart.length, 'items');
  }

  // Load cart from localStorage
  loadCart() {
    try {
      const savedCart = localStorage.getItem('rbrm_cart');
      const cart = savedCart ? JSON.parse(savedCart) : [];
      console.log('Loaded cart from localStorage:', cart);
      return cart;
    } catch (error) {
      console.error('Error loading cart:', error);
      return [];
    }
  }

  // Save cart to localStorage
  saveCart() {
    try {
      localStorage.setItem('rbrm_cart', JSON.stringify(this.cart));
      console.log('Cart saved to localStorage:', this.cart);
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  // Add item to cart
  addItem(product) {
    const existingItem = this.cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cart.push({
        id: product.id || Date.now(),
        name: product.name,
        price: product.price,
        image: product.image || null,
        category: product.category || 'General',
        quantity: 1
      });
    }
    
    this.saveCart();
    this.refreshCart();
    return true;
  }

  // Remove item from cart - FIXED VERSION
  removeItem(itemId) {
    console.log('Removing item with ID:', itemId, typeof itemId);
    const originalLength = this.cart.length;
    
    // Convert itemId to the same type for comparison
    // Since IDs can be decimal numbers from Date.now() + Math.random()
    const targetId = parseFloat(itemId);
    
    console.log('Looking for item with ID:', targetId);
    console.log('Current cart items:', this.cart.map(item => ({ id: item.id, name: item.name })));
    
    this.cart = this.cart.filter(item => {
      const itemIdFloat = parseFloat(item.id);
      console.log('Comparing item.id:', itemIdFloat, 'with targetId:', targetId, 'equal?', itemIdFloat === targetId);
      return itemIdFloat !== targetId;
    });
    
    console.log('Cart length before:', originalLength, 'after:', this.cart.length);
    
    if (this.cart.length < originalLength) {
      this.saveCart();
      this.refreshCart();
      this.showMessage('Item removed from cart', 'success');
    } else {
      console.log('Item not found in cart');
      this.showMessage('Item not found in cart', 'error');
    }
  }

  // Update item quantity - FIXED VERSION
  updateQuantity(itemId, newQuantity) {
    console.log('Updating quantity for item:', itemId, 'to:', newQuantity);
    
    newQuantity = parseInt(newQuantity);
    
    if (newQuantity <= 0) {
      this.removeItem(itemId);
      return;
    }
    
    // Use parseFloat for ID comparison
    const targetId = parseFloat(itemId);
    const item = this.cart.find(item => parseFloat(item.id) === targetId);
    
    if (item) {
      item.quantity = newQuantity;
      this.saveCart();
      this.refreshCart();
    } else {
      console.log('Item not found for quantity update:', targetId);
    }
  }

  // Clear entire cart
  clearCart() {
    console.log('Clearing entire cart');
    this.cart = [];
    this.saveCart();
    this.refreshCart();
    this.showMessage('Cart cleared successfully', 'success');
  }

  // Refresh all cart displays
  refreshCart() {
    this.updateCartCount();
    this.displayCartItems();
    this.updateCartSummary();
  }

  // Show status message
  showMessage(message, type = 'info') {
    const statusContainer = document.getElementById('cart-status');
    if (statusContainer) {
      statusContainer.innerHTML = `<div class="status-message status-${type}">${message}</div>`;
      
      // Auto-hide after 3 seconds
      setTimeout(() => {
        if (statusContainer && statusContainer.innerHTML.includes(message)) {
          statusContainer.innerHTML = '';
        }
      }, 3000);
    }
  }

  // Update cart count in header
  updateCartCount() {
    const cartCount = this.cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('#cart-count');
    cartCountElements.forEach(element => {
      element.textContent = cartCount;
    });
    console.log('Cart count updated:', cartCount);
  }

  // Calculate cart totals
  calculateTotals() {
    const subtotal = this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = this.cart.length > 0 ? this.shippingFee : 0;
    const total = subtotal + shipping;
    
    return { subtotal, shipping, total };
  }

  // Display cart items on cart page - FIXED VERSION
  displayCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartContainer = document.getElementById('empty-cart');
    const cartContent = document.getElementById('cart-content');
    
    if (!cartItemsContainer) {
      console.log('Cart items container not found');
      return;
    }
    
    console.log('Displaying cart items. Cart length:', this.cart.length);
    
    if (this.cart.length === 0) {
      // Show empty cart message
      if (emptyCartContainer) emptyCartContainer.style.display = 'block';
      if (cartContent) cartContent.style.display = 'none';
      cartItemsContainer.innerHTML = '';
      console.log('Showing empty cart');
      return;
    }
    
    // Show cart content
    if (emptyCartContainer) emptyCartContainer.style.display = 'none';
    if (cartContent) cartContent.style.display = 'block';
    
    // Generate cart items HTML - Using actual ID values without parseInt
    cartItemsContainer.innerHTML = this.cart.map((item, index) => {
      // Escape the item name for safe inclusion in onclick
      const escapedName = item.name.replace(/'/g, "\\'").replace(/"/g, '\\"');
      
      return `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-item-image">
            ${item.image ? 
              `<img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">` :
              this.getCategoryIcon(item.category)
            }
          </div>
          <div class="cart-item-details">
            <h4>${item.name}</h4>
            <p>Category: ${item.category}</p>
            <p>Price: ₱${item.price.toLocaleString()} each</p>
          </div>
          <div class="cart-item-price">
            ₱${(item.price * item.quantity).toLocaleString()}
          </div>
          <div class="quantity-controls">
            <button class="quantity-btn decrease" onclick="cartManager.updateQuantity('${item.id}', ${item.quantity - 1})">−</button>
            <input type="number" 
                   class="quantity-input" 
                   value="${item.quantity}" 
                   min="1" 
                   max="99"
                   onchange="cartManager.updateQuantity('${item.id}', this.value)"
                   onblur="cartManager.updateQuantity('${item.id}', this.value)">
            <button class="quantity-btn increase" onclick="cartManager.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
          </div>
          <button class="remove-item" onclick="cartManager.confirmAndRemove('${item.id}', '${escapedName}')" type="button">
            Remove
          </button>
        </div>
      `;
    }).join('');
    
    console.log('Cart items displayed with onclick handlers');
  }

  // Confirm and remove item (separate method for clarity)
  confirmAndRemove(itemId, itemName) {
    console.log('confirmAndRemove called with:', itemId, itemName);
    console.log('itemId type:', typeof itemId);
    
    if (confirm(`Remove "${itemName}" from cart?`)) {
      this.removeItem(itemId);
    }
  }

  // Confirm and clear cart (separate method for clarity)
  confirmAndClear() {
    console.log('confirmAndClear called');
    if (this.cart.length === 0) {
      this.showMessage('Your cart is already empty', 'info');
      return;
    }
    
    if (confirm('Are you sure you want to clear your entire cart? This action cannot be undone.')) {
      this.clearCart();
    }
  }

  // Get category icon
  getCategoryIcon(category) {
    const icons = {
      'UPS': '🔋',
      'CCTV': '📹',
      'Smartphones': '📱',
      'Desktop Computers': '💻',
      'General': '📦'
    };
    const icon = icons[category] || icons['General'];
    return `<div style="font-size: 32px; opacity: 0.7; display: flex; align-items: center; justify-content: center; height: 100%;">${icon}</div>`;
  }

  // Update cart summary
  updateCartSummary() {
    const summaryContainer = document.getElementById('cart-summary');
    if (!summaryContainer) return;
    
    const { subtotal, shipping, total } = this.calculateTotals();
    
    // Update summary elements
    const subtotalElement = document.getElementById('cart-subtotal');
    const shippingElement = document.getElementById('cart-shipping');
    const totalElement = document.getElementById('cart-total');
    
    if (subtotalElement) subtotalElement.textContent = `₱${subtotal.toLocaleString()}`;
    if (shippingElement) shippingElement.textContent = `₱${shipping.toLocaleString()}`;
    if (totalElement) totalElement.textContent = `₱${total.toLocaleString()}`;
    
    console.log('Cart summary updated - Subtotal:', subtotal, 'Shipping:', shipping, 'Total:', total);
  }

  // Bind event listeners
  bindEvents() {
    console.log('Binding cart events...');
    
    // Clear cart button
    const clearCartBtn = document.getElementById('clear-cart-btn');
    if (clearCartBtn) {
      // Remove any existing event listeners
      clearCartBtn.replaceWith(clearCartBtn.cloneNode(true));
      const newClearBtn = document.getElementById('clear-cart-btn');
      
      newClearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('Clear cart button clicked');
        this.confirmAndClear();
      });
      console.log('Clear cart button event bound');
    }

    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('Checkout button clicked');
        this.proceedToCheckout();
      });
      console.log('Checkout button event bound');
    }
  }

  // Proceed to checkout
  proceedToCheckout() {
    if (this.cart.length === 0) {
      this.showMessage('Your cart is empty. Add some items before checking out.', 'error');
      return;
    }
    
    // For now, just show a message (you can implement full checkout later)
    this.showMessage('Contact us at rbrmitsolutionsest2025@gmail.com or +63 992 824 4212 to complete your order!', 'info');
  }
}

// Global functions that are called by onclick handlers
window.removeCartItem = function(itemId, itemName) {
  console.log('Global removeCartItem called:', itemId, itemName);
  if (window.cartManager) {
    window.cartManager.confirmAndRemove(itemId, itemName);
  }
};

window.clearCart = function() {
  console.log('Global clearCart called');
  if (window.cartManager) {
    window.cartManager.confirmAndClear();
  }
};

window.proceedToCheckout = function() {
  console.log('Global proceedToCheckout called');
  if (window.cartManager) {
    window.cartManager.proceedToCheckout();
  }
};

// Initialize cart manager when DOM is loaded
let cartManager;

document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing cart...');
  
  // Initialize cart manager
  cartManager = new CartManager();
  
  // Make cartManager globally available
  window.cartManager = cartManager;
  
  // Set current year in footer
  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Mobile menu functionality
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenuBtn.classList.toggle('active');
      mobileNav.classList.toggle('active');
    });
  }
  
  console.log('Cart page fully initialized');
});

// Expose cart manager globally for integration with main site
window.CartManager = CartManager;