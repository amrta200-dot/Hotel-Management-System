
(function () {
    "use strict";

    // 1. LocalStorage names
    const STORAGE = {
        bookings: "bookings",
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

    // Success Modal
    function showSuccessModal(message, title = "Done!") {
        const modal = getElement("#successModal");

        if (!modal) return;

        getElement("#successTitle").textContent = title;
        getElement("#successMessage").textContent = message;

        modal.classList.add("show");
    }

    // Close Success Modal
    document.addEventListener("click", function (event) {
        if (
            event.target.id === "successClose" ||
            event.target.id === "successModal"
        ) {
            getElement("#successModal").classList.remove("show");
        }
    });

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
        getAllElements(".dashboard-panel").forEach(function (panel) {
            panel.classList.remove("active");

            if (panel.id === "page-" + pageName) {
                panel.classList.add("active");
            }
        });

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
        }        let removeButton = "";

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

        if (getElement("#favoriteCount")) {
            getElement("#favoriteCount").textContent = count;
        }

        if (getElement("#navFavoriteCount")) {
            getElement("#navFavoriteCount").textContent = count;
        }

        const emptyMessage = `
            <div class="empty-state">
                You have no saved rooms yet.
                <a href="Room.html">Explore our rooms</a>.
            </div>
        `;

        if (favoritesList) {
            if (count > 0) {
                favoritesList.innerHTML = favorites.map(function (roomId) {
                    return createRoomCard(roomId, false);
                }).join("");
            } else {
                favoritesList.innerHTML = emptyMessage;
            }
        }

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
        const status = getBookingStatus(booking);
        const total = Number(booking.pricePerNight || 0) *
            Number(booking.nights || 1);

        let actionButtons = "";

        if (status === "upcoming") {
            actionButtons += `
                <button type="button"
                    class="small-btn primary cancel-btn"
                    data-action="cancel-booking"
                    data-ref="${safeText(booking.ref || booking.id || "")}">
                    Cancel reservation
                </button>
            `;
        }

        if (status === "cancelled") {
            actionButtons += `
                <button type="button"
                    class="small-btn primary undo-cancel-btn"
                    data-action="undo-cancel-booking"
                    data-ref="${safeText(booking.ref || booking.id || "")}">
                    Undo Cancellation
                </button>
            `;
        }

        actionButtons += `
            <button type="button"
                class="small-btn danger"
                data-action="delete-booking"
                data-ref="${safeText(booking.ref || booking.id || "")}">
                Delete record
            </button>
        `;

        return `
            <article class="booking-item">
                <img class="booking-image"
                    src="${safeText(booking.roomImage || "")}"
                    alt="${safeText(booking.roomName || "Room")}">

                <div class="booking-info">
                    <span class="booking-status ${status}">
                        ${safeText(booking.status || status)}
                    </span>

                    <h3>${safeText(booking.roomName || "Room")}</h3>

                    <p><strong>Guest:</strong> ${safeText(booking.name || "")}</p>
                    <p><strong>Email:</strong> ${safeText(booking.email || "")}</p>
                    <p><strong>Phone:</strong> ${safeText(booking.phone || "")}</p>
                    <p><strong>Check-in:</strong> ${safeText(booking.checkIn || "")}</p>
                    <p><strong>Check-out:</strong> ${safeText(booking.checkOut || "")}</p>
                    <p><strong>Nights:</strong> ${Number(booking.nights || 1)}</p>
                    <p><strong>Price per night:</strong> ${formatMoney(booking.pricePerNight)}</p>
                    <p><strong>Total:</strong> ${formatMoney(total)}</p>

                    <div class="booking-actions">
                        ${actionButtons}
                    </div>
                </div>
            </article>
        `;
    }

    // 12. Display bookings
    function renderBookings() {
        bookings = readList(STORAGE.bookings);

        // Give old bookings a stable ID if they do not already have one.
        let bookingsUpdated = false;

        bookings.forEach(function (booking, index) {
            if (!booking.id && !booking.ref) {
                booking.id = "booking-" + Date.now() + "-" + index;
                bookingsUpdated = true;
            }
        });

        if (bookingsUpdated) {
            saveBookings();
        }

        // Create three groups
        const groups = {
            upcoming: [],
            previous: [],
            cancelled: []
        };

        bookings.forEach(function (booking) {
            const status = getBookingStatus(booking);
            groups[status].push(booking);
        });

        // Sort bookings by date
        groups.upcoming.sort(function (a, b) {
            return String(a.checkIn || "").localeCompare(String(b.checkIn || ""));
        });

        groups.previous.sort(function (a, b) {
            return String(b.checkOut || "").localeCompare(String(a.checkOut || ""));
        });

        groups.cancelled.sort(function (a, b) {
            return String(b.checkIn || "").localeCompare(String(a.checkIn || ""));
        });        // Update dashboard numbers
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

        // Support both IDs used in the supplied versions
        const results = getElement("#bookingsResults") ||
            getElement("#bookingResults");
        const selectedBookings = groups[activeBookingFilter] || [];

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
                        <p>${messages[activeBookingFilter] || "No bookings found."}</p>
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

    // 13. Render user information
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

        // Support both input fields and text display elements
        const profileName = getElement("#profileName");
        const profileEmail = getElement("#profileEmail");

        if (profileName) {
            if ("value" in profileName) profileName.value = name;
            else profileName.textContent = name;
        }

        if (profileEmail) {
            if ("value" in profileEmail) profileEmail.value = email;
            else profileEmail.textContent = email;
        }

        if (getElement("#profilePhone")) {
            const phoneElement = getElement("#profilePhone");
            if ("value" in phoneElement) phoneElement.value = user.phone || "";
            else phoneElement.textContent = user.phone || "";
        }

        // Display saved profile photo
        const savedPhoto = localStorage.getItem(STORAGE.photo);

        if (savedPhoto && getElement("#profileImage")) {
            getElement("#profileImage").src = savedPhoto;
        }
    }

    // 14. Profile form
    function initProfileForm() {
        const profileForm = getElement("#profileForm");

        if (profileForm) {
            profileForm.addEventListener("submit", function (event) {
                event.preventDefault();

                const nameElement = getElement("#profileName");
                const emailElement = getElement("#profileEmail");
                const phoneElement = getElement("#profilePhone");

                const newUser = {
                    name: nameElement && "value" in nameElement
                        ? nameElement.value.trim()
                        : (user.name || ""),
                    email: emailElement && "value" in emailElement
                        ? emailElement.value.trim()
                        : (user.email || ""),
                    phone: phoneElement && "value" in phoneElement
                        ? phoneElement.value.trim()
                        : (user.phone || "")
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
                    showSuccessModal("Your profile details have been saved.");
                }
            });
        }

        // Upload profile photo
        const photoInput = getElement("#uploadPhoto");

        if (photoInput) {
            photoInput.addEventListener("change", function (event) {
                const file = event.target.files[0];

                if (!file) return;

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
    // Display support requests
// Display support requests
function renderSupportRequests() {

    const container = getElement("#supportRequests");

    if (!container) return;

    const requests = readList(STORAGE.support);

    if (requests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No Support Requests</h3>
                <p>You haven't submitted any questions yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = requests.map(function (request) {
        return `
            <div class="support-request-item">

                <h4>${safeText(request.type || request.topic || "Inquiry")}</h4>

                <p>${safeText(request.message || request.question || "")}</p>

                <p>
                    <strong>Name:</strong>
                    ${safeText(request.name || "")}
                </p>

                <p>
                    <strong>Email:</strong>
                    ${safeText(request.email || "")}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${safeText(request.status || "Pending")}
                </p>

                <p>${safeText(request.date || "")}</p>

                <button
                    type="button"
                    class="resolve-support-btn"
                    data-id="${safeText(request.id)}"
                    ${request.status === "Resolved" ? "disabled" : ""}>
                    ${request.status === "Resolved" ? "Resolved" : "Mark as Resolved"}
                </button>

                <button
                    type="button"
                    class="delete-support-btn"
                    data-id="${safeText(request.id)}">
                    Delete
                </button>

            </div>
        `;
    }).join("");
}


// Submit support request
function initSupportForm() {
    const supportForm = getElement("#supportForm");

    if (!supportForm) return;

    supportForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const topicElement = getElement("#supportTopic");
        const questionElement = getElement("#supportQuestion");

        if (!topicElement || !questionElement) return;

        const topic = topicElement.value;
        const question = questionElement.value.trim();

        if (!topic || !question) return;

        const requests = readList(STORAGE.support);

        requests.push({
            id: "support-" + Date.now(),
            topic: topic,
            question: question,
            name: user.name || "Guest",
            email: user.email || "",
            status: "Pending",
            date: new Date().toLocaleString()
        });

        if (saveData(STORAGE.support, requests)) {
            supportForm.reset();

            renderSupportRequests();

            if (getElement("#supportMessage")) {
                getElement("#supportMessage").textContent =
                    "Your request has been submitted successfully.";
            }

            showSuccessModal("Your support request has been submitted.");
        }
    });
}
    // 17. Dashboard navigation
    function initDashboardNavigation() {
        document.addEventListener("click", function (event) {
            const navButton = event.target.closest(
                ".dashboard-nav-link[data-page]"
            );

            if (navButton) {
                showPage(navButton.dataset.page);
                return;
            }

            const goButton = event.target.closest("[data-go]");

            if (goButton) {
                showPage(goButton.dataset.go);
                return;
            }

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

                if (!ROOMS[roomId]) return;

                let message = "";

                if (favorites.includes(roomId)) {
                    favorites = favorites.filter(function (id) {
                        return id !== roomId;
                    });

                    message = "Room removed from favorites successfully.";
                } else {
                    favorites.push(roomId);

                    message = "Room added to favorites successfully.";
                }

                saveFavorites();
                renderFavorites();
                showSuccessModal(message);

                return;
                
            }

            // Remove a favorite from the dashboard
            const removeFavorite = event.target.closest(
                '[data-action="remove-favorite"]'
            );

            if (removeFavorite) {
                const roomId = removeFavorite.dataset.roomId.toLowerCase();

                favorites = favorites.filter(function (id) {
                    return id !== roomId;
                });

                saveFavorites();
                renderFavorites();
                showSuccessModal("Room removed from favorites successfully.");

                return;
            }

            // Cancel a booking
            const cancelButton = event.target.closest(
                '[data-action="cancel-booking"]'
            );

            if (cancelButton) {
                const reference = cancelButton.dataset.ref;

                bookings = readList(STORAGE.bookings);

                const booking = bookings.find(function (item) {
                    return String(item.ref || item.id || "") === reference;
                });

                if (booking) {
                    booking.cancelled = true;

                    if (saveData(STORAGE.bookings, bookings)) {
                        renderBookings();
                        showSuccessModal(
                            "Your booking has been cancelled successfully."
                        );
                    }
                }

                return;
            }


            // Delete a booking
            const deleteButton = event.target.closest(
                '[data-action="delete-booking"]'
            );

            if (deleteButton) {
                const reference = deleteButton.dataset.ref;

                bookings = readList(STORAGE.bookings);

                bookings = bookings.filter(function (item) {
                    return String(item.ref || item.id || "") !== reference;
                });

                if (saveData(STORAGE.bookings, bookings)) {
                    renderBookings();
                    showSuccessModal(
                        "Your booking has been deleted successfully."
                    );
                }

                return;
            }

            // Undo booking cancellation
            const undoCancelButton = event.target.closest(
                '[data-action="undo-cancel-booking"]'
            );

            if (undoCancelButton) {
                const reference = undoCancelButton.dataset.ref;
                bookings = readList(STORAGE.bookings);

                const booking = bookings.find(function (item) {
                    return String(item.ref || item.id || "") === reference;
                });

                if (booking) {
                    booking.cancelled = false;

                    if (saveData(STORAGE.bookings, bookings)) {
                        renderBookings();
                        showSuccessModal(
                            "Your booking cancellation has been undone."
                        );
                    }
                }

                return;
            }

            // Mark a support request as resolved
            const resolveSupportButton = event.target.closest(
                ".resolve-support-btn[data-id]"
            );

            if (resolveSupportButton) {
                const requestId = resolveSupportButton.dataset.id;

                // if (!confirm("Mark this support request as resolved?")) return;

                const requests = readList(STORAGE.support);

                const request = requests.find(function (item) {
                    return String(item.id || "") === requestId;
                });

                if (request) {
                    request.status = "Resolved";

                    if (saveData(STORAGE.support, requests)) {
                        renderSupportRequests();
                        showSuccessModal("Support request marked as resolved.");
                    }
                }

                return;
            }

            // Delete a support request
            const deleteSupportButton = event.target.closest(
                ".delete-support-btn[data-id]"
            );

            if (deleteSupportButton) {
                const requestId = deleteSupportButton.dataset.id;

                // if (!confirm("Are you sure you want to delete this support request?")) return;

                const requests = readList(STORAGE.support);

                const updatedRequests = requests.filter(function (item) {
                    return String(item.id || "") !== requestId;
                });

                if (
                    updatedRequests.length !== requests.length &&
                    saveData(STORAGE.support, updatedRequests)
                ) {
                    renderSupportRequests();
                    showSuccessModal("Support request deleted successfully.");
                }

                return;
            }

// Delete account
// Delete account
const deleteAccountButton = event.target.closest(
    '[data-action="delete-account"]'
);

if (deleteAccountButton) {
    const modal = getElement("#deleteAccountModal");

    modal.classList.add("show");

    return;
}

        });
    }  
    // Delete Account Modal Actions
const deleteModal = getElement("#deleteAccountModal");

const cancelDelete = getElement("#cancelDelete");
const confirmDelete = getElement("#confirmDelete");

cancelDelete.addEventListener("click", function () {
    deleteModal.classList.remove("show");
});

confirmDelete.addEventListener("click", function () {
    Object.values(STORAGE).forEach(function (key) {
        localStorage.removeItem(key);
    });

    window.location.href = "index.html";
});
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
        renderSupportRequests();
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