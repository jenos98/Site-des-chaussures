// ── HEADER ──────────────────────────────────────────
const menuBtn = document.getElementById('menu-btn');
const navbar  = document.getElementById('navbar');
if (menuBtn && navbar) {
    menuBtn.onclick = () => navbar.classList.toggle('active');
    window.onscroll = () => navbar.classList.remove('active');
}

// updateCartCount géré par shop.js
// ── ENVOI DU FORMULAIRE ───────────────────────────────
function sendMessage(e) {
    e.preventDefault();
    const btn  = document.getElementById('send-btn');
    const form = document.getElementById('contact-form');
    const successMsg = document.getElementById('success-msg');

    // Animation de chargement
    btn.classList.add('loading');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';

    // Simulation d'envoi (2 secondes)
    setTimeout(() => {
        form.style.display = 'none';
        successMsg.classList.add('show');

        // Scroll vers le message
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 2000);
}

// ── VALIDATION EN TEMPS RÉEL ──────────────────────────
const inputs = document.querySelectorAll('.form-group input, .form-group textarea, .form-group select');
inputs.forEach(input => {
    input.addEventListener('blur', () => {
        if (input.required && !input.value.trim()) {
            input.style.borderColor = '#e74c3c';
        } else {
            input.style.borderColor = '';
        }
    });
    input.addEventListener('input', () => {
        input.style.borderColor = '';
    });
});
