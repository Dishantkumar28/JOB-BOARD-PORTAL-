import { isSupabaseConfigured, supabase } from "./supabase-client.js";

const authForm = document.getElementById("authForm");
const modeButtons = document.querySelectorAll("[data-auth-mode]");
const nameField = document.getElementById("nameField");
const phoneField = document.getElementById("phoneField");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const submitButton = document.getElementById("submitButton");
const authMessage = document.getElementById("authMessage");

let mode = "signup";

function showMessage(message, isError) {
    authMessage.textContent = message;
    authMessage.classList.toggle("error-message", isError);
}

function setMode(nextMode) {
    mode = nextMode;
    const signingUp = mode === "signup";

    nameField.hidden = !signingUp;
    phoneField.hidden = !signingUp;
    nameInput.required = signingUp;
    phoneInput.required = signingUp;
    passwordInput.autocomplete = signingUp ? "new-password" : "current-password";
    submitButton.textContent = signingUp ? "Create account" : "Sign in";
    document.getElementById("authHeading").textContent =
        signingUp ? "Create your account" : "Welcome back";

    modeButtons.forEach(function (button) {
        const selected = button.dataset.authMode === mode;
        button.setAttribute("aria-pressed", String(selected));
    });

    showMessage("", false);
}

modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        setMode(button.dataset.authMode);
    });
});

authForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (submitButton.disabled) {
        return;
    }

    if (!isSupabaseConfigured) {
        showMessage(
            "Set up your Supabase project and add its URL and public anon key to supabase-client.js. See README.md.",
            true
        );
        return;
    }

    const submittedMode = mode;
    submitButton.disabled = true;
    modeButtons.forEach(function (button) {
        button.disabled = true;
    });
    showMessage(
        submittedMode === "signup" ? "Creating your account..." : "Signing you in...",
        false
    );

    try {
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = passwordInput.value;
        let result;

        if (submittedMode === "signup") {
            result = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: nameInput.value.trim(),
                        phone: phoneInput.value.trim()
                    },
                    emailRedirectTo: new URL("index.html", window.location.href).href
                }
            });

            if (result.error) {
                throw result.error;
            }

            if (!result.data.session) {
                setMode("signin");
                const identities = result.data.user && result.data.user.identities;
                if (Array.isArray(identities) && identities.length === 0) {
                    showMessage(
                        "An account already exists for this email. Sign in with your password.",
                        true
                    );
                    return;
                }
                showMessage(
                    "Account created. Check your email and confirm your address, then sign in here.",
                    false
                );
                return;
            }
        } else {
            result = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (result.error) {
                throw result.error;
            }

            if (!result.data.session) {
                throw new Error("Sign-in did not create an active session. Please try again.");
            }
        }

        const nextPage = new URLSearchParams(window.location.search).get("next");
        window.location.href =
            nextPage === "my-applications.html" ? nextPage : "index.html";
    } catch (error) {
        showMessage(error.message || "Authentication failed. Please try again.", true);
    } finally {
        submitButton.disabled = false;
        modeButtons.forEach(function (button) {
            button.disabled = false;
        });
    }
});

setMode("signup");
