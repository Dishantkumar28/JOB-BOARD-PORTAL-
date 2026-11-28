import { isSupabaseConfigured, supabase } from "./supabase-client.js";
import { setupAuthNavigation } from "./auth-ui.js";

const applicationsList = document.getElementById("applicationsList");
const emptyMessage = document.getElementById("emptyMessage");
const errorMessage = document.getElementById("errorMessage");

setupAuthNavigation();

function showError(message) {
    applicationsList.replaceChildren();
    emptyMessage.hidden = true;
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

async function displayApplications() {
    emptyMessage.hidden = true;
    errorMessage.hidden = true;
    applicationsList.replaceChildren();

    if (!isSupabaseConfigured || !supabase) {
        showError("Supabase is not configured. Follow the setup steps in README.md.");
        return;
    }

    try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
            throw sessionError;
        }
        if (!sessionData.session) {
            window.location.href = "login.html?next=my-applications.html";
            return;
        }

        const { data: applications, error } = await supabase
            .from("applications")
            .select("id, job, name, email, phone, skills, created_at")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        if (applications.length === 0) {
            emptyMessage.hidden = false;
            return;
        }

        applications.forEach(function (application) {
            const card = document.createElement("article");
            card.className = "job-card";

            const title = document.createElement("h3");
            title.textContent = application.job;

            const name = document.createElement("p");
            name.textContent = "Applicant: " + application.name;

            const email = document.createElement("p");
            email.textContent = "Email: " + application.email;

            const phone = document.createElement("p");
            phone.textContent = "Phone: " + application.phone;

            const skills = document.createElement("p");
            skills.textContent = "Skills: " + application.skills;

            const date = document.createElement("p");
            date.className = "job-info";
            date.textContent = "Applied on: " + new Date(application.created_at).toLocaleString();

            const status = document.createElement("p");
            status.className = "application-status";
            status.textContent = "Submitted";

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-button";
            removeButton.textContent = "Remove application";
            removeButton.addEventListener("click", async function () {
                removeButton.disabled = true;
                try {
                    const { error: deleteError } = await supabase
                        .from("applications")
                        .delete()
                        .eq("id", application.id);

                    if (deleteError) {
                        throw deleteError;
                    }

                    await displayApplications();
                } catch (error) {
                    showError("Could not remove application: " + error.message);
                }
            });

            card.append(title, name, email, phone, skills, date, status, removeButton);
            applicationsList.appendChild(card);
        });
    } catch (error) {
        showError("Unable to load applications: " + error.message);
    }
}

displayApplications();
