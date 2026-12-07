/* user-menu.js — needs auth.js loaded first.
   - guest      -> Login / Sign up
   - logged in  -> Settings / About / Profile / Log out */
(() => {
    const menu = document.getElementById('userMenu');
    const btn = document.getElementById('userMenuBtn');
    const list = document.getElementById('userDropdown');
    if (!menu || !btn || !list) return;

    const escapeHtml = str => String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    function render() {
        const user = getCurrentUser();

        // the "Login" link inside the navbar only makes sense for guests
        document.querySelectorAll('.navbar-nav a[href="login.html"]').forEach(a => {
            a.closest('li').hidden = Boolean(user);
        });

        if (!user) {
            list.innerHTML = `
                <li role="none"><a role="menuitem" href="login.html"><i class="fa-solid fa-right-to-bracket"></i> Login</a></li>
                <li role="none"><a role="menuitem" href="Signup.html"><i class="fa-solid fa-user-plus"></i> Sign up</a></li>`;
            return;
        }

        list.innerHTML = `
            <li class="user-dropdown-head" role="presentation">
                <span class="user-name">${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</span>
                <span class="user-email">${escapeHtml(user.email)}</span>
            </li>
            <li role="none"><a role="menuitem" href="settings.html"><i class="fa-solid fa-gear"></i> Settings</a></li>
            <li role="none"><a role="menuitem" href="about.html"><i class="fa-solid fa-circle-info"></i> About</a></li>
            <li role="none"><a role="menuitem" href="profile.html"><i class="fa-solid fa-user"></i> Profile</a></li>
            <li role="none"><button role="menuitem" type="button" id="logoutBtn" class="logout-item"><i class="fa-solid fa-right-from-bracket"></i> Log out</button></li>`;

        document.getElementById('logoutBtn').addEventListener('click', logout);
    }

    function setOpen(open) {
        menu.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open);
    }

    btn.addEventListener('click', e => {
        e.stopPropagation();
        setOpen(!menu.classList.contains('open'));
    });
    document.addEventListener('click', e => {
        if (!menu.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') { setOpen(false); btn.focus(); }
    });

    window.addEventListener('storage', render);
    window.addEventListener('pageshow', render);

    render();
})();