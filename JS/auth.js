/* auth.js — shared by ALL pages. Load it in <head> of every page, before any other project script.
   DEMO ONLY: data lives in localStorage and the password is stored as plain text.
   For production, do registration, login and route protection on the server.

   ===== Storage keys (the whole team uses ONLY these) =====
   users         -> array with every registered user
   currentUser   -> the user who is logged in right now (no password inside)
   helpRequests  -> help / complaint requests sent from the help panel (Amr.js)
*/

const STORAGE_KEYS = {
    users: 'users',
    currentUser: 'currentUser',
    helpRequests: 'helpRequests'
};

const ROUTES = {
    home: './Home.html',
    login: './login.html',
    signup: './Signup.html'
};

/* ---------- storage helpers ---------- */

function readJSON(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch {
        return fallback;
    }
}

function getUsers() {
    const users = readJSON(STORAGE_KEYS.users, []);
    return Array.isArray(users) ? users : [];
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function findUserByEmail(email) {
    const target = String(email).trim().toLowerCase();
    return getUsers().find(user => user.email === target) || null;
}

// copy of the user without the password — this is what goes into "currentUser"
function publicUser(user) {
    const { password, ...safe } = user;
    return safe;
}

function startSession(user) {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(publicUser(user)));
}

/* ---------- register / login / logout ---------- */

function registerUser({ firstName, lastName, email, password, marketingOptIn }) {
    if (findUserByEmail(email)) {
        return { ok: false, error: 'EMAIL_EXISTS' };
    }
    const user = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        marketingOptIn: Boolean(marketingOptIn),
        createdAt: new Date().toISOString()
    };
    const users = getUsers();
    users.push(user);
    saveUsers(users);
    startSession(user);
    return { ok: true };
}

function loginUser(email, password) {
    const user = findUserByEmail(email);
    if (!user || user.password !== password) {
        return { ok: false, error: 'INVALID_CREDENTIALS' };
    }
    startSession(user);
    return { ok: true };
}

// Returns the logged-in user (fresh from "users"), or null.
function getCurrentUser() {
    const session = readJSON(STORAGE_KEYS.currentUser, null);
    if (!session || !session.email) return null;
    const user = findUserByEmail(session.email);   // session is only valid if the user still exists
    return user ? publicUser(user) : null;
}

function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Change fields of the logged-in user in BOTH "users" and "currentUser" (e.g. from profile / settings).
function updateCurrentUser(changes) {
    const session = getCurrentUser();
    if (!session) return false;
    const safeChanges = { ...changes };
    delete safeChanges.email;       // email is the user's id, it can't change here
    const users = getUsers().map(u => (u.email === session.email ? { ...u, ...safeChanges } : u));
    saveUsers(users);
    startSession(users.find(u => u.email === session.email));
    return true;
}

function logout() {
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    window.location.replace(ROUTES.login);
}

/* ---------- Router guards ---------- */

// Put on every PROTECTED page (everything except login / signup), in <head>, right after auth.js:
//   <script>requireAuth();</script>
// Checks on load, and again whenever the page could have gone stale:
// back/forward cache, returning to the tab, or storage changed in another tab.
function requireAuth() {
    const check = () => {
        if (!isLoggedIn()) {
            document.documentElement.style.visibility = 'hidden';
            window.location.replace(ROUTES.login);
        }
    };
    check();
    window.addEventListener('pageshow', check);
    window.addEventListener('focus', check);
    window.addEventListener('storage', check);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) check();
    });
}

// Put on login / signup so a signed-in user skips them.
function redirectIfLoggedIn() {
    const check = () => {
        if (isLoggedIn()) window.location.replace(ROUTES.home);
    };
    check();
    window.addEventListener('pageshow', check);
}