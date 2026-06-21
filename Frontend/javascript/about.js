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

// ── HERO SLIDER ──────────────────────────────────────
const slides = document.querySelectorAll('.home .slides-container .slide');
let currentIndex = 0;

function showSlide(n) {
    slides[currentIndex].classList.remove('active');
    currentIndex = (n + slides.length) % slides.length;
    slides[currentIndex].classList.add('active');
}

function nextSlide() { showSlide(currentIndex + 1); }
function prevSlide() { showSlide(currentIndex - 1); }

// Auto-play toutes les 5 secondes
setInterval(nextSlide, 5000);

// ── SWIPER (produits vedettes) ───────────────────────
// FIXED: 'new Swiper' (majuscule), 'slidesPerView' (typo corrigé)
var swiper = new Swiper(".featured-slider", {
    loop: true,
    spaceBetween: 20,
    autoplay: {
        delay: 3500,
        disableOnInteraction: false,
    },
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },
    breakpoints: {
        0:    { slidesPerView: 1 },
        450:  { slidesPerView: 2 },
        768:  { slidesPerView: 3 },
        1200: { slidesPerView: 4 },
    },
});

// ── PANIER, TOAST ─────────────────────────────────────
// Gérés par shop.js


// ── NEWSLETTER ────────────────────────────────────────
function subscribeNewsletter(e) {
    e.preventDefault();
    const input = e.target.querySelector('input');
    showToast(`Merci ! "${input.value}" inscrit avec succès !`);
    input.value = '';
}
