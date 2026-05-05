// Admin State
let isAdminLoggedIn = sessionStorage.getItem('isAdminLoggedIn') === 'true';

// DOM Elements
const loginView = document.getElementById('admin-login-view');
const dashboardView = document.getElementById('admin-dashboard-view');
const loginForm = document.getElementById('admin-login-form');
const loginError = document.getElementById('admin-login-error');
const logoutBtn = document.getElementById('admin-logout');
const sidebarLinks = document.querySelectorAll('.sidebar-link');
const contentSections = document.querySelectorAll('.content-section');

// Check Login State
function checkLogin() {
    if (isAdminLoggedIn) {
        loginView.classList.remove('active');
        dashboardView.classList.add('active');
        initDashboard();
    } else {
        loginView.classList.add('active');
        dashboardView.classList.remove('active');
    }
}

// Handle Login
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('admin-user').value;
        const pass = document.getElementById('admin-pass').value;

        if (user === 'admin' && pass === '1234') {
            isAdminLoggedIn = true;
            sessionStorage.setItem('isAdminLoggedIn', 'true');
            checkLogin();
        } else {
            loginError.innerText = "Invalid credentials";
            loginError.style.display = 'block';
        }
    });
}

// Handle Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isAdminLoggedIn = false;
        sessionStorage.removeItem('isAdminLoggedIn');
        checkLogin();
    });
}

// Sidebar Navigation
sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        // Remove active class
        sidebarLinks.forEach(l => l.classList.remove('active'));
        contentSections.forEach(s => s.classList.remove('active'));

        // Add active class to target
        link.classList.add('active');
        const targetId = link.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
    });
});

// Init Dashboard
function initDashboard() {
    renderMenuTable();
    renderOrdersTable();
    renderCustomersTable();
    updateStats();
}

/* ================= Menu Management ================= */
let menuItems = JSON.parse(localStorage.getItem('menuItems')) || [];

const menuTableBody = document.getElementById('menu-table-body');
const menuModal = document.getElementById('menu-modal');
const closeMenuModalBtn = document.getElementById('close-menu-modal');
const addMenuBtn = document.getElementById('add-menu-btn');
const menuForm = document.getElementById('menu-form');

function saveMenu() {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    renderMenuTable();
    updateStats();
}

function renderMenuTable() {
    if (!menuTableBody) return;
    menuTableBody.innerHTML = '';
    menuItems.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${item.image}" alt="${item.name}"></td>
            <td>${item.name}</td>
            <td style="text-transform: capitalize;">${item.category}</td>
            <td>₹${parseFloat(item.price).toFixed(2)}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="editMenuItem(${item.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteMenuItem(${item.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        menuTableBody.appendChild(tr);
    });
}

// Modal logic
addMenuBtn.addEventListener('click', () => {
    document.getElementById('modal-title').innerText = "Add Menu Item";
    menuForm.reset();
    document.getElementById('item-id').value = '';
    menuModal.classList.add('active');
});

closeMenuModalBtn.addEventListener('click', () => {
    menuModal.classList.remove('active');
});

// Form Submit (Add/Edit)
menuForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('item-id').value;
    const name = document.getElementById('item-name').value;
    const category = document.getElementById('item-category').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value;
    const desc = document.getElementById('item-desc').value;

    if (id) {
        // Edit
        const index = menuItems.findIndex(i => i.id == id);
        if (index !== -1) {
            menuItems[index] = { id: parseInt(id), name, category, price, image, desc };
        }
    } else {
        // Add
        const newId = menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) + 1 : 1;
        menuItems.push({ id: newId, name, category, price, image, desc });
    }

    saveMenu();
    menuModal.classList.remove('active');
});

// Global functions for inline onclick
window.editMenuItem = function(id) {
    const item = menuItems.find(i => i.id == id);
    if (!item) return;

    document.getElementById('modal-title').innerText = "Edit Menu Item";
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-category').value = item.category;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image;
    document.getElementById('item-desc').value = item.desc;

    menuModal.classList.add('active');
}

window.deleteMenuItem = function(id) {
    if (confirm("Are you sure you want to delete this item?")) {
        menuItems = menuItems.filter(i => i.id != id);
        saveMenu();
    }
}


/* ================= Orders Management ================= */
let orders = JSON.parse(localStorage.getItem('orders')) || [];
const ordersTableBody = document.getElementById('orders-table-body');

function renderOrdersTable() {
    if (!ordersTableBody) return;
    ordersTableBody.innerHTML = '';
    
    // Reload to get freshest orders
    orders = JSON.parse(localStorage.getItem('orders')) || [];

    if (orders.length === 0) {
        ordersTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No orders yet.</td></tr>';
        return;
    }

    // Sort by newest first
    const sortedOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedOrders.forEach(order => {
        const date = new Date(order.date).toLocaleString();
        const itemsList = order.items.map(i => `${i.quantity}x ${i.name}`).join(', ');

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${order.id.slice(-6)}</td>
            <td>${date}</td>
            <td>
                <strong>${order.customerName}</strong><br>
                <small>${order.customerPhone}</small><br>
                <small>${order.customerAddress}</small>
            </td>
            <td style="max-width: 250px;">${itemsList}</td>
            <td style="font-weight:bold; color:var(--primary-color);">₹${order.total.toFixed(2)}</td>
        `;
        ordersTableBody.appendChild(tr);
    });
}

/* ================= Customers Management ================= */
const customersTableBody = document.getElementById('customers-table-body');

function renderCustomersTable() {
    if (!customersTableBody) return;
    customersTableBody.innerHTML = '';
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.length === 0) {
        customersTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No customers registered yet.</td></tr>';
        return;
    }
    
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${user.name}</strong></td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${user.address || '<span style="color:var(--text-muted)">Not provided</span>'}</td>
        `;
        customersTableBody.appendChild(tr);
    });
}

/* ================= Dashboard Stats ================= */
function updateStats() {
    const totalOrdersEl = document.getElementById('total-orders');
    const totalRevenueEl = document.getElementById('total-revenue');
    const totalMenuItemsEl = document.getElementById('total-menu-items');

    if (totalOrdersEl) {
        orders = JSON.parse(localStorage.getItem('orders')) || [];
        totalOrdersEl.innerText = orders.length;
        
        const rev = orders.reduce((sum, ord) => sum + ord.total, 0);
        totalRevenueEl.innerText = `₹${rev.toFixed(2)}`;
    }

    if (totalMenuItemsEl) {
        totalMenuItemsEl.innerText = menuItems.length;
    }
}

// Check initially
checkLogin();
