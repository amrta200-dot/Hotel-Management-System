
// Get Elements
let helpButton = document.getElementById("helpButton");
let helpPanel = document.getElementById("helpPanel");
let closeHelp = document.getElementById("closeHelp");
let helpForm = document.getElementById("helpForm");

// Show Help Button After Scrolling
window.onscroll = function () {
    if (window.scrollY > 250) {
        helpButton.style.display = "flex";
    } else {
        helpButton.style.display = "none";
    }
};

// Open Help Form
helpButton.onclick = function () {
    helpPanel.style.display = "block";
};

// Close Help Form
closeHelp.onclick = function () {
    helpPanel.style.display = "none";
};

// Submit Help Form
helpForm.onsubmit = function (e) {
    e.preventDefault();

    // Get User Data
    let name = document.getElementById("helpName").value;
    let email = document.getElementById("helpEmail").value;
    let type = document.getElementById("helpType").value;
    let message = document.getElementById("helpMessage").value;

    // Create New Request
    let newRequest = {
        id: Date.now(),
        name: name,
        email: email,
        type: type,
        message: message,
        status: "Pending",
        date: new Date().toLocaleDateString()
    };

    // Get Old Requests
    let requests = JSON.parse(localStorage.getItem("helpRequests")) || [];

    // Add New Request
    requests.push(newRequest);

    // Save Requests
    localStorage.setItem("helpRequests", JSON.stringify(requests));

    // Show Success Message
    alert("Your message has been sent successfully!");

    // Clear Form
    helpForm.reset();

    // Close Form
    helpPanel.style.display = "none";
};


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

    // Get Room Price
    let roomPrice = parseFloat(price.textContent.replace("£", ""));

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

        // Update Price Summary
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

    // Run Calculation
    calculatePrice();

});


