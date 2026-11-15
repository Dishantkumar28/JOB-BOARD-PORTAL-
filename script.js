const jobs = [
    {
        title: "Frontend Developer Intern",
        company: "TechNova Solutions",
        location: "Remote",
        type: "Internship",
        skills: "HTML, CSS, JavaScript",
        description: "Work on website interfaces and learn frontend development."
    },
    {
        title: "Python Developer",
        company: "CodeCraft Technologies",
        location: "Noida",
        type: "Full-time",
        skills: "Python, Problem Solving",
        description: "Build applications and work on Python-based projects."
    },
    {
        title: "Web Developer Intern",
        company: "DigitalWorks",
        location: "Bangalore",
        type: "Internship",
        skills: "HTML, CSS, JavaScript",
        description: "Learn web development by building practical projects."
    },
    {
        title: "Software Engineer Trainee",
        company: "NextGen Systems",
        location: "Gurugram",
        type: "Full-time",
        skills: "Programming, Git",
        description: "Develop software solutions and collaborate with a team."
    }
];

const jobList = document.getElementById("jobList");
const searchInput = document.getElementById("searchInput");
const searchForm = document.getElementById("searchForm");
const noResults = document.getElementById("noResults");

function displayJobs(jobArray) {
    jobList.innerHTML = "";

    noResults.hidden = jobArray.length !== 0;

    jobArray.forEach(function (job) {
        const card = document.createElement("article");
        card.className = "job-card";

        const title = document.createElement("h3");
        title.textContent = job.title;

        const company = document.createElement("p");
        company.className = "company";
        company.textContent = job.company;

        const info = document.createElement("p");
        info.className = "job-info";
        info.textContent = `${job.location} | ${job.type}`;

        const description = document.createElement("p");
        description.className = "job-description";
        description.textContent = job.description;

        const skills = document.createElement("p");
        skills.textContent = "Skills: " + job.skills;

        const applyButton = document.createElement("button");
        applyButton.className = "apply-button";
        applyButton.textContent = "Apply Now";

       applyButton.addEventListener("click", function () {
    const section = document.getElementById("applicationSection");

    document.getElementById("selectedJob").textContent =
        "Applying for: " + job.title + " at " + job.company;

    document.getElementById("applicationMessage").textContent = "";

    section.hidden = false;
    section.scrollIntoView({ behavior: "smooth" });
});
        card.append(
            title,
            company,
            info,
            description,
            skills,
            applyButton
        );

        jobList.appendChild(card);
    });
}

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const query = searchInput.value.trim().toLowerCase();

    const filteredJobs = jobs.filter(function (job) {
        const searchableText = [
            job.title,
            job.company,
            job.location,
            job.type,
            job.skills
        ].join(" ").toLowerCase();

        return searchableText.includes(query);
    });

    displayJobs(filteredJobs);
});

searchInput.addEventListener("input", function () {
    if (searchInput.value.trim() === "") {
        displayJobs(jobs);
    }
});

displayJobs(jobs);
const applicationForm = document.getElementById("applicationForm");

applicationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("applicantName").value.trim();
    const email = document.getElementById("applicantEmail").value.trim();
    const phone = document.getElementById("applicantPhone").value.trim();
    const skills = document.getElementById("applicantSkills").value.trim();

    const selectedJob = document.getElementById("selectedJob").textContent;

    const application = {
        name: name,
        email: email,
        phone: phone,
        skills: skills,
        job: selectedJob,
        date: new Date().toLocaleString()
    };

    let applications = JSON.parse(
        localStorage.getItem("jobApplications") || "[]"
    );

    applications.push(application);

    localStorage.setItem(
        "jobApplications",
        JSON.stringify(applications)
    );

    document.getElementById("applicationMessage").textContent =
        "Application submitted successfully!";

    applicationForm.reset();

    console.log("Saved applications:", applications);
});