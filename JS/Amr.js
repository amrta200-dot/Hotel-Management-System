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
    let requests = JSON.parse(localStorage.getItem(STORAGE_KEYS.helpRequests)) || [];

    // Add New Request
    requests.push(newRequest);

    // Save Requests
    localStorage.setItem(STORAGE_KEYS.helpRequests, JSON.stringify(requests));

    // Show Success Message
    alert("Your message has been sent successfully!");

    // Clear Form
    helpForm.reset();

    // Close Form
    helpPanel.style.display = "none";
};