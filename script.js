// script.js - Cute Shop

let productsData = [];

async function loadProducts() {
    try {
        const response = await fetch('products.json');

        if (!response.ok) {
            throw new Error('products.json not found');
        }

        const data = await response.json();

        // Ensure products always have valid images
        productsData = data.products.map(product => ({
            ...product,
            image: product.image && product.image.startsWith('http')
                ? product.image
                : 'https://placehold.co/400x300/pink/white?text=Cute+Shop'
        }));

        return productsData;

    } catch (error) {
        console.error('Error loading products:', error);
        return [];
    }
}

function getCart() {
    const cart = localStorage.getItem('cuteshop_cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cuteshop_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();

    const total = cart.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    document.querySelectorAll('.cart-count').forEach(badge => {
        badge.innerText = total;
    });
}

function showNotification(message) {
    const notification = document.createElement('div');

    notification.innerText = message;

    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--primary);
        color: white;
        padding: 12px 24px;
        border-radius: 50px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        font-weight: bold;
        box-shadow: 0 10px 20px rgba(0,0,0,0.15);
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

function addToCart(productId) {

    let cart = getCart();

    const product = productsData.find(p => p.id === productId);

    if (!product) return;

    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart(cart);

    showNotification(`🎀 ${product.name} added to cart!`);
}

function removeFromCart(productId) {

    let cart = getCart();

    cart = cart.filter(item => item.id !== productId);

    saveCart(cart);

    if (window.location.pathname.includes('cart.html')) {
        renderCartPage();
    }
}

function updateQuantity(productId, newQuantity) {

    let cart = getCart();

    const item = cart.find(item => item.id === productId);

    if (item) {

        newQuantity = parseInt(newQuantity);

        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            saveCart(cart);
        }
    }

    if (window.location.pathname.includes('cart.html')) {
        renderCartPage();
    }
}

function getCartTotal() {

    const cart = getCart();

    return cart.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
    }, 0);
}

async function renderShopPage() {

    const container = document.getElementById('allProducts');

    if (!container) return;

    const products = await loadProducts();

    if (products.length === 0) {

        container.innerHTML = `
            <p style="text-align:center; padding:40px;">
                No products found. Make sure products.json exists!
            </p>
        `;

        return;
    }

    container.innerHTML = products.map(product => `
        <div class="product-card">

            <div class="product-image-container">
                <img 
                    src="${product.image}" 
                    class="product-image"
                    alt="${product.name}"
                    loading="lazy"
                    onerror="this.src='https://placehold.co/400x300/pink/white?text=Cute+Shop'"
                >

                <span class="product-badge">
                    ✨ Cute!
                </span>
            </div>

            <div class="product-info">

                <div class="product-category">
                    ${product.category}
                </div>

                <h3 class="product-title">
                    ${product.name}
                </h3>

                <div class="product-rating">
                    ⭐ ${product.rating} (${product.reviews})
                </div>

                <div class="product-price">
                    M ${product.price}
                </div>

                <button 
                    class="btn-add" 
                    onclick="addToCart(${product.id})"
                >
                    Add to Cart 🛍️
                </button>

                <a 
                    href="product.html?id=${product.id}" 
                    class="btn-view"
                    style="
                        display:inline-block;
                        margin-top:10px;
                        text-align:center;
                        width:100%;
                        padding:10px;
                        background:transparent;
                        border:1px solid var(--primary);
                        border-radius:50px;
                        text-decoration:none;
                        color:var(--primary);
                    "
                >
                    View Details →
                </a>

            </div>

        </div>
    `).join('');
}

async function renderFeaturedProducts() {

    const container = document.getElementById('featuredProducts');

    if (!container) return;

    const products = await loadProducts();

    const featured = products.slice(0, 4);

    container.innerHTML = featured.map(product => `
        <div class="product-card">

            <div class="product-image-container">
                <img 
                    src="${product.image}" 
                    class="product-image"
                    alt="${product.name}"
                    loading="lazy"
                    onerror="this.src='https://placehold.co/400x300/pink/white?text=Cute+Shop'"
                >
            </div>

            <div class="product-info">

                <h3 class="product-title">
                    ${product.name}
                </h3>

                <div class="product-price">
                    M ${product.price}
                </div>

                <button 
                    class="btn-add" 
                    onclick="addToCart(${product.id})"
                >
                    Add to Cart
                </button>

            </div>

        </div>
    `).join('');
}

async function renderProductDetail() {

    const urlParams = new URLSearchParams(window.location.search);

    const productId = parseInt(urlParams.get('id'));

    const products = await loadProducts();

    const product = products.find(p => p.id === productId);

    if (!product) {

        document.getElementById('productDetail').innerHTML = `
            <p style="text-align:center; padding:40px;">
                Product not found 😢
            </p>
        `;

        return;
    }

    document.getElementById('productDetail').innerHTML = `
        <div 
            style="
                display:grid;
                grid-template-columns:1fr 1fr;
                gap:50px;
                margin:50px 0;
                background:white;
                border-radius:30px;
                padding:30px;
            "
        >

            <div>
                <img 
                    src="${product.image}" 
                    style="width:100%; border-radius:25px;"
                    alt="${product.name}"
                    onerror="this.src='https://placehold.co/500x500/pink/white?text=Product+Image'"
                >
            </div>

            <div>

                <div 
                    style="
                        font-size:0.8rem;
                        color:var(--gray);
                        text-transform:uppercase;
                    "
                >
                    ${product.category}
                </div>

                <h1 
                    style="
                        color:var(--primary);
                        margin:10px 0;
                    "
                >
                    ${product.name}
                </h1>

                <div style="color:#ffc107;">
                    ⭐ ${product.rating}/5 (${product.reviews} reviews)
                </div>

                <div 
                    style="
                        font-size:2rem;
                        font-weight:bold;
                        color:var(--primary);
                        margin:15px 0;
                    "
                >
                    M ${product.price}
                </div>

                <p>${product.description}</p>

                <p style="margin:15px 0;">
                    ✅ In stock (${product.stock} available)
                </p>

                <button 
                    class="btn btn-large" 
                    id="detailAddToCart"
                    style="margin-right:15px;"
                >
                    Add to Cart 🛍️
                </button>

                <a href="cart.html" class="btn btn-outline">
                    View Cart 🎀
                </a>

            </div>

        </div>
    `;

    document
        .getElementById('detailAddToCart')
        .addEventListener('click', () => {
            addToCart(product.id);
        });
}

function renderCartPage() {

    const cart = getCart();

    const container = document.getElementById('cartBody');

    const totalContainer = document.getElementById('cartTotal');

    if (!container) return;

    if (cart.length === 0) {

        container.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding:40px;">
                    🛍️ Your cart is empty.
                    <a href="shop.html" style="color:var(--primary);">
                        Start shopping
                    </a>
                    🎀
                </td>
            </tr>
        `;

        if (totalContainer) {
            totalContainer.innerHTML = '';
        }

        return;
    }

    let total = 0;

    container.innerHTML = cart.map(item => {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;

        return `
            <tr>

                <td>
                    <img 
                        src="${item.image}" 
                        width="50"
                        style="border-radius:10px;"
                        onerror="this.src='https://placehold.co/50x50/pink/white?text=🎀'"
                    >

                    ${item.name}
                </td>

                <td>
                    M ${item.price}
                </td>

                <td>
                    <input 
                        type="number"
                        value="${item.quantity}"
                        min="1"
                        onchange="updateQuantity(${item.id}, this.value)"
                        style="
                            width:60px;
                            padding:8px;
                            border:2px solid #ffc0e0;
                            border-radius:10px;
                        "
                    >
                </td>

                <td>
                    M ${itemTotal}
                </td>

                <td>
                    <button 
                        class="btn-remove"
                        onclick="removeFromCart(${item.id})"
                        style="
                            background:#ff6b6b;
                            color:white;
                            border:none;
                            padding:8px 15px;
                            border-radius:50px;
                            cursor:pointer;
                        "
                    >
                        Remove
                    </button>
                </td>

            </tr>
        `;

    }).join('');

    if (totalContainer) {

        totalContainer.innerHTML = `
            <div 
                style="
                    background:white;
                    padding:20px;
                    border-radius:25px;
                    margin-top:20px;
                "
            >

                <h3>
                    Cart Summary 🛍️
                </h3>

                <p>
                    Subtotal: <strong>M ${total}</strong>
                </p>

                <p>
                    Shipping: Free (Maseru area)
                </p>

                <hr>

                <h3>
                    Total: M ${total}
                </h3>

            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', async () => {

    await loadProducts();

    updateCartCount();

    if (document.getElementById('featuredProducts')) {
        renderFeaturedProducts();
    }

    if (document.getElementById('allProducts')) {
        renderShopPage();
    }

    if (document.getElementById('productDetail')) {
        renderProductDetail();
    }

    if (document.getElementById('cartBody')) {
        renderCartPage();
    }
});

const style = document.createElement('style');

style.textContent = `

    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }

        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    .btn-remove:hover {
        background: #ff4444 !important;
    }

    .product-image {
        width: 100%;
        height: 250px;
        object-fit: cover;
        display: block;
    }

    .product-card {
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .product-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 15px 30px rgba(0,0,0,0.1);
    }

`;

document.head.appendChild(style);