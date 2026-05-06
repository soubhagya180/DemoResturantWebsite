// Initial Data Setup
const defaultMenuItems = [
    { id: 1, name: "Crispy Spring Rolls", category: "starters", price: 180, desc: "Golden fried rolls stuffed with fresh vegetables.", image: "images/spring_rolls.png" },
    { id: 2, name: "Garlic Bread with Cheese", category: "starters", price: 150, desc: "Toasted baguette slices with garlic butter and melted mozzarella.", image: "images/garlic_bread.png" },
    { id: 3, name: "Paneer Butter Masala", category: "main", price: 280, desc: "Rich and creamy curry made with paneer, spices, onions, and tomatoes.", image: "images/paneer_butter_masala.png" },
    { id: 4, name: "Chicken Biryani", category: "main", price: 350, desc: "Aromatic basmati rice mixed with tender chicken, spices, and herbs.", image: "images/chicken_biryani.png" },
    { id: 5, name: "Masala Dosa", category: "main", price: 160, desc: "Crispy crepe made from rice batter, filled with a spiced potato mixture.", image: "images/masala_dosa.png" },
    { id: 6, name: "Chole Bhature", category: "main", price: 140, desc: "Spicy chickpea curry served with soft, fluffy fried bread.", image: "images/chole_bhature.png" },
    { id: 7, name: "Gulab Jamun", category: "desserts", price: 80, desc: "Soft, deep-fried dough balls soaked in a sweet, aromatic sugar syrup.", image: "images/gulab_jamun.png" },
    { id: 8, name: "Lassi", category: "beverages", price: 60, desc: "Traditional sweet and thick yogurt-based drink.", image: "images/lassi.png" }
];

const MENU_VERSION = "2.0";
let menuItems = JSON.parse(localStorage.getItem('menuItems'));
let currentMenuVersion = localStorage.getItem('menuVersion');

if (!menuItems || menuItems.length === 0 || currentMenuVersion !== MENU_VERSION) {
    menuItems = defaultMenuItems;
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    localStorage.setItem('menuVersion', MENU_VERSION);
}

// Cart State
let cart = [];

// DOM Elements
const menuContainer = document.getElementById('menu-container');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartBtn = document.getElementById('cart-btn');
const closeCart = document.getElementById('close-cart');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutOverlay = document.getElementById('checkout-overlay');
const closeCheckout = document.getElementById('close-checkout');
const checkoutForm = document.getElementById('checkout-form');
const navbar = document.getElementById('navbar');
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinks = document.querySelector('.nav-links');

// Sticky Navbar
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile Menu Toggle
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Render Menu
function renderMenu(items) {
    if (!menuContainer) return;
    menuContainer.innerHTML = '';
    items.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('menu-card');
        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="menu-img">
            <div class="menu-info">
                <div class="menu-header">
                    <h3 class="menu-title">${item.name}</h3>
                    <span class="menu-price">₹${parseFloat(item.price).toFixed(2)}</span>
                </div>
                <p class="menu-desc">${item.desc}</p>
                <div class="menu-action-container" id="menu-action-${item.id}">
                    <button class="add-to-cart" onclick="addToCart(${item.id})">Add to Cart</button>
                </div>
            </div>
        `;
        menuContainer.appendChild(card);
    });
    
    // Update buttons in case items are already in cart
    if (typeof updateMenuActions === 'function') {
        updateMenuActions();
    }
}

// Initial Render
renderMenu(menuItems);

// Filter Menu
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filter = btn.getAttribute('data-filter');
        if (filter === 'all') {
            renderMenu(menuItems);
        } else {
            const filteredItems = menuItems.filter(item => item.category === filter);
            renderMenu(filteredItems);
        }
    });
});

// Cart Logic
window.addToCart = function(id) {
    const item = menuItems.find(i => i.id == id);
    if (!item) return;
    
    const existingItem = cart.find(i => i.id == id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    
    updateCart();
    
    // Add visual feedback
    const originalCount = cartCount.innerText;
    cartCount.style.transform = 'scale(1.5)';
    setTimeout(() => {
        cartCount.style.transform = 'scale(1)';
    }, 200);
}

window.removeFromCart = function(id) {
    cart = cart.filter(item => item.id != id);
    updateCart();
}

window.changeQuantity = function(id, change) {
    const item = cart.find(i => i.id == id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            updateCart();
        }
    }
}

function updateCart() {
    if (!cartCount || !cartTotalPrice || !cartItemsContainer) return;
    
    // Update count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;
    
    // Update total price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalPrice.innerText = `₹${total.toFixed(2)}`;
    
    // Render items
    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">Your cart is empty.</p>';
    } else {
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.classList.add('cart-item');
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">₹${(item.price * item.quantity).toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <i class="fas fa-trash remove-item" onclick="removeFromCart(${item.id})"></i>
            `;
            cartItemsContainer.appendChild(cartItem);
        });
    }
    
    // Update menu buttons
    if (typeof updateMenuActions === 'function') {
        updateMenuActions();
    }
}

function updateMenuActions() {
    if (!menuItems) return;
    menuItems.forEach(item => {
        const actionContainer = document.getElementById(`menu-action-${item.id}`);
        if (actionContainer) {
            const cartItem = cart.find(i => i.id == item.id);
            const qty = cartItem ? cartItem.quantity : 0;
            if (qty > 0) {
                actionContainer.innerHTML = `
                    <div class="menu-item-qty">
                        <button class="qty-btn-menu" onclick="changeQuantity(${item.id}, -1)">-</button>
                        <span class="qty-count-menu">${qty}</span>
                        <button class="qty-btn-menu" onclick="changeQuantity(${item.id}, 1)">+</button>
                    </div>
                `;
            } else {
                actionContainer.innerHTML = `<button class="add-to-cart" onclick="addToCart(${item.id})">Add to Cart</button>`;
            }
        }
    });
}

// Modal Toggles
if (cartBtn) {
    cartBtn.addEventListener('click', () => {
        cartOverlay.classList.add('active');
    });
}

if (closeCart) {
    closeCart.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
    });
}

// Close when clicking outside modal
if (cartOverlay) {
    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) {
            cartOverlay.classList.remove('active');
        }
    });
}

if (checkoutOverlay) {
    checkoutOverlay.addEventListener('click', (e) => {
        if (e.target === checkoutOverlay) {
            checkoutOverlay.classList.remove('active');
        }
    });
}

if (closeCheckout) {
    closeCheckout.addEventListener('click', () => {
        checkoutOverlay.classList.remove('active');
    });
}

// Proceed to Checkout Logic
window.proceedToCheckout = function() {
    if (cart.length === 0) {
        alert("Please add items to your cart first.");
        return;
    }
    
    // Check Authentication (currentUser is defined in auth.js)
    if (!currentUser) {
        // Not logged in -> Show Auth Modal
        if (typeof openAuthModal === 'function') {
            window.isCheckingOut = true;
            openAuthModal();
        } else {
            alert("Please login first.");
        }
        return;
    }
    
    // Logged in -> Show Checkout Form & Prefill
    cartOverlay.classList.remove('active');
    
    document.getElementById('name').value = currentUser.name;
    document.getElementById('phone').value = currentUser.phone;
    if (currentUser.address) {
        document.getElementById('address').value = currentUser.address;
    }
    
    checkoutOverlay.classList.add('active');
}

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', proceedToCheckout);
}

// Checkout Form Submit
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        
        let total = 0;
        let itemsForOrder = [];
        let orderText = `*New Order - Spice Delight*%0A`;
        orderText += `--------------------%0A`;
        orderText += `*Name:* ${name}%0A`;
        orderText += `*Phone:* ${phone}%0A`;
        orderText += `*Address:* ${address}%0A`;
        orderText += `--------------------%0A`;
        orderText += `*Items:*%0A`;
        
        cart.forEach(item => {
            orderText += `- ${item.quantity}x ${item.name} (₹${(item.price * item.quantity).toFixed(2)})%0A`;
            total += item.price * item.quantity;
            itemsForOrder.push({
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price
            });
        });
        
        orderText += `--------------------%0A`;
        orderText += `*Total Amount:* ₹${total.toFixed(2)}`;
        
        // Save Order to LocalStorage
        const newOrder = {
            id: Date.now().toString(),
            customerEmail: currentUser ? currentUser.email : "guest",
            customerName: name,
            customerPhone: phone,
            customerAddress: address,
            items: itemsForOrder,
            total: total,
            date: new Date().toISOString()
        };
        
        let orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Show Success Toast
        checkoutOverlay.classList.remove('active');
        const toast = document.getElementById('success-toast');
        if (toast) toast.classList.add('show');
        
        // Redirect to WhatsApp after delay
        setTimeout(() => {
            if (toast) toast.classList.remove('show');
            cart = []; // Empty cart
            updateCart();
            checkoutForm.reset(); // Reset form
            
            // Open WhatsApp
            window.open(`https://wa.me/919876543210?text=${orderText}`, '_blank');
        }, 2000);
    });
}

// Init empty cart display
updateCart();
