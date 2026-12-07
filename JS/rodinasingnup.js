/* signup.js — needs auth.js loaded first */
redirectIfLoggedIn();

(() => {
    const byId = id => document.getElementById(id);

    const form = byId('signupForm');
    const inputs = {
        firstName: byId('firstName'),
        lastName: byId('lastName'),
        email: byId('email'),
        password: byId('password'),
        terms: byId('terms')
    };

    /* Regular expressions */
    const NAME_RE = /^\p{L}+(?:[ '’-]\p{L}+)*$/u;          // letters (any language), single spaces, ' or -
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PASSWORD_RULES = {
        length: v => /^.{8,128}$/.test(v),
        letterCase: v => /[a-z]/.test(v) && /[A-Z]/.test(v),
        number: v => /\d/.test(v)
    };

    /* Each validator returns an error message, or '' when the value is valid */
    function validateName(value, label) {
        const v = value.trim();
        if (!v) return `Enter your ${label}.`;
        if (v.length < 2 || v.length > 30 || !NAME_RE.test(v)) {
            return 'Use letters only (2–30 characters).';
        }
        return '';
    }

    const validators = {
        firstName: el => validateName(el.value, 'first name'),
        lastName: el => validateName(el.value, 'last name'),
        email: el => {
            const v = el.value.trim();
            if (!v) return 'Enter your email address.';
            if (!EMAIL_RE.test(v)) return 'Enter a valid email, like you@example.com.';
            return '';
        },
        password: el => {
            updatePasswordHints(el.value);
            return passwordPassed(el.value) === 3 ? '' : 'Meet all the password requirements below.';
        },
        terms: el => (el.checked ? '' : 'Please accept to continue.')
    };

    /* Password hints + strength meter */
    function passwordPassed(value) {
        return Object.values(PASSWORD_RULES).filter(test => test(value)).length;
    }

    function updatePasswordHints(value) {
        document.querySelectorAll('#passwordRules li').forEach(item => {
            item.classList.toggle('ok', PASSWORD_RULES[item.dataset.rule](value));
        });
        const passed = passwordPassed(value);
        byId('strengthMeter').dataset.s = value ? Math.min(4, passed + (value.length >= 12 ? 1 : 0)) : 0;
    }

    /* Show / clear an error under a field */
    function showError(el, message) {
        const feedback = el.parentElement.querySelector('.invalid-feedback');
        el.classList.toggle('is-invalid', Boolean(message));
        el.setAttribute('aria-invalid', message ? 'true' : 'false');
        if (feedback) feedback.textContent = message;
    }

    function validateField(name) {
        const el = inputs[name];
        const message = validators[name](el);
        showError(el, message);
        return message === '';
    }

    /* Live validation: on every keystroke, and when leaving a field */
    ['firstName', 'lastName', 'email', 'password'].forEach(name => {
        inputs[name].addEventListener('input', () => validateField(name));
        inputs[name].addEventListener('blur', () => validateField(name));
    });
    inputs.terms.addEventListener('change', () => validateField('terms'));

    updatePasswordHints('');

    /* Show / hide password */
    byId('togglePassword').addEventListener('click', e => {
        const isHidden = inputs.password.type === 'password';
        inputs.password.type = isHidden ? 'text' : 'password';
        e.target.textContent = isHidden ? 'Hide' : 'Show';
        e.target.setAttribute('aria-pressed', isHidden);
    });

    /* Submit */
    form.addEventListener('submit', e => {
        e.preventDefault();

        // validate every field (not just the first failing one) so all errors show together
        const results = Object.keys(inputs).map(name => ({ name, valid: validateField(name) }));
        const firstInvalid = results.find(r => !r.valid);
        if (firstInvalid) {
            inputs[firstInvalid.name].focus();
            return;
        }

        const result = registerUser({
            firstName: inputs.firstName.value,
            lastName: inputs.lastName.value,
            email: inputs.email.value,
            password: inputs.password.value,
            marketingOptIn: byId('offers').checked
        });

        if (!result.ok && result.error === 'EMAIL_EXISTS') {
            showError(inputs.email, 'This email is already registered. Sign in instead.');
            inputs.email.focus();
            return;
        }

        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Creating account…';
        // replace() so the signup page is not kept in history (Back won't bounce into it)
        window.location.replace(ROUTES.home);
    });
})();