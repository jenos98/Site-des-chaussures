// ── HEADER MENU ──────────────────────────────────────
const menuBtn = document.getElementById('menu-btn');
const navbar  = document.getElementById('navbar');
if (menuBtn && navbar) {
    menuBtn.onclick = () => navbar.classList.toggle('active');
    window.onscroll = () => navbar.classList.remove('active');
}

// updateCartCount géré par shop.js
// ── FAQ ACCORDÉON ─────────────────────────────────────
function toggleFaq(questionEl) {
    const item   = questionEl.parentElement;
    const isOpen = item.classList.contains('open');

    // Fermer tous les items
    document.querySelectorAll('.faq-item').forEach(f => f.classList.remove('open'));

    // Ouvrir celui cliqué (sauf si déjà ouvert)
    if (!isOpen) item.classList.add('open');
}

// ── COMPTEUR ANIMÉ ────────────────────────────────────
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const target = parseInt(counter.dataset.target);
        const duration = 2000;
        const step     = target / (duration / 16);
        let current    = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                counter.textContent = target.toLocaleString();
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current).toLocaleString();
            }
        }, 16);
    });
}

// Déclencher le compteur quand la section est visible
const statsSection = document.querySelector('.stats-section');
if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            animateCounters();
            observer.disconnect();
        }
    }, { threshold: 0.3 });
    observer.observe(statsSection);
}
