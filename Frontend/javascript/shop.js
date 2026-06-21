/**
 * SHOPPING GLOBAL LOGIC (Cart, Wishlist, Search)
 * Centralisé pour toutes les pages (Homme, Femme, About, etc.)
 */

// ── 1. INJECTION DE L'INTERFACE DANS LE DOM ──
function initShopUI() {
    const uiHTML = `
        <!-- OVERLAY -->
        <div class="shop-overlay" id="shop-overlay"></div>

        <!-- PANIER SIDEBAR -->
        <div class="shop-sidebar" id="cart-sidebar">
            <div class="sidebar-header">
                <h2><i class="fas fa-shopping-cart"></i> Mon Panier</h2>
                <button class="close-sidebar" id="close-cart"><i class="fas fa-times"></i></button>
            </div>
            <div class="sidebar-content" id="cart-content">
                <!-- Items injectés ici -->
            </div>
            <div class="sidebar-footer">
                <div class="cart-total">Total : <span id="cart-total-price">$0.00</span></div>
                <button class="checkout-btn"><i class="fas fa-wallet"></i> Passer à la caisse</button>
            </div>
        </div>

        <!-- FAVORIS SIDEBAR -->
        <div class="shop-sidebar" id="wishlist-sidebar">
            <div class="sidebar-header">
                <h2><i class="fas fa-heart"></i> Mes Favoris</h2>
                <button class="close-sidebar" id="close-wishlist"><i class="fas fa-times"></i></button>
            </div>
            <div class="sidebar-content" id="wishlist-content">
                <!-- Items injectés ici -->
            </div>
        </div>

        <!-- TOAST CONTAINER -->
        <div class="toast-container" id="toast-container"></div>
    `;
    
    // Injecter à la fin du body
    document.body.insertAdjacentHTML('beforeend', uiHTML);

    // Écouteurs d'événements pour l'UI
    document.getElementById('shop-overlay').addEventListener('click', closeAllSidebars);
    document.getElementById('close-cart').addEventListener('click', closeAllSidebars);
    document.getElementById('close-wishlist').addEventListener('click', closeAllSidebars);

    // Header Links
    const cartIcon = document.getElementById('cart-icon');
    if(cartIcon) cartIcon.addEventListener('click', (e) => { e.preventDefault(); openSidebar('cart-sidebar'); });
    
    // Wishlist Icon (on lui donnera l'id wishlist-btn)
    const wishIcon = document.getElementById('wishlist-btn') || document.querySelector('.header .fa-heart');
    if(wishIcon) wishIcon.addEventListener('click', (e) => { e.preventDefault(); openSidebar('wishlist-sidebar'); });

    renderCart();
    renderWishlist();
    syncWishlistHeartsStatus();
    initScrollReveal();
}

function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, { threshold: 0.1 });
    
    reveals.forEach(el => observer.observe(el));
}

window.showToast = function(message) {
    const container = document.getElementById('toast-container');
    if(!container) return;

    const toast = document.createElement('div');
    toast.className = 'shop-toast';
    toast.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
        <div class="toast-progress"></div>
    `;
    
    container.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Remove after 3s
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400); // wait for exit animation
    }, 3000);
};

function openSidebar(id) {
    document.getElementById('shop-overlay').classList.add('active');
    document.getElementById(id).classList.add('active');
}

function closeAllSidebars() {
    document.getElementById('shop-overlay').classList.remove('active');
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('wishlist-sidebar').classList.remove('active');
}

// ── 2. LOGIQUE DU PANIER ──
let cartStorage = JSON.parse(localStorage.getItem('shoesland-cart') || '[]');

window.addToCart = function(btn, name, price) { // override the global one
    // Essayer de trouver l'image
    let imgSource = 'image/shoes/homme/1.png'; // fallback par défaut
    const parentBox = btn.closest('.box') || btn.closest('.swiper-slide');
    if(parentBox) {
        const img = parentBox.querySelector('img');
        if(img) imgSource = img.getAttribute('src');
    }

    const existing = cartStorage.find(i => i.name === name);
    if (existing) existing.qty++;
    else cartStorage.push({ name, price, img: imgSource, qty: 1 });
    
    saveCart();
    
    // Animation Bouton
    if(btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Ajouté !';
        btn.style.background = '#219150';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '';
        }, 1500);
    }
    
    // Toast global (s'il existe)
    if(typeof showToast === 'function') showToast(`"${name}" ajouté au panier`);
};

function saveCart() {
    localStorage.setItem('shoesland-cart', JSON.stringify(cartStorage));
    renderCart();
}

function updateCartQty(name, delta) {
    const item = cartStorage.find(i => i.name === name);
    if(!item) return;
    item.qty += delta;
    if(item.qty <= 0) {
        cartStorage = cartStorage.filter(i => i.name !== name);
    }
    saveCart();
}

function renderCart() {
    const container = document.getElementById('cart-content');
    const badge = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total-price');
    
    if(!container) return; // Si appelé avant init

    let totalQty = 0;
    let totalPrice = 0;
    container.innerHTML = '';

    if(cartStorage.length === 0) {
        container.innerHTML = `<div class="empty-msg"><i class="fas fa-shopping-basket"></i> Votre panier est vide.</div>`;
    } else {
        cartStorage.forEach(item => {
            totalQty += item.qty;
            totalPrice += item.price * item.qty;
            
            container.insertAdjacentHTML('beforeend', `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}">
                    <div class="item-details">
                        <h3>${item.name}</h3>
                        <div class="price">$${item.price.toFixed(2)}</div>
                        <div class="qty-control">
                            <button class="qty-btn" onclick="updateCartQty('${item.name}', -1)">-</button>
                            <span class="qty-val">${item.qty}</span>
                            <button class="qty-btn" onclick="updateCartQty('${item.name}', 1)">+</button>
                        </div>
                    </div>
                    <button class="remove-btn" onclick="updateCartQty('${item.name}', -9999)"><i class="fas fa-trash"></i></button>
                </div>
            `);
        });
    }

    if(badge) badge.textContent = totalQty;
    if(totalEl) totalEl.textContent = '$' + totalPrice.toFixed(2);
}

// ── 3. LOGIQUE DES FAVORIS (WISHLIST) ──
let wishStorage = JSON.parse(localStorage.getItem('shoesland-wishlist') || '[]');

document.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('.btn-wish');
    if(wishBtn) {
        e.preventDefault();
        
        const parentBox = wishBtn.closest('.box') || wishBtn.closest('.swiper-slide');
        if(!parentBox) return;

        const name = parentBox.querySelector('h3').textContent;
        let priceText = parentBox.querySelector('.price').textContent.replace('$', '').trim().split(' ')[0];
        const price = parseFloat(priceText);
        const img = parentBox.querySelector('img').getAttribute('src');

        toggleWishlist(name, price, img);
    }
});

function toggleWishlist(name, price, img) {
    const index = wishStorage.findIndex(i => i.name === name);
    if(index > -1) {
        wishStorage.splice(index, 1); // remove
        if(typeof showToast === 'function') showToast(`Retiré des favoris`);
    } else {
        wishStorage.push({ name, price, img }); // add
        if(typeof showToast === 'function') showToast(`Ajouté aux favoris !`);
    }
    saveWishlist();
}

function saveWishlist() {
    localStorage.setItem('shoesland-wishlist', JSON.stringify(wishStorage));
    renderWishlist();
    syncWishlistHeartsStatus();
}

function renderWishlist() {
    const container = document.getElementById('wishlist-content');
    if(!container) return;

    container.innerHTML = '';
    if(wishStorage.length === 0) {
        container.innerHTML = `<div class="empty-msg"><i class="fas fa-heart-broken"></i> Aucun favori pour le moment.</div>`;
    } else {
        wishStorage.forEach(item => {
            container.insertAdjacentHTML('beforeend', `
                <div class="wishlist-item">
                    <img src="${item.img}" alt="${item.name}">
                    <div class="item-details">
                        <h3>${item.name}</h3>
                        <div class="price">$${item.price.toFixed(2)}</div>
                        <button class="move-to-cart-btn" onclick="addToCart(null, '${item.name}', ${item.price})">Au panier</button>
                    </div>
                    <button class="remove-btn" onclick="toggleWishlist('${item.name}', 0, '')"><i class="fas fa-trash"></i></button>
                </div>
            `);
        });
    }
}

function syncWishlistHeartsStatus() {
    // Mettre à jour visuellement les coeurs sur la page courante
    document.querySelectorAll('.btn-wish').forEach(btn => {
        const parentBox = btn.closest('.box') || btn.closest('.swiper-slide');
        if(!parentBox) return;
        const name = parentBox.querySelector('h3').textContent;
        
        const isWished = wishStorage.some(i => i.name === name);
        const icon = btn.querySelector('i');
        
        if(isWished) {
            btn.classList.add('active');
            icon.classList.remove('far');
            icon.classList.add('fas', 'active-heart');
        } else {
            btn.classList.remove('active');
            icon.classList.add('far');
            icon.classList.remove('fas', 'active-heart');
        }
    });
}

// ── 4. LOGIQUE DE RECHERCHE GLOBALE ──
(function() {
    const searchInput = document.getElementById('search-box');
    const searchForm = document.getElementById('search-form');
    let searchResultsContainer = document.getElementById('search-results-container');

    if (searchInput && searchForm) {
        if (!searchResultsContainer) {
            searchResultsContainer = document.createElement('div');
            searchResultsContainer.id = 'search-results-container';
            searchResultsContainer.className = 'search-results-container';
            searchForm.style.position = 'relative'; // ensure absolute positioning of dropdown works
            searchForm.appendChild(searchResultsContainer);
        }

        // Empêcher l'envoi de formulaire
        searchForm.addEventListener('submit', e => { e.preventDefault(); doGlobalSearch(); });
        // Filtrer en direct
        searchInput.addEventListener('input', doGlobalSearch);
        
        // Fermer résultats clic en dehors
        document.addEventListener('click', (e) => {
            if (!searchForm.contains(e.target)) {
                searchResultsContainer.classList.remove('active');
            }
        });
    }

    function doGlobalSearch() {
        if (typeof globalProducts === 'undefined') return;

        const query = searchInput.value.toLowerCase().trim();
        if (query.length === 0) {
            searchResultsContainer.classList.remove('active');
            return;
        }
        
        const results = globalProducts.filter(p => p.name.toLowerCase().includes(query));
        
        searchResultsContainer.innerHTML = '';
        
        if (results.length === 0) {
            searchResultsContainer.innerHTML = `<div class="search-empty">Aucun résultat pour "${query}"</div>`;
        } else {
            results.slice(0, 6).forEach(item => {
                searchResultsContainer.insertAdjacentHTML('beforeend', `
                    <a href="${item.link}#products" class="search-result-item">
                        <img src="${item.img}" alt="${item.name}">
                        <div class="search-result-info">
                            <h4>${item.name}</h4>
                            <span>$${item.price.toFixed(2)}</span>
                        </div>
                    </a>
                `);
            });
        }
        
        searchResultsContainer.classList.add('active');
    }
})();

// ── INITIALISATION ──
document.addEventListener('DOMContentLoaded', initShopUI);
const globalProducts = [
  {
    "name": "Nike Air Force 1",
    "price": 95.0,
    "img": "image/shoes/homme/1.png",
    "link": "homme.html"
  },
  {
    "name": "Adidas Stan Smith",
    "price": 75.0,
    "img": "image/shoes/homme/2.png",
    "link": "homme.html"
  },
  {
    "name": "Timberland Pro",
    "price": 110.0,
    "img": "image/shoes/homme/3.png",
    "link": "homme.html"
  },
  {
    "name": "Vans Old Skool",
    "price": 65.0,
    "img": "image/shoes/homme/4.png",
    "link": "homme.html"
  },
  {
    "name": "Puma RS-X Speed",
    "price": 80.0,
    "img": "image/shoes/homme/5.png",
    "link": "homme.html"
  },
  {
    "name": "Ecco Oxford",
    "price": 88.0,
    "img": "image/shoes/homme/6.png",
    "link": "homme.html"
  },
  {
    "name": "New Balance 574",
    "price": 70.0,
    "img": "image/shoes/homme/7.png",
    "link": "homme.html"
  },
  {
    "name": "Converse All Star",
    "price": 55.0,
    "img": "image/shoes/homme/8.png",
    "link": "homme.html"
  },
  {
    "name": "Reebok Club C",
    "price": 72.0,
    "img": "image/shoes/homme/9.png",
    "link": "homme.html"
  },
  {
    "name": "Jordan Air 1",
    "price": 120.0,
    "img": "image/shoes/homme/10.png",
    "link": "homme.html"
  },
  {
    "name": "Asics Gel Nimbus",
    "price": 90.0,
    "img": "image/shoes/homme/11.png",
    "link": "homme.html"
  },
  {
    "name": "Skechers D'Lites",
    "price": 60.0,
    "img": "image/shoes/homme/12.png",
    "link": "homme.html"
  },
  {
    "name": "Nike React Infinity",
    "price": 85.0,
    "img": "image/shoes/homme/13.png",
    "link": "homme.html"
  },
  {
    "name": "Adidas ZX 8000",
    "price": 95.0,
    "img": "image/shoes/homme/14.png",
    "link": "homme.html"
  },
  {
    "name": "Puma Future Rider",
    "price": 60.0,
    "img": "image/shoes/homme/15.png",
    "link": "homme.html"
  },
  {
    "name": "Under Armour HOVR",
    "price": 100.0,
    "img": "image/shoes/homme/16.png",
    "link": "homme.html"
  },
  {
    "name": "Salomon Speedcross",
    "price": 110.0,
    "img": "image/shoes/homme/17.png",
    "link": "homme.html"
  },
  {
    "name": "Merrell Moab 3",
    "price": 95.0,
    "img": "image/shoes/homme/18.png",
    "link": "homme.html"
  },
  {
    "name": "Brooks Ghost 15",
    "price": 115.0,
    "img": "image/shoes/homme/19.png",
    "link": "homme.html"
  },
  {
    "name": "Hoka Clifton 8",
    "price": 130.0,
    "img": "image/shoes/homme/20.png",
    "link": "homme.html"
  },
  {
    "name": "On Cloudstratus",
    "price": 145.0,
    "img": "image/shoes/homme/21.png",
    "link": "homme.html"
  },
  {
    "name": "Mizuno Wave Rider",
    "price": 120.0,
    "img": "image/shoes/homme/22.png",
    "link": "homme.html"
  },
  {
    "name": "Saucony Kinvara",
    "price": 95.0,
    "img": "image/shoes/homme/23.png",
    "link": "homme.html"
  },
  {
    "name": "New Balance 1080",
    "price": 110.0,
    "img": "image/shoes/homme/24.png",
    "link": "homme.html"
  },
  {
    "name": "Nike Pegasus 40",
    "price": 115.0,
    "img": "image/shoes/homme/25.png",
    "link": "homme.html"
  },
  {
    "name": "Adidas Ultraboost 23",
    "price": 140.0,
    "img": "image/shoes/homme/26.png",
    "link": "homme.html"
  },
  {
    "name": "Reebok Nano X3",
    "price": 130.0,
    "img": "image/shoes/homme/27.png",
    "link": "homme.html"
  },
  {
    "name": "Puma Deviate Nitro",
    "price": 120.0,
    "img": "image/shoes/homme/28.png",
    "link": "homme.html"
  },
  {
    "name": "Asics Kayano 30",
    "price": 140.0,
    "img": "image/shoes/homme/29.png",
    "link": "homme.html"
  },
  {
    "name": "Brooks Adrenaline GTS",
    "price": 125.0,
    "img": "image/shoes/homme/30.png",
    "link": "homme.html"
  },
  {
    "name": "Nike Sport Air",
    "price": 75.0,
    "img": "image/shoes/femme/1.png",
    "link": "femme.html"
  },
  {
    "name": "Adidas Casual",
    "price": 65.0,
    "img": "image/shoes/femme/2.png",
    "link": "femme.html"
  },
  {
    "name": "Elle Chic Paris",
    "price": 90.0,
    "img": "image/shoes/femme/3.png",
    "link": "femme.html"
  },
  {
    "name": "Puma Style",
    "price": 58.0,
    "img": "image/shoes/femme/4.png",
    "link": "femme.html"
  },
  {
    "name": "Run Fast Elite",
    "price": 85.0,
    "img": "image/shoes/femme/5.png",
    "link": "femme.html"
  },
  {
    "name": "Luxe Wedge",
    "price": 105.0,
    "img": "image/shoes/femme/6.png",
    "link": "femme.html"
  },
  {
    "name": "Ballerine Dor\u00e9e",
    "price": 72.0,
    "img": "image/shoes/femme/7.png",
    "link": "femme.html"
  },
  {
    "name": "Baskets L\u00e9g\u00e8res",
    "price": 68.0,
    "img": "image/shoes/femme/8.png",
    "link": "femme.html"
  },
  {
    "name": "Escarpins Mode",
    "price": 95.0,
    "img": "image/shoes/femme/9.png",
    "link": "femme.html"
  },
  {
    "name": "Sandales Boh\u00e8me",
    "price": 48.0,
    "img": "image/shoes/femme/10.png",
    "link": "femme.html"
  },
  {
    "name": "Sneakers City",
    "price": 62.0,
    "img": "image/shoes/femme/11.png",
    "link": "femme.html"
  },
  {
    "name": "Talons Soir\u00e9e",
    "price": 115.0,
    "img": "image/shoes/femme/12.png",
    "link": "femme.html"
  },
  {
    "name": "Boho Chic",
    "price": 65.0,
    "img": "image/shoes/femme/13.png",
    "link": "femme.html"
  },
  {
    "name": "Street Style",
    "price": 72.0,
    "img": "image/shoes/femme/14.png",
    "link": "femme.html"
  },
  {
    "name": "Yoga Flow",
    "price": 58.0,
    "img": "image/shoes/femme/15.png",
    "link": "femme.html"
  },
  {
    "name": "Dance Step",
    "price": 80.0,
    "img": "image/shoes/femme/16.png",
    "link": "femme.html"
  },
  {
    "name": "Garden Party",
    "price": 68.0,
    "img": "image/shoes/femme/17.png",
    "link": "femme.html"
  },
  {
    "name": "Work Mode",
    "price": 75.0,
    "img": "image/shoes/femme/18.png",
    "link": "femme.html"
  },
  {
    "name": "Festival Mood",
    "price": 52.0,
    "img": "image/shoes/femme/19.png",
    "link": "femme.html"
  },
  {
    "name": "Weekend Look",
    "price": 62.0,
    "img": "image/shoes/femme/20.png",
    "link": "femme.html"
  },
  {
    "name": "Office Chic",
    "price": 85.0,
    "img": "image/shoes/femme/21.png",
    "link": "femme.html"
  },
  {
    "name": "Beach Walk",
    "price": 45.0,
    "img": "image/shoes/femme/22.png",
    "link": "femme.html"
  },
  {
    "name": "Evening Star",
    "price": 90.0,
    "img": "image/shoes/femme/23.png",
    "link": "femme.html"
  },
  {
    "name": "Sport Plus",
    "price": 70.0,
    "img": "image/shoes/femme/24.png",
    "link": "femme.html"
  },
  {
    "name": "Comfort First",
    "price": 55.0,
    "img": "image/shoes/femme/25.png",
    "link": "femme.html"
  },
  {
    "name": "Trend Setter",
    "price": 78.0,
    "img": "image/shoes/femme/26.png",
    "link": "femme.html"
  },
  {
    "name": "Mule Chic",
    "price": 60.0,
    "img": "image/shoes/femme/27.png",
    "link": "femme.html"
  },
  {
    "name": "City Runner",
    "price": 82.0,
    "img": "image/shoes/femme/28.png",
    "link": "femme.html"
  },
  {
    "name": "Luxe Flat",
    "price": 95.0,
    "img": "image/shoes/femme/29.png",
    "link": "femme.html"
  },
  {
    "name": "Summer Queen",
    "price": 68.0,
    "img": "image/shoes/femme/30.png",
    "link": "femme.html"
  }
];
