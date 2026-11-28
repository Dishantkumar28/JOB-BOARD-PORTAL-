import { isSupabaseConfigured, supabase } from "./supabase-client.js";
import { setupAuthNavigation } from "./auth-ui.js";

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
const applicationForm = document.getElementById("applicationForm");
const applicationMessage = document.getElementById("applicationMessage");
const applicationSection = document.getElementById("applicationSection");
let selectedJob = null;

setupAuthNavigation();

function showApplicationMessage(message, isError) {
    applicationMessage.textContent = message;
    applicationMessage.classList.toggle("error-message", isError);
}

function displayJobs(jobArray) {
    jobList.replaceChildren();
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
        applyButton.type = "button";
        applyButton.className = "apply-button";
        applyButton.textContent = "Apply Now";
        applyButton.addEventListener("click", async function () {
            const setupMissing = !isSupabaseConfigured;

            if (!isSupabaseConfigured) {
                selectedJob = job;
            } else {
                try {
                    const { data, error } = await supabase.auth.getSession();
                    if (error) {
                        throw error;
                    }
                    if (!data.session) {
                        window.location.href = "login.html";
                        return;
                    }

                    const profile = data.session.user.user_metadata || {};
                    document.getElementById("applicantName").value = profile.full_name || "";
                    document.getElementById("applicantEmail").value = data.session.user.email || "";
                    document.getElementById("applicantPhone").value = profile.phone || "";
                } catch (error) {
                    applicationSection.hidden = false;
                    showApplicationMessage("Unable to check sign-in status: " + error.message, true);
                    return;
                }
            }

            selectedJob = job;
            document.getElementById("selectedJob").textContent =
                "Applying for: " + job.title + " at " + job.company;
            showApplicationMessage(
                setupMissing
                    ? "Applications need Supabase setup. Follow the setup steps in README.md."
                    : "",
                setupMissing
            );
            applicationSection.hidden = false;
            applicationSection.scrollIntoView({ behavior: "smooth" });
        });

        card.append(title, company, info, description, skills, applyButton);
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

applicationForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!isSupabaseConfigured || !supabase) {
        showApplicationMessage("Supabase is not configured. Follow the setup steps in README.md.", true);
        return;
    }
    if (!selectedJob) {
        showApplicationMessage("Choose a job before submitting your application.", true);
        return;
    }

    const submitButton = applicationForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    showApplicationMessage("Submitting your application...", false);

    try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
            throw sessionError;
        }
        if (!data.session) {
            window.location.href = "login.html";
            return;
        }

        const { error } = await supabase.from("applications").insert({
            user_id: data.session.user.id,
            job: selectedJob.title + " at " + selectedJob.company,
            name: document.getElementById("applicantName").value.trim(),
            email: document.getElementById("applicantEmail").value.trim(),
            phone: document.getElementById("applicantPhone").value.trim(),
            skills: document.getElementById("applicantSkills").value.trim()
        });

        if (error) {
            throw error;
        }

        showApplicationMessage("Application submitted successfully!", false);
        applicationForm.reset();
        const profile = data.session.user.user_metadata || {};
        document.getElementById("applicantName").value = profile.full_name || "";
        document.getElementById("applicantEmail").value = data.session.user.email || "";
        document.getElementById("applicantPhone").value = profile.phone || "";

        window.setTimeout(function () {
            applicationSection.hidden = true;
        }, 1200);
    } catch (error) {
        showApplicationMessage("Could not submit application: " + error.message, true);
    } finally {
        submitButton.disabled = false;
    }
});

document.getElementById("closeApplication").addEventListener("click", function () {
    applicationSection.hidden = true;
    showApplicationMessage("", false);
});

displayJobs(jobs);
