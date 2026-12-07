/* login.js — needs auth.js loaded first */
(() => {
    const form = document.getElementById('loginForm');
    const errorBox = document.getElementById('loginError');
    if (!form) return;

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = !message;
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        const email = form.email.value.trim();
        const password = form.password.value;

        if (!EMAIL_RE.test(email)) {
            showError('Enter a valid email, like you@example.com.');
            form.email.focus();
            return;
        }
        if (!password) {
            showError('Enter your password.');
            form.password.focus();
            return;
        }

        const result = loginUser(email, password);
        if (!result.ok) {
            showError('Wrong email or password. If you are new, create an account first.');
            return;
        }
        // replace() so the login page is not kept in history
        window.location.replace(ROUTES.home);
    });

    form.addEventListener('input', () => showError(''));
})();