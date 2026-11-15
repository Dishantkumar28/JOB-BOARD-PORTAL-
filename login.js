
document.getElementById("signupForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let phone = document.getElementById("phone").value.trim();

    if (name === "" || email === "" || phone === "") {
        alert("Please fill all fields!");
        return;
    }

    if (!/^\d{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit phone number!");
        return;
    }

    let student = {
        name: name,
        email: email,
        phone: phone
    };

    localStorage.setItem("studentData", JSON.stringify(student));

    alert("Sign Up Successful!");

    // Open existing homepage
    window.location.href = "index.html";

});
