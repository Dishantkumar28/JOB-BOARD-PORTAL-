const applicationsList = document.getElementById("applicationsList");
const emptyMessage = document.getElementById("emptyMessage");
const errorMessage = document.getElementById("errorMessage");

function displayApplications() {
    applicationsList.replaceChildren();

    emptyMessage.hidden = true;
    errorMessage.hidden = true;

    let applications = [];

    try {
        applications = JSON.parse(
            localStorage.getItem("jobApplications") || "[]"
        );

        if (!Array.isArray(applications)) {
            throw new Error("Invalid application data");
        }
    } catch (error) {
        errorMessage.hidden = false;
        return;
    }

    if (applications.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    applications.forEach(function (application, index) {
        const card = document.createElement("article");
        card.className = "job-card";

        const title = document.createElement("h3");
        title.textContent = application.job || "Job Application";

        const name = document.createElement("p");
        name.textContent = "Applicant: " + (application.name || "N/A");

        const email = document.createElement("p");
        email.textContent = "Email: " + (application.email || "N/A");

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + (application.phone || "N/A");

        const skills = document.createElement("p");
        skills.textContent = "Skills: " + (application.skills || "N/A");

        const date = document.createElement("p");
        date.className = "job-info";
        date.textContent = "Applied on: " + (application.date || "N/A");

        const status = document.createElement("p");
        status.textContent = "Status: Submitted";

        card.append(title, name, email, phone, skills, date, status);

        applicationsList.appendChild(card);
    });
}

displayApplications();