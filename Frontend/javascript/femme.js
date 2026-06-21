// ── HEADER ──────────────────────────────────────────
const searchForm = document.getElementById('search-form');
const navbar     = document.getElementById('navbar');

document.getElementById('search-btn').onclick = () => {
    searchForm.classList.toggle('active');
    navbar.classList.remove('active');
};
document.getElementById('menu-btn').onclick = () => {
    navbar.classList.toggle('active');
    searchForm.classList.remove('active');
};
window.onscroll = () => {
    searchForm.classList.remove('active');
    navbar.classList.remove('active');
};

// ── CHANGEMENT D'IMAGE PRINCIPALE ───────────────────
function changeShoe(el, src) {
    document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    const main = document.getElementById('main-femme-shoe');
    main.style.opacity = '0';
    main.style.transform = 'scale(.9)';
    setTimeout(() => {
        main.src = src;
        main.style.opacity = '1';
        main.style.transform = 'scale(1)';
    }, 250);
}

// ── FILTRE PRODUITS ──────────────────────────────────
function filterProducts(btn, category) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.box').forEach(box => {
        if (category === 'all' || box.dataset.cat === category) {
            box.style.display = 'block';
            box.style.animation = 'fadeIn .4s ease';
        } else {
            box.style.display = 'none';
        }
    });
}

// ── SWIPER ───────────────────────────────────────────
var swiper = new Swiper(".featured-slider", {
    loop: true,
    spaceBetween: 20,
    autoplay: { delay: 3500, disableOnInteraction: false },
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    breakpoints: {
        0:    { slidesPerView: 1 },
        450:  { slidesPerView: 2 },
        768:  { slidesPerView: 3 },
        1200: { slidesPerView: 4 },
    },
});

// ── PANIER ET TOAST (GÉRÉS PAR SHOP.JS) ───────────────

// Auto-rotation de l'image hero toutes les 4 s
const thumbs = document.querySelectorAll('.thumb');
let thumbIndex = 0;
setInterval(() => {
    thumbIndex = (thumbIndex + 1) % thumbs.length;
    changeShoe(thumbs[thumbIndex], thumbs[thumbIndex].querySelector('img').src);
}, 4000);

