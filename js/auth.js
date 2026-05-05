// Authentication State
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let users = JSON.parse(localStorage.getItem('users')) || [];

// DOM Elements
const authOverlay = document.getElementById('auth-overlay');
const closeAuthBtn = document.getElementById('close-auth');
const authTabs = document.querySelectorAll('.auth-tab');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const userBtn = document.getElementById('user-btn');

const loginError = document.getElementById('login-error');
const signupError = document.getElementById('signup-error');

// Profile Elements
const profileOverlay = document.getElementById('profile-overlay');
const closeProfileBtn = document.getElementById('close-profile');
const profileName = document.getElementById('profile-name');
const profileEmail = document.getElementById('profile-email');
const profilePhone = document.getElementById('profile-phone');
const profileAddress = document.getElementById('profile-address');
const saveProfileBtn = document.getElementById('save-profile-btn');
const profileSavedMsg = document.getElementById('profile-saved-msg');
const orderHistoryList = document.getElementById('order-history-list');
const logoutBtn = document.getElementById('logout-btn');

// Modal Toggles
function openAuthModal() {
    authOverlay.classList.add('active');
}

function closeAuthModal() {
    authOverlay.classList.remove('active');
    // Reset errors
    loginError.style.display = 'none';
    signupError.style.display = 'none';
}

if (closeAuthBtn) {
    closeAuthBtn.addEventListener('click', closeAuthModal);
}

// Close on outside click
if (authOverlay) {
    authOverlay.addEventListener('click', (e) => {
        if (e.target === authOverlay) {
            closeAuthModal();
        }
    });
}

// Profile Modal Logic
function openProfileModal() {
    if (!currentUser) return;
    
    // Populate Data
    profileName.value = currentUser.name;
    profileEmail.innerText = currentUser.email;
    profilePhone.value = currentUser.phone;
    profileAddress.value = currentUser.address || "";
    
    // Load Orders
    loadOrderHistory();
    
    profileOverlay.classList.add('active');
}

function closeProfileModal() {
    profileOverlay.classList.remove('active');
}

if (closeProfileBtn) {
    closeProfileBtn.addEventListener('click', closeProfileModal);
}

if (profileOverlay) {
    profileOverlay.addEventListener('click', (e) => {
        if (e.target === profileOverlay) {
            closeProfileModal();
        }
    });
}

// Save Profile
if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
        const newName = profileName.value.trim();
        const newPhone = profilePhone.value.trim();
        const newAddress = profileAddress.value.trim();
        
        currentUser.name = newName;
        currentUser.phone = newPhone;
        currentUser.address = newAddress;
        
        // Update in users array
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex].name = newName;
            users[userIndex].phone = newPhone;
            users[userIndex].address = newAddress;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Update currentUser
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserIcon(); // To update the tooltip name
        
        profileSavedMsg.style.display = 'block';
        setTimeout(() => {
            profileSavedMsg.style.display = 'none';
        }, 2000);
    });
}

// Load Order History
function loadOrderHistory() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    // Match orders by email
    const myOrders = orders.filter(o => o.customerEmail === currentUser.email).sort((a, b) => new Date(b.date) - new Date(a.date));
    
    orderHistoryList.innerHTML = '';
    
    if (myOrders.length === 0) {
        orderHistoryList.innerHTML = '<p style="color: var(--text-muted); font-size: 0.9rem;">You have not placed any orders yet.</p>';
        return;
    }
    
    myOrders.forEach(order => {
        const date = new Date(order.date).toLocaleString();
        const itemsText = order.items.map(i => `${i.quantity}x ${i.name}`).join(', ');
        
        const div = document.createElement('div');
        div.classList.add('history-item');
        div.innerHTML = `
            <div class="history-item-header">
                <span>Order #${order.id.slice(-6)}</span>
                <span>${date}</span>
            </div>
            <div class="history-item-details">
                <span style="color: var(--text-muted); font-size: 0.9rem;">${itemsText}</span>
            </div>
            <div class="history-item-total">₹${order.total.toFixed(2)}</div>
        `;
        orderHistoryList.appendChild(div);
    });
}

// Tab Switching
authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and forms
        authTabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        
        // Add active class to clicked tab
        tab.classList.add('active');
        
        // Show corresponding form
        const targetFormId = tab.getAttribute('data-tab') + '-form';
        document.getElementById(targetFormId).classList.add('active');
        
        // Clear errors
        loginError.style.display = 'none';
        signupError.style.display = 'none';
    });
});

// Handle Signup
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('signup-name').value;
        const phone = document.getElementById('signup-phone').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        
        // Check if user already exists
        const userExists = users.some(u => u.email === email);
        if (userExists) {
            signupError.innerText = "Email is already registered.";
            signupError.style.display = 'block';
            return;
        }
        
        const newUser = { name, phone, email, password };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Auto-login after signup
        loginUser(newUser);
    });
}

// Handle Login
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            loginUser(user);
        } else {
            loginError.innerText = "Invalid email or password.";
            loginError.style.display = 'block';
        }
    });
}

function loginUser(user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    closeAuthModal();
    updateUserIcon();
    
    // If they were trying to checkout, open checkout modal automatically
    if (window.isCheckingOut && typeof proceedToCheckout === 'function') {
        window.isCheckingOut = false; // reset
        proceedToCheckout();
    }
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserIcon();
    closeProfileModal();
    // Optional alert
    // alert("You have been logged out.");
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutUser);
}

// User Icon logic
function updateUserIcon() {
    if (userBtn) {
        if (currentUser) {
            userBtn.style.color = 'var(--primary-color)';
            userBtn.title = "Profile (" + currentUser.name + ")";
        } else {
            userBtn.style.color = 'white';
            userBtn.title = "Login / Sign Up";
        }
    }
}

if (userBtn) {
    userBtn.addEventListener('click', () => {
        if (currentUser) {
            openProfileModal();
        } else {
            openAuthModal();
        }
    });
}

// Initialize
updateUserIcon();
