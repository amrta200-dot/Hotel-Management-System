/* account.js — profile.html + settings.html. Needs auth.js loaded first. */
(() => {
    const user = getCurrentUser();
    if (!user) return;                      // requireAuth() is already redirecting

    const msg = document.getElementById('accountMsg');
    const flash = text => {
        if (!msg) return;
        msg.textContent = text;
        msg.hidden = false;
        setTimeout(() => { msg.hidden = true; }, 2500);
    };

    /* ----- Profile ----- */
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        const info = document.getElementById('profileInfo');
        const renderInfo = u => {
            info.replaceChildren();
            [['Email', u.email],
             ['Member since', new Date(u.createdAt).toLocaleDateString()]].forEach(([label, value]) => {
                const row = document.createElement('p');
                const strong = document.createElement('strong');
                strong.textContent = label + ': ';
                row.append(strong, document.createTextNode(value));
                info.append(row);
            });
        };
        renderInfo(user);
        profileForm.firstName.value = user.firstName;
        profileForm.lastName.value = user.lastName;

        profileForm.addEventListener('submit', e => {
            e.preventDefault();
            const firstName = profileForm.firstName.value.trim();
            const lastName = profileForm.lastName.value.trim();
            if (!firstName || !lastName) return;
            updateCurrentUser({ firstName, lastName });
            window.dispatchEvent(new Event('pageshow'));   // refresh the navbar menu
            flash('Profile updated.');
        });
    }

    /* ----- Settings ----- */
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
        const optIn = document.getElementById('marketingOptIn');
        optIn.checked = Boolean(user.marketingOptIn);
        settingsForm.addEventListener('submit', e => {
            e.preventDefault();
            updateCurrentUser({ marketingOptIn: optIn.checked });
            flash('Settings saved.');
        });
    }
})();