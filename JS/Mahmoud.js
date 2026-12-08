/* ROYAL HOTEL - USER DASHBOARD + SHARED LOCAL STORAGE */
(function () {
  "use strict";

  const STORAGE = {
    bookings: "royalBookings",
    favorites: "royalFavorites",
    user: "royalUser",
    photo: "royalProfilePhoto"
  };

  const ROOMS = {
    standard: { name: "Standard Room", price: 195, image: "Images/Img/Standard.png", page: "Detail-Standard-Room.html", maxGuests: 2 },
    deluxe: { name: "Deluxe Room", price: 285, image: "Images/Img/Deluxe.png", page: "Detail-Deluxe-Room.html", maxGuests: 2 },
    twin: { name: "Twin Room", price: 245, image: "Images/Img/Twin.png", page: "Detail-Twin-Room.html", maxGuests: 2 },
    family: { name: "Family Room", price: 365, image: "Images/Img/Family.png", page: "Detail-Family-Room.html", maxGuests: 4 },
    executive: { name: "Executive Suite", price: 650, image: "Images/Img/Executive.png", page: "Detail-Executive-Room.html", maxGuests: 2 }
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { alert("Your browser could not save this data. Check its storage settings."); return false; }
  }
  function readUser() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE.user) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (_) { return {}; }
  }
  function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }
  function dateISO(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  }
  function statusOf(booking) {
    if (booking.cancelled === true) return "cancelled";
    if (dateISO(booking.checkOut) && booking.checkOut <= todayISO()) return "previous";
    return "upcoming";
  }
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  }
  function money(amount) {
    return "£" + Number(amount || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function dateRange(a, b) {
    if (!a || !b) return "Dates not available";
    return `${new Date(a + "T00:00:00").toLocaleDateString("en-GB")} – ${new Date(b + "T00:00:00").toLocaleDateString("en-GB")}`;
  }

  let bookings = readArray(STORAGE.bookings);
  let favorites = [...new Set(readArray(STORAGE.favorites).filter(id => Object.hasOwn(ROOMS, id)))];
  let user = readUser();
  let activeBookingFilter = "upcoming";

  function persistFavorites() { save(STORAGE.favorites, favorites); }
  function persistBookings() { save(STORAGE.bookings, bookings); }

  function showPage(pageName) {
    $$(".dashboard-panel").forEach(panel => panel.classList.toggle("active", panel.id === `page-${pageName}`));
    $$(".dashboard-nav-link[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === pageName));
    if (pageName === "bookings") renderBookings();
    if (pageName === "favorites") renderFavorites();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function roomCard(id, compact = false) {
    const room = ROOMS[id];
    if (!room) return "";
    return `<article class="favorite-card">
      <img src="${room.image}" alt="${safeText(room.name)}">
      <div class="favorite-card-body">
        <h3>${safeText(room.name)}</h3>
        <p>From ${money(room.price)} / night</p>
        <div class="favorite-card-actions">
          <a class="small-btn primary" href="${room.page}">View room</a>
          ${compact ? "" : `<button type="button" class="small-btn danger" data-action="remove-favorite" data-room-id="${id}">Remove</button>`}
        </div>
      </div>
    </article>`;
  }

  function renderFavorites() {
    favorites = [...new Set(readArray(STORAGE.favorites).filter(id => Object.hasOwn(ROOMS, id)))];
    const full = $("#favoritesResults");
    const overview = $("#overviewFavorites");
    const count = favorites.length;

    if ($("#favoriteCount")) $("#favoriteCount").textContent = count;
    if ($("#navFavoriteCount")) $("#navFavoriteCount").textContent = count;

    const empty = '<div class="empty-state">You have no saved rooms yet. <a href="Room.html">Explore our rooms</a>.</div>';
    if (full) full.innerHTML = count ? favorites.map(id => roomCard(id)).join("") : empty;
    if (overview) overview.innerHTML = count ? favorites.slice(0, 2).map(id => roomCard(id, true)).join("") : empty;

    // Also updates the Save to favorites button on any room detail page using this JS.
    $$(".favorite-btn[data-room-id]").forEach(button => {
      const id = button.dataset.roomId.toLowerCase();
      const saved = favorites.includes(id);
      button.textContent = saved ? "♥ Saved to favorites" : "♡ Save to favorites";
      button.setAttribute("aria-pressed", String(saved));
    });
  }

  function bookingHTML(booking) {
    const room = ROOMS[booking.room];
    if (!room) return "";
    const status = statusOf(booking);
    const nights = Math.max(1, Math.round((new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000));
    const total = booking.totalPence != null ? Number(booking.totalPence) / 100 : Number(booking.total || 0);
    const label = status === "previous" ? "Previous stay" : status[0].toUpperCase() + status.slice(1);
    return `<article class="booking-item">
      <img class="booking-image" src="${room.image}" alt="${safeText(room.name)}">
      <div class="booking-info">
        <span class="booking-status ${status}">${label}</span>
        <h3>${safeText(room.name)}</h3>
        <p><strong>Reference:</strong> ${safeText(booking.ref || booking.id || "—")}</p>
        <p><i class="fa-regular fa-calendar"></i> ${dateRange(booking.checkIn, booking.checkOut)} · ${nights} night(s)</p>
        <p><i class="fa-regular fa-user"></i> ${Number(booking.adults || booking.guests || 1)} guest(s) · <strong>${money(total)}</strong></p>
        <div class="booking-actions">
          ${status === "upcoming" ? `<button class="small-btn primary" type="button" data-action="cancel-booking" data-ref="${safeText(booking.ref || "")}">Cancel reservation</button>` : ""}
          ${status === "previous" ? `<a class="small-btn primary" href="${room.page}">Book again</a>` : ""}
          <button class="small-btn danger" type="button" data-action="delete-booking" data-ref="${safeText(booking.ref || "")}">Delete record</button>
        </div>
      </div>
    </article>`;
  }

  function renderBookings() {
    bookings = readArray(STORAGE.bookings);
    const groups = { upcoming: [], previous: [], cancelled: [] };
    bookings.forEach(booking => {
      const status = statusOf(booking);
      groups[status].push(booking);
    });

    groups.upcoming.sort((a,b) => String(a.checkIn).localeCompare(String(b.checkIn)));
    groups.previous.sort((a,b) => String(b.checkOut).localeCompare(String(a.checkOut)));
    groups.cancelled.sort((a,b) => String(b.checkIn).localeCompare(String(a.checkIn)));

    const total = bookings.length;
    const upcoming = groups.upcoming.length;
    if ($("#totalBookings")) $("#totalBookings").textContent = total;
    if ($("#upcomingCount")) $("#upcomingCount").textContent = upcoming;
    if ($("#navBookingCount")) $("#navBookingCount").textContent = total;
    if ($("#filterUpcoming")) $("#filterUpcoming").textContent = groups.upcoming.length;
    if ($("#filterPrevious")) $("#filterPrevious").textContent = groups.previous.length;
    if ($("#filterCancelled")) $("#filterCancelled").textContent = groups.cancelled.length;

    const overview = $("#overviewUpcoming");
    const current = groups.upcoming[0];
    if (overview) {
      overview.innerHTML = current ? bookingHTML(current) : `
        <div class="empty-state booking-empty-state">
          <i class="fa-regular fa-calendar-xmark" aria-hidden="true"></i>
          <h3>No Upcoming Reservations</h3>
          <p>You don't have any upcoming reservations yet. Explore our rooms and plan your next stay with us.</p>
          <a href="Room.html" class="empty-state-btn">Explore Rooms</a>
        </div>`;
    }

    const selected = groups[activeBookingFilter];
    const result = $("#bookingResults");
    if (result) {
      const emptyMessages = {
        upcoming: "You don't have any upcoming reservations yet.",
        previous: "You haven't completed a stay with us yet.",
        cancelled: "You don't have any cancelled reservations."
      };
      result.innerHTML = selected.length
        ? selected.map(bookingHTML).join("")
        : `<div class="empty-state booking-empty-state">
             <h3>No ${activeBookingFilter.charAt(0).toUpperCase() + activeBookingFilter.slice(1)} Bookings</h3>
             <p>${emptyMessages[activeBookingFilter]}</p>
             <a href="Room.html" class="empty-state-btn">Explore Rooms</a>
           </div>`;
    }

    $$(".filter-btn").forEach(button => button.classList.toggle("active", button.dataset.bookingFilter === activeBookingFilter));
  }

  function renderUser() {
    user = readUser();
    const name = String(user.name || "").trim();
    const email = String(user.email || "").trim();
    if ($("#welcomeName")) $("#welcomeName").textContent = name ? name.split(/\s+/)[0] : "Guest";
    if ($("#sidebarName")) $("#sidebarName").textContent = name || "Royal Guest";
    if ($("#sidebarEmail")) $("#sidebarEmail").textContent = email || "Add your email";
    if ($("#profileName")) $("#profileName").value = name;
    if ($("#profileEmail")) $("#profileEmail").value = email;

    const photo = localStorage.getItem(STORAGE.photo);
    if (photo && $("#profileImage")) $("#profileImage").src = photo;
  }

  function initProfileForm() {
    const profileForm = $("#profileForm");
    if (profileForm) {
      profileForm.addEventListener("submit", event => {
        event.preventDefault();
        const nextUser = {
          name: $("#profileName").value.trim(),
          email: $("#profileEmail").value.trim()
        };
        if (!nextUser.name || !nextUser.email) return;
        if (!save(STORAGE.user, nextUser)) return;
        user = nextUser;
        if ($("#profileMessage")) $("#profileMessage").textContent = "Your profile details have been saved.";
        renderUser();
      });
    }

    const uploadPhoto = $("#uploadPhoto");
    if (uploadPhoto) {
      uploadPhoto.addEventListener("change", event => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) return alert("Please choose an image file.");
        const reader = new FileReader();
        reader.onload = () => {
          try {
            localStorage.setItem(STORAGE.photo, reader.result);
            if ($("#profileImage")) $("#profileImage").src = reader.result;
          } catch (_) {
            alert("This image is too large to save in LocalStorage. Please choose a smaller image.");
          }
        };
        reader.readAsDataURL(file);
      });
    }

    initSupportForm();
  }

  function initSupportForm() {
    const supportForm = $("#supportForm");
    if (!supportForm) return;

    const supportKey = "royalSupportRequests";

    function renderSupportRequests() {
      const container = $("#supportRequests");
      if (!container) return;

      let requests = [];
      try { requests = JSON.parse(localStorage.getItem(supportKey) || "[]"); }
      catch (_) { requests = []; }

      container.innerHTML = requests.length
        ? requests.slice().reverse().map(item => `
            <article class="support-request-item">
              <strong>${safeText(item.topic)}</strong>
              <p>${safeText(item.question)}</p>
              <small>${safeText(item.date)}</small>
            </article>`).join("")
        : '<div class="empty-state">You have no support requests yet.</div>';
    }

    supportForm.addEventListener("submit", event => {
      event.preventDefault();
      const topic = $("#supportTopic")?.value || "";
      const question = $("#supportQuestion")?.value.trim() || "";
      if (!topic || !question) return;

      let requests = [];
      try { requests = JSON.parse(localStorage.getItem(supportKey) || "[]"); }
      catch (_) { requests = []; }

      requests.push({
        topic,
        question,
        date: new Date().toLocaleString()
      });

      if (!save(supportKey, requests)) return;
      supportForm.reset();
      if ($("#supportMessage")) $("#supportMessage").textContent = "Your question has been saved.";
      renderSupportRequests();
    });

    renderSupportRequests();
  }

  function initDashboardNavigation() {
    $$(".dashboard-nav-link[data-page]").forEach(button => {
      button.addEventListener("click", () => showPage(button.dataset.page));
    });
    $$("[data-go]").forEach(button => button.addEventListener("click", () => showPage(button.dataset.go)));
    $$(".filter-btn").forEach(button => {
      button.addEventListener("click", () => {
        activeBookingFilter = button.dataset.bookingFilter;
        renderBookings();
      });
    });
  }

  function initActions() {
    document.addEventListener("click", event => {
      const favoriteButton = event.target.closest(".favorite-btn[data-room-id]");
      if (favoriteButton) {
        const id = favoriteButton.dataset.roomId.toLowerCase();
        if (!Object.hasOwn(ROOMS, id)) return;
        favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
        persistFavorites();
        renderFavorites();
        return;
      }

      const removeFavorite = event.target.closest('[data-action="remove-favorite"]');
      if (removeFavorite) {
        const id = removeFavorite.dataset.roomId;
        favorites = favorites.filter(item => item !== id);
        persistFavorites();
        renderFavorites();
        return;
      }

      const cancelButton = event.target.closest('[data-action="cancel-booking"]');
      if (cancelButton) {
        const ref = cancelButton.dataset.ref;
        if (!confirm("Are you sure you want to cancel this reservation?")) return;
        const booking = bookings.find(item => item.ref === ref);
        if (booking) {
          booking.cancelled = true;
          persistBookings();
          renderBookings();
        }
        return;
      }

      const deleteButton = event.target.closest('[data-action="delete-booking"]');
      if (deleteButton) {
        const ref = deleteButton.dataset.ref;
        if (!confirm("Delete this booking record from this browser?")) return;
        bookings = bookings.filter(item => item.ref !== ref);
        persistBookings();
        renderBookings();
      }

      const deleteAccountButton = event.target.closest('[data-action="delete-account"]');
      if (deleteAccountButton) {
        if (!confirm("Delete your account data from this browser? This will remove your bookings, favorites, profile, photo and support requests.")) return;
        ["royalBookings", "royalFavorites", "royalUser", "royalProfilePhoto", "royalSupportRequests"].forEach(key => localStorage.removeItem(key));
        window.location.href = "login.html";
      }
    });
  }

  function initStorageSync() {
    window.addEventListener("storage", event => {
      if (!event.key || Object.values(STORAGE).includes(event.key)) {
        bookings = readArray(STORAGE.bookings);
        favorites = readArray(STORAGE.favorites);
        user = readUser();
        renderBookings();
        renderFavorites();
        renderUser();
      }
    });
  }

  function start() {
    initDashboardNavigation();
    initProfileForm();
    initActions();
    initStorageSync();
    renderBookings();
    renderFavorites();
    renderUser();
    // Support requests are rendered when the support form is initialized.
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  // Useful for checking the saved data from the browser console.
  window.RoyalHotelDashboard = {
    getBookings: () => readArray(STORAGE.bookings),
    getFavorites: () => readArray(STORAGE.favorites),
    getUser: () => readUser()
  };
})();
