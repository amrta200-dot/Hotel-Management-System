/* ROYAL HOTEL DASHBOARD */

(function () {
    "use strict";

    // 1. LocalStorage names
    const STORAGE = {
        bookings: "royalBookings",
        favorites: "royalFavorites",
        user: "royalUser",
        photo: "royalProfilePhoto",
       support: "helpRequests"
    };

    // 2. Room information
    const ROOMS = {
        standard: {
            name: "Standard Room",
            price: 195,
            image: "Images/Img/Standard.png",
            page: "Detail-Standard-Room.html"
        },
        deluxe: {
            name: "Deluxe Room",
            price: 285,
            image: "Images/Img/Deluxe.png",
            page: "Detail-Deluxe-Room.html"
        },
        twin: {
            name: "Twin Room",
            price: 245,
            image: "Images/Img/Twin.png",
            page: "Detail-Twin-Room.html"
        },
        family: {
            name: "Family Room",
            price: 365,
            image: "Images/Img/Family.png",
            page: "Detail-Family-Room.html"
        },
        executive: {
            name: "Executive Suite",
            price: 650,
            image: "Images/Img/Executive.png",
            page: "Detail-Executive-Room.html"
        }
    };

    // 3. Select HTML elements
    function getElement(selector) {
        return document.querySelector(selector);
    }

    function getAllElements(selector) {
        return document.querySelectorAll(selector);
    }

    // 4. Read data from LocalStorage
    function readList(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key)) || [];

            if (Array.isArray(data)) {
                return data;
            }

            return [];
        } catch (error) {
            return [];
        }
    }

    // 5. Save data in LocalStorage
    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            alert("Could not save data.");
            return false;
        }
    }

    // Read user information
    function readUser() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE.user)) || {};
        } catch (error) {
            return {};
        }
    }

    // Prevent user text from being treated as HTML
    function safeText(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const symbols = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return symbols[character];
        });
    }

    // 6. Main variables
    let bookings = readList(STORAGE.bookings);
    let favorites = readList(STORAGE.favorites);
    let user = readUser();

    let activeBookingFilter = "upcoming";

    // 7. Date functions
    function getToday() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return year + "-" + month + "-" + day;
    }

    function getBookingStatus(booking) {
        if (booking.cancelled === true) {
            return "cancelled";
        }

        if (booking.checkOut && booking.checkOut <= getToday()) {
            return "previous";
        }

        return "upcoming";
    }

    function formatMoney(amount) {
        return "£" + Number(amount || 0).toFixed(2);
    }

    function formatDates(checkIn, checkOut) {
        if (!checkIn || !checkOut) {
            return "Dates not available";
        }

        const start = new Date(checkIn + "T00:00:00");
        const end = new Date(checkOut + "T00:00:00");

        return start.toLocaleDateString("en-GB") +
            " – " +
            end.toLocaleDateString("en-GB");
    }

    // Save bookings and favorites
    function saveBookings() {
        saveData(STORAGE.bookings, bookings);
    }

    function saveFavorites() {
        saveData(STORAGE.favorites, favorites);
    }

    // 8. Change dashboard section
    function showPage(pageName) {

        // Hide all sections
        getAllElements(".dashboard-panel").forEach(function (panel) {
            panel.classList.remove("active");

            // Show the selected section
            if (panel.id === "page-" + pageName) {
                panel.classList.add("active");
            }
        });

        // Update active navigation button
        getAllElements(".dashboard-nav-link[data-page]").forEach(function (button) {
            button.classList.remove("active");

            if (button.dataset.page === pageName) {
                button.classList.add("active");
            }
        });

        if (pageName === "bookings") {
            renderBookings();
        }

        if (pageName === "favorites") {
            renderFavorites();
        }

        if (pageName === "help") {
            window.renderSupportRequests();
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // 9. Create a favorite room card
    function createRoomCard(roomId, compact) {

        const room = ROOMS[roomId];

        if (!room) {
            return "";
        }

        let removeButton = "";

        if (!compact) {
            removeButton = `
                <button type="button"
                    class="small-btn danger"
                    data-action="remove-favorite"
                    data-room-id="${roomId}">
                    Remove
                </button>
            `;
        }

        return `
            <article class="favorite-card">

                <img src="${room.image}" alt="${safeText(room.name)}">

                <div class="favorite-card-body">

                    <h3>${safeText(room.name)}</h3>

                    <p>From ${formatMoney(room.price)} / night</p>

                    <div class="favorite-card-actions">

                        <a class="small-btn primary" href="${room.page}">
                            View room
                        </a>

                        ${removeButton}

                    </div>

                </div>

            </article>
        `;
    }

    // 10. Display favorite rooms
    function renderFavorites() {

        favorites = readList(STORAGE.favorites);

        const favoritesList = getElement("#favoritesResults");
        const overviewList = getElement("#overviewFavorites");

        const count = favorites.length;

        // Update favorites numbers
        if (getElement("#favoriteCount")) {
            getElement("#favoriteCount").textContent = count;
        }

        if (getElement("#navFavoriteCount")) {
            getElement("#navFavoriteCount").textContent = count;
        }

        // Message when there are no favorites
        const emptyMessage = `
            <div class="empty-state">
                You have no saved rooms yet.
                <a href="Room.html">Explore our rooms</a>.
            </div>
        `;

        // Display all favorite rooms
        if (favoritesList) {

            if (count > 0) {
                favoritesList.innerHTML = favorites.map(function (roomId) {
                    return createRoomCard(roomId, false);
                }).join("");
            } else {
                favoritesList.innerHTML = emptyMessage;
            }
        }

        // Display only the first two favorites in Overview
        if (overviewList) {

            if (count > 0) {
                overviewList.innerHTML = favorites.slice(0, 2).map(function (roomId) {
                    return createRoomCard(roomId, true);
                }).join("");
            } else {
                overviewList.innerHTML = emptyMessage;
            }
        }

        // Update favorite buttons on room detail pages
        getAllElements(".favorite-btn[data-room-id]").forEach(function (button) {

            const roomId = button.dataset.roomId.toLowerCase();
            const isSaved = favorites.includes(roomId);

            if (isSaved) {
                button.textContent = "♥ Saved to favorites";
            } else {
                button.textContent = "♡ Save to favorites";
            }

            button.setAttribute("aria-pressed", isSaved);
        });
    }
        // 11. Create a booking card
    function createBookingCard(booking) {

        const room = ROOMS[booking.room];

        if (!room) {
            return "";
        }

        const status = getBookingStatus(booking);

        // Calculate total price
        let total = 0;

        if (booking.totalPence != null) {
            total = Number(booking.totalPence) / 100;
        } else {
            total = Number(booking.total || 0);
        }

        const reference = booking.ref || booking.id || "";
        const guests = booking.adults || booking.guests || 1;

        // Booking action buttons
        let actionButtons = "";

        if (status === "upcoming") {
            actionButtons += `
                <button type="button"
                    class="small-btn primary"
                    data-action="cancel-booking"
                    data-ref="${safeText(reference)}">
                    Cancel reservation
                </button>
            `;
        }

        if (status === "previous") {
            actionButtons += `
                <a class="small-btn primary" href="${room.page}">
                    Book again
                </a>
            `;
        }

        actionButtons += `
            <button type="button"
                class="small-btn danger"
                data-action="delete-booking"
                data-ref="${safeText(reference)}">
                Delete record
            </button>
        `;

        let statusName = status;

        if (status === "previous") {
            statusName = "Previous stay";
        }

        return `
            <article class="booking-item">

                <img class="booking-image"
                    src="${room.image}"
                    alt="${safeText(room.name)}">

                <div class="booking-info">

                    <span class="booking-status ${status}">
                        ${statusName}
                    </span>

                    <h3>${safeText(room.name)}</h3>

                    <p>
                        <strong>Reference:</strong>
                        ${safeText(reference || "—")}
                    </p>

                    <p>
                        <i class="fa-regular fa-calendar"></i>
                        ${formatDates(booking.checkIn, booking.checkOut)}
                    </p>

                    <p>
                        <i class="fa-regular fa-user"></i>
                        ${Number(guests)} guest(s) ·
                        <strong>${formatMoney(total)}</strong>
                    </p>

                    <div class="booking-actions">
                        ${actionButtons}
                    </div>

                </div>

            </article>
        `;
    }

    // 12. Display bookings
    function renderBookings() {

        // Read the latest bookings
        bookings = readList(STORAGE.bookings);

        // Create three groups
        const groups = {
            upcoming: [],
            previous: [],
            cancelled: []
        };

        // Put every booking in its correct group
        bookings.forEach(function (booking) {

            const status = getBookingStatus(booking);

            groups[status].push(booking);
        });

        // Sort bookings by date
        groups.upcoming.sort(function (a, b) {
            return String(a.checkIn).localeCompare(String(b.checkIn));
        });

        groups.previous.sort(function (a, b) {
            return String(b.checkOut).localeCompare(String(a.checkOut));
        });

        groups.cancelled.sort(function (a, b) {
            return String(b.checkIn).localeCompare(String(a.checkIn));
        });

        // Update dashboard numbers
        if (getElement("#totalBookings")) {
            getElement("#totalBookings").textContent = bookings.length;
        }

        if (getElement("#upcomingCount")) {
            getElement("#upcomingCount").textContent = groups.upcoming.length;
        }

        if (getElement("#navBookingCount")) {
            getElement("#navBookingCount").textContent = bookings.length;
        }

        if (getElement("#filterUpcoming")) {
            getElement("#filterUpcoming").textContent = groups.upcoming.length;
        }

        if (getElement("#filterPrevious")) {
            getElement("#filterPrevious").textContent = groups.previous.length;
        }

        if (getElement("#filterCancelled")) {
            getElement("#filterCancelled").textContent = groups.cancelled.length;
        }

        // Show the next upcoming booking in Overview
        const overview = getElement("#overviewUpcoming");

        if (overview) {

            if (groups.upcoming.length > 0) {

                overview.innerHTML = createBookingCard(groups.upcoming[0]);

            } else {

                overview.innerHTML = `
                    <div class="empty-state booking-empty-state">

                        <i class="fa-regular fa-calendar-xmark"></i>

                        <h3>No Upcoming Reservations</h3>

                        <p>
                            You don't have any upcoming reservations yet.
                            Explore our rooms and plan your next stay with us.
                        </p>

                        <a href="Room.html" class="empty-state-btn">
                            Explore Rooms
                        </a>

                    </div>
                `;
            }
        }

        // Display the selected booking filter
        const results = getElement("#bookingResults");
        const selectedBookings = groups[activeBookingFilter];

        if (results) {

            if (selectedBookings.length > 0) {

                results.innerHTML = selectedBookings.map(function (booking) {
                    return createBookingCard(booking);
                }).join("");

            } else {

                const messages = {
                    upcoming: "You don't have any upcoming reservations yet.",
                    previous: "You haven't completed a stay with us yet.",
                    cancelled: "You don't have any cancelled reservations."
                };

                results.innerHTML = `
                    <div class="empty-state booking-empty-state">

                        <h3>No ${activeBookingFilter} bookings</h3>

                        <p>${messages[activeBookingFilter]}</p>

                        <a href="Room.html" class="empty-state-btn">
                            Explore Rooms
                        </a>

                    </div>
                `;
            }
        }

        // Highlight the selected filter button
        getAllElements(".filter-btn").forEach(function (button) {

            button.classList.remove("active");

            if (button.dataset.bookingFilter === activeBookingFilter) {
                button.classList.add("active");
            }
        });
    }

    // 13. Display user information
    function renderUser() {

        user = readUser();

        const name = user.name || "";
        const email = user.email || "";

        if (getElement("#welcomeName")) {
            getElement("#welcomeName").textContent =
                name ? name.split(" ")[0] : "Guest";
        }

        if (getElement("#sidebarName")) {
            getElement("#sidebarName").textContent = name || "Royal Guest";
        }

        if (getElement("#sidebarEmail")) {
            getElement("#sidebarEmail").textContent = email || "Add your email";
        }

        if (getElement("#profileName")) {
            getElement("#profileName").value = name;
        }

        if (getElement("#profileEmail")) {
            getElement("#profileEmail").value = email;
        }

        // Display saved profile photo
        const savedPhoto = localStorage.getItem(STORAGE.photo);

        if (savedPhoto && getElement("#profileImage")) {
            getElement("#profileImage").src = savedPhoto;
        }
    }

    // 14. Save profile information
    function initProfileForm() {

        const profileForm = getElement("#profileForm");

        if (profileForm) {

            profileForm.addEventListener("submit", function (event) {

                event.preventDefault();

                const newUser = {
                    name: getElement("#profileName").value.trim(),
                    email: getElement("#profileEmail").value.trim()
                };

                if (!newUser.name || !newUser.email) {
                    return;
                }

                if (saveData(STORAGE.user, newUser)) {

                    user = newUser;

                    if (getElement("#profileMessage")) {
                        getElement("#profileMessage").textContent =
                            "Your profile details have been saved.";
                    }

                    renderUser();
                }
            });
        }

        // Upload profile photo
        const photoInput = getElement("#uploadPhoto");

        if (photoInput) {

            photoInput.addEventListener("change", function (event) {

                const file = event.target.files[0];

                if (!file) {
                    return;
                }

                if (!file.type.startsWith("image/")) {
                    alert("Please choose an image file.");
                    return;
                }

                const reader = new FileReader();

                reader.onload = function () {

                    try {

                        localStorage.setItem(STORAGE.photo, reader.result);

                        if (getElement("#profileImage")) {
                            getElement("#profileImage").src = reader.result;
                        }

                    } catch (error) {
                        alert("This image is too large. Please choose a smaller image.");
                    }
                };

                reader.readAsDataURL(file);
            });
        }
    }

    // 15. Display saved support requests
    
function renderSupportRequests() {

    const container = getElement("#supportRequests");

    if (!container) return;

    const requests = readList(STORAGE.support);

    if (requests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                You have no support requests yet.
            </div>
        `;
        return;
    }

    container.innerHTML = requests.map(function(request) {

        return `
            <article class="support-request-item">

                <h4>${safeText(request.type)}</h4>

                <p>${safeText(request.message)}</p>

                <p><strong>Name:</strong> ${safeText(request.name)}</p>

                <p><strong>Email:</strong> ${safeText(request.email)}</p>

                <p><strong>Status:</strong> ${safeText(request.status)}</p>

                <small>${safeText(request.date)}</small>

                <div class="support-actions">

                    <button type="button"
                        class="resolve-support-btn"
                        data-id="${request.id}"
                        ${request.status === "Resolved" ? "disabled" : ""}>
                        ${request.status === "Resolved" ? "Resolved" : "Mark as Resolved"}
                    </button>

                    <button type="button"
                        class="delete-support-btn"
                        data-id="${request.id}">
                        Delete
                    </button>

                </div>

            </article>
        `;

    }).join("");


    // Display all requests
    container.innerHTML = "";

    requests.forEach(function(request) {

        container.innerHTML += `
            <article class="support-request-item">

                <h4>${safeText(request.type)}</h4>

                <p>${safeText(request.message)}</p>

                <p>
                    <strong>Name:</strong> ${safeText(request.name)}
                </p>

                <p>
                    <strong>Email:</strong> ${safeText(request.email)}
                </p>

                <p>
                    <strong>Status:</strong> ${safeText(request.status)}
                </p>

                <small>${safeText(request.date)}</small>

            </article>
        `;

    });
}
    // 16. Submit Help & Support questions
    function initSupportForm() {

        const supportForm = getElement("#supportForm");

        if (!supportForm) {
            return;
        }

        supportForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const topic = getElement("#supportTopic").value;
            const question = getElement("#supportQuestion").value.trim();

            if (!topic || !question) {
                return;
            }

            const requests = readList(STORAGE.support);

            requests.push({
                topic: topic,
                question: question,
                date: new Date().toLocaleString()
            });

            if (saveData(STORAGE.support, requests)) {

                supportForm.reset();

                if (getElement("#supportMessage")) {
                    getElement("#supportMessage").textContent =
                        "Your question has been saved.";
                }

                renderSupportRequests();
            }
        });

        renderSupportRequests();
    }
        // 17. Dashboard navigation
    function initDashboardNavigation() {

        document.addEventListener("click", function (event) {

            // Click anywhere inside a navigation button
            const navButton = event.target.closest(
                ".dashboard-nav-link[data-page]"
            );

            if (navButton) {
                showPage(navButton.dataset.page);
                return;
            }

            // View all bookings / View favorites buttons
            const goButton = event.target.closest("[data-go]");

            if (goButton) {
                showPage(goButton.dataset.go);
                return;
            }

            // Booking filter buttons
            const filterButton = event.target.closest(".filter-btn");

            if (filterButton) {
                activeBookingFilter = filterButton.dataset.bookingFilter;
                renderBookings();
            }
        });
    }

    // 18. Handle all dashboard actions
    function initActions() {

        document.addEventListener("click", function (event) {

            // Add or remove a favorite
            const favoriteButton = event.target.closest(
                ".favorite-btn[data-room-id]"
            );

            if (favoriteButton) {

                const roomId = favoriteButton.dataset.roomId.toLowerCase();

                if (!ROOMS[roomId]) {
                    return;
                }

                if (favorites.includes(roomId)) {

                    favorites = favorites.filter(function (id) {
                        return id !== roomId;
                    });

                } else {

                    favorites.push(roomId);
                }

                saveFavorites();
                renderFavorites();

                return;
            }

            // Remove a favorite from the dashboard
            const removeFavorite = event.target.closest(
                '[data-action="remove-favorite"]'
            );

            if (removeFavorite) {

                const roomId = removeFavorite.dataset.roomId;

                favorites = favorites.filter(function (id) {
                    return id !== roomId;
                });

                saveFavorites();
                renderFavorites();

                return;
            }

            // Cancel a booking
            const cancelButton = event.target.closest(
                '[data-action="cancel-booking"]'
            );

            if (cancelButton) {

                const reference = cancelButton.dataset.ref;

                const answer = confirm(
                    "Are you sure you want to cancel this reservation?"
                );

                if (!answer) {
                    return;
                }

                bookings = readList(STORAGE.bookings);

                const booking = bookings.find(function (item) {
                    return String(item.ref || item.id || "") === reference;
                });

                if (booking) {

                    booking.cancelled = true;

                    saveBookings();
                    renderBookings();
                }

                return;
            }

            // Delete a booking
            const deleteButton = event.target.closest(
                '[data-action="delete-booking"]'
            );

            if (deleteButton) {

                const reference = deleteButton.dataset.ref;

                const answer = confirm(
                    "Delete this booking record from this browser?"
                );

                if (!answer) {
                    return;
                }

                bookings = readList(STORAGE.bookings);

                bookings = bookings.filter(function (item) {
                    return String(item.ref || item.id || "") !== reference;
                });

                saveBookings();
                renderBookings();

                return;
            }

            // Delete account
            const deleteAccountButton = event.target.closest(
                '[data-action="delete-account"]'
            );

            if (deleteAccountButton) {

                const answer = confirm(
                    "Delete your bookings, favorites, profile, photo and support requests?"
                );

                if (!answer) {
                    return;
                }

                // Delete all Royal Hotel saved data
                Object.values(STORAGE).forEach(function (key) {
                    localStorage.removeItem(key);
                });

                window.location.href = "login.html";
            }
        });
    }

    // 19. Update dashboard when LocalStorage changes in another tab
    function initStorageSync() {

        window.addEventListener("storage", function (event) {

            if (!event.key || Object.values(STORAGE).includes(event.key)) {

                bookings = readList(STORAGE.bookings);
                favorites = readList(STORAGE.favorites);
                user = readUser();

                renderBookings();
                renderFavorites();
                renderUser();
                renderSupportRequests();
            }
        });
    }

    // 20. Start the dashboard
    function startDashboard() {

        initDashboardNavigation();

        initActions();

        initProfileForm();

        initSupportForm();

        initStorageSync();

        renderBookings();

        renderFavorites();

        renderUser();
    }

    // Wait until the HTML is ready
    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", startDashboard);

    } else {

        startDashboard();
    }

    // Functions available in the browser console
    window.RoyalHotelDashboard = {

        getBookings: function () {
            return readList(STORAGE.bookings);
        },

        getFavorites: function () {
            return readList(STORAGE.favorites);
        },

        getUser: function () {
            return readUser();
        }
    };

})();