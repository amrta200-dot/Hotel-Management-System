
// let form = document.getElementById("contact-form")

// if (form) {
    
//     let done = document.createElement("p")
//     form.addEventListener("submit",(e)=>{
//     e.preventDefault()
//     let isValid = true

//     let inputs = form.querySelectorAll("input")
//     let requestType = document.getElementById("request-type")
//     let message = document.getElementById("message")
//     let consent = document.getElementById("consent");




//     inputs.forEach((input)=>{
//         if (input.value.trim() === "" ) {
//             isValid = false
//             input.style.border = "1px solid red";
//         }else{      
//             input.style.border = "";
//         }
//     })


//     if (requestType.value === "") {
//         isValid = false;
//         requestType.style.border = "1px solid red";
//     } else {
//         requestType.style.border = "";
//     }

//     if (message.value.trim() === "") {
//         isValid = false;
//         message.style.border = "1px solid red";
//     } else {
//         message.style.border = "";
//     }
//     if (!consent.checked) {
//         isValid = false;
//         consent.style.outline = "1px solid red";
//     } else {
//         consent.style.outline = "";
//     }

//     if (isValid) {

        
        
//         let userData = {
//             fullName: document.getElementById("full-name").value,
//             email: document.getElementById("email").value,
//             requestType: requestType.value,
//             message: message.value,
//             consent: consent.checked
//         };
//         let oldData = JSON.parse(localStorage.getItem("contactMessages")) || [];

//         oldData.push(userData);
        
//         localStorage.setItem("contactMessages", JSON.stringify(oldData));

//         form.reset();
//         done.textContent ="Your Message Sent"
//         done.style.color = "green"
//         form.appendChild(done)
//     }else{
//         done.textContent ="Please fill in all required fields!"
//         done.style.color = "red"
//         form.appendChild(done)
//     }
//     })
  
// }



// function renderSupportRequests() {

//     let supportRequests = document.getElementById("supportRequests");

//     if (!supportRequests) return;

//     let messages = JSON.parse(localStorage.getItem("contactMessages")) || [];

//     supportRequests.innerHTML = "";

//     messages.forEach((message) => {
//         let div = document.createElement("div");
//         div.className = "support-request-card";

//         div.innerHTML = `
//             <div class="request-header">
//                 <h4>${message.requestType}</h4>
//                 <span class="request-status">${message.status || "Pending"}</span>
//             </div>

//             <div class="request-info">
//                 <p><strong>Name:</strong> ${message.fullName}</p>
//                 <p><strong>Email:</strong> ${message.email}</p>
//             </div>

//             <div class="request-message">
//                 <h5>Message</h5>
//                 <p>${message.message}</p>
//             </div>
//         `;

//         supportRequests.appendChild(div);
//     });
// }

// window.renderSupportRequests = renderSupportRequests;





(function () {

    let form = document.getElementById("contact-form");

    if (form) {

        let done = document.createElement("p");

        form.addEventListener("submit", (e) => {
            e.preventDefault();

            let isValid = true;

            let inputs = form.querySelectorAll("input");
            let requestType = document.getElementById("request-type");
            let message = document.getElementById("message");
            let consent = document.getElementById("consent");

            inputs.forEach((input) => {
                if (input.type === "checkbox") return;

                if (input.value.trim() === "") {
                    isValid = false;
                    input.style.border = "1px solid red";
                } else {
                    input.style.border = "";
                }
            });

            if (requestType.value === "") {
                isValid = false;
                requestType.style.border = "1px solid red";
            } else {
                requestType.style.border = "";
            }

            if (message.value.trim() === "") {
                isValid = false;
                message.style.border = "1px solid red";
            } else {
                message.style.border = "";
            }

            if (!consent.checked) {
                isValid = false;
                consent.style.outline = "1px solid red";
            } else {
                consent.style.outline = "";
            }

            if (isValid) {

                let userData = {
                    fullName: document.getElementById("full-name").value,
                    email: document.getElementById("email").value,
                    requestType: requestType.value,
                    message: message.value,
                    consent: consent.checked
                };

                let oldData = JSON.parse(localStorage.getItem("contactMessages")) || [];

                oldData.push(userData);

                localStorage.setItem("contactMessages", JSON.stringify(oldData));

                form.reset();

                done.textContent = "Your Message Sent";
                done.style.color = "green";
                form.appendChild(done);

            } else {
                done.textContent = "Please fill in all required fields!";
                done.style.color = "red";
                form.appendChild(done);
            }
        });
    }


    function renderSupportRequests() {

        let supportRequests = document.getElementById("supportRequests");

        if (!supportRequests) return;

        let messages = JSON.parse(localStorage.getItem("contactMessages")) || [];

        supportRequests.innerHTML = "";

        messages.forEach((message) => {

            let div = document.createElement("div");
            div.className = "support-request-card";

            div.innerHTML = `
                <div class="request-header">
                    <h4>${message.requestType}</h4>
                    <span class="request-status">${message.status || "Pending"}</span>
                </div>

                <div class="request-info">
                    <p><strong>Name:</strong> ${message.fullName}</p>
                    <p><strong>Email:</strong> ${message.email}</p>
                </div>

                <div class="request-message">
                    <h5>Message</h5>
                    <p>${message.message}</p>
                </div>
            `;

            supportRequests.appendChild(div);
        });
    }

    window.renderSupportRequests = renderSupportRequests;

})();