
// Get Elements
let helpButton = document.getElementById("helpButton");
let helpPanel = document.getElementById("helpPanel");
let closeHelp = document.getElementById("closeHelp");
let helpForm = document.getElementById("helpForm");
// Success Modal
function showSuccessModal(message, title = "Done!") {

    const modal = document.getElementById("successModal");

    if (!modal) return;

    document.getElementById("successTitle").textContent = title;
    document.getElementById("successMessage").textContent = message;

    modal.classList.add("show");
    console.log("Success Modal Opened");
}

// Close Success Modal
document.addEventListener("click", function(event) {

    if (
        event.target.id === "successClose" ||
        event.target.id === "successModal"
    ) {
        document.getElementById("successModal").classList.remove("show");
    }

});



// Check Help Elements
if (helpButton && helpPanel) {

    // Show Help Button After Scrolling
    window.addEventListener("scroll", function () {

        if (window.scrollY > 250) {
            helpButton.style.display = "flex";
        } else {
            helpButton.style.display = "none";
        }

    });

    // Open Help Form
    helpButton.onclick = function () {
        helpPanel.style.display = "block";
    };

}

// Close Help Form
if (closeHelp && helpPanel) {

    closeHelp.onclick = function () {
        helpPanel.style.display = "none";
    };

}

// Submit Help Form
if (helpForm && helpPanel) {

    helpForm.onsubmit = function (e) {

        e.preventDefault();

        let name = document.getElementById("helpName").value;
        let email = document.getElementById("helpEmail").value;
        let type = document.getElementById("helpType").value;
        let message = document.getElementById("helpMessage").value;

        let newRequest = {
            id: Date.now(),
            name: name,
            email: email,
            type: type,
            message: message,
            status: "Pending",
            date: new Date().toLocaleDateString()
        };

    
        let requests = JSON.parse(localStorage.getItem("helpRequests")) || [];
        // Show Success Modal
if (type === "Complaint") {
    showSuccessModal(
        "Your complaint has been sent successfully!",
        "Complaint Confirmed!"
    );
} else {
    showSuccessModal(
        "Your request has been sent successfully!",
        "Request Sent!"
    );
}

        requests.push(newRequest);

        localStorage.setItem("helpRequests", JSON.stringify(requests));

        helpForm.reset();

        helpPanel.style.display = "none";

    };

}


// Get All Booking Cards
let bookingCards = document.querySelectorAll(".room-booking-card");

bookingCards.forEach(function (card) {

    // Get Elements
    let price = card.querySelector(".room-price");
    let nightsInput = card.querySelector('input[name="nights"]');

    let nightsText = card.querySelector(".nights-details");
    let subtotalText = card.querySelector(".subtotal");
    let taxText = card.querySelector(".taxes");
    let totalText = card.querySelector(".total");

    // Check Elements
    if (price && nightsInput && nightsText && subtotalText && taxText && totalText) {

        let roomPrice = parseFloat(price.textContent.replace(/[^0-9.]/g, ""));

        // Calculate Price
        function calculatePrice() {

            let nights = Number(nightsInput.value);

            if (nights < 1 || nightsInput.value === "") {
                nights = 1;
                nightsInput.value = 1;
            }

            let subtotal = roomPrice * nights;
            let tax = subtotal * 0.10;
            let total = subtotal + tax;

            nightsText.textContent = `${nights} nights × £${roomPrice}`;
            subtotalText.textContent = `£${subtotal.toFixed(2)}`;
            taxText.textContent = `£${tax.toFixed(2)}`;
            totalText.textContent = `£${total.toFixed(2)}`;

        }

        // Allow Numbers Only
        nightsInput.addEventListener("input", function () {

            this.value = this.value.replace(/[^0-9]/g, "");

            calculatePrice();

        });

        calculatePrice();

    }

});

// Get Elements
let bookingOverlay = document.getElementById("bookingOverlay");
let closeBooking = document.getElementById("closeBooking");
let bookingForm = document.getElementById("bookingForm");

let bookingRoomName = document.getElementById("bookingRoomName");
let bookingRoomImage = document.getElementById("bookingRoomImage");
let bookingRoomPrice = document.getElementById("bookingRoomPrice");

let checkIn = document.getElementById("checkIn");
let checkOut = document.getElementById("checkOut");
let bookingNights = document.getElementById("bookingNights");

let bookingSubtotal = document.getElementById("bookingSubtotal");
let bookingTaxes = document.getElementById("bookingTaxes");
let bookingTotal = document.getElementById("bookingTotal");

let guestName = document.getElementById("guestName");
let guestEmail = document.getElementById("guestEmail");
let guestPhone = document.getElementById("guestPhone");

let roomPrice = 0;


// Check Booking Elements
if (
    bookingOverlay &&
    closeBooking &&
    bookingForm &&
    bookingRoomName &&
    bookingRoomImage &&
    bookingRoomPrice &&
    checkIn &&
    checkOut &&
    bookingNights &&
    bookingSubtotal &&
    bookingTaxes &&
    bookingTotal &&
    guestName &&
    guestEmail &&
    guestPhone
) {

// Get Today's Date
function getToday() {
    let today = new Date();
    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0");
    let day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
if (checkIn && checkIn.hasAttribute("min")) {
    checkIn.min = getToday();
}

// Get Guest Inputs
let guestName = document.getElementById("guestName");
let guestEmail = document.getElementById("guestEmail");
let guestPhone = document.getElementById("guestPhone");

// Name Validation
if (guestName && guestPhone ) {
guestName.addEventListener("input", function () {
    this.value = this.value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, "");
});

// Phone Validation
guestPhone.addEventListener("input", function () {
    this.value = this.value.replace(/[^0-9]/g, "");
});

}
// Get Room Information From Current Page
function getRoomInformation() {
    let roomName = document.querySelector(".room-heading h1");
    let roomImage = document.querySelector(".main-room-image img");
    let priceElement = document.querySelector(".room-price");
    
    bookingRoomName.textContent = roomName.textContent;
    bookingRoomImage.src = roomImage.src;
    bookingRoomImage.alt = roomName.textContent;

    roomPrice = parseFloat(
        priceElement.textContent.replace(/[^0-9.]/g, "")
    );

    bookingRoomPrice.textContent = `£${roomPrice} / night`;

}


// Open Booking Form
let reserveButtons = document.querySelectorAll(".reserve-btn");

reserveButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        getRoomInformation();

        bookingOverlay.classList.add("active");

        updateBookingPrice();

    });

});
if (bookingOverlay) {

// Close Booking Form
closeBooking.addEventListener("click", function () {

    bookingOverlay.classList.remove("active");

});



// Close When Clicking Outside
bookingOverlay.addEventListener("click", function (e) {

    if (e.target === bookingOverlay) {
        bookingOverlay.classList.remove("active");
    }

});
}

if (checkIn && checkOut && bookingNights) {
// Calculate Check-out Date
function updateCheckOut() {

    if (checkIn.value === "") {
        checkOut.value = "";
        return;
    }

    let dateParts = checkIn.value.split("-");

    let date = new Date(
        Number(dateParts[0]),
        Number(dateParts[1]) - 1,
        Number(dateParts[2])
    );

    date.setDate(date.getDate() + Number(bookingNights.value));

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    checkOut.value = `${year}-${month}-${day}`;

}


// Calculate Booking Price
function updateBookingPrice() {

    let nights = Number(bookingNights.value);

    let subtotal = roomPrice * nights;
    let taxes = subtotal * 0.10;
    let total = subtotal + taxes;

    bookingSubtotal.textContent = `£${subtotal.toFixed(2)}`;
    bookingTaxes.textContent = `£${taxes.toFixed(2)}`;
    bookingTotal.textContent = `£${total.toFixed(2)}`;

    updateCheckOut();

}

}

// Update When Nights Change
bookingNights.addEventListener("input", function () {

    if (this.value < 1 && this.value !== "") {
        this.value = 1;
    }

    updateBookingPrice();

});


// Update When Check-in Date Changes
checkIn.addEventListener("change", function () {

    updateCheckOut();

});


// Save Booking
bookingForm.addEventListener("submit", function (e) {

    e.preventDefault();

    // Check Name
if (!/^[a-zA-Z\u0600-\u06FF\s]{3,}$/.test(guestName.value.trim())) {
    alert("Please enter a valid name using letters only.");
    return;
}

// Check Email
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.value.trim())) {
    alert("Please enter a valid email address.");
    return;
}

// Check Phone
if (!/^[0-9]{10,15}$/.test(guestPhone.value)) {
    alert("Phone number must contain 10 to 15 digits.");
    return;
}

    // Check Date
    if (checkIn.value < getToday()) {

        alert("Please select a valid check-in date.");
        return;

    }

    if (!checkIn.value || Number(bookingNights.value) < 1) {

        alert("Please enter a valid date and number of nights.");
        return;

    }

    // Get Booking Details
    let nights = Number(bookingNights.value);

    let subtotal = roomPrice * nights;
    let taxes = subtotal * 0.10;
    let total = subtotal + taxes;

    // Create Booking Object
    let newBooking = {

        roomName: bookingRoomName.textContent,

        roomImage: bookingRoomImage.src,

        pricePerNight: roomPrice,

name: guestName.value.trim(),
email: guestEmail.value.trim(),
phone: guestPhone.value,


        checkIn: checkIn.value,

        checkOut: checkOut.value,

        nights: nights,

        subtotal: subtotal.toFixed(2),

        taxes: taxes.toFixed(2),

        total: total.toFixed(2),

        status: "Confirmed",

        bookingDate: new Date().toLocaleDateString()

    };


    // Get Old Bookings
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];


    // Add New Booking
    bookings.push(newBooking);


    // Save Bookings
    localStorage.setItem("bookings", JSON.stringify(bookings));


    // Show Success Message
// Show Success Modal
showSuccessModal(
    "Your room has been booked successfully!",
    "Booking Confirmed!"
);


    // Reset Form
    bookingForm.reset();

    checkIn.min = getToday();

    bookingOverlay.classList.remove("active");

});
}