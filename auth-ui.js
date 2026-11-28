import { isSupabaseConfigured, supabase } from "./supabase-client.js";

export function setupAuthNavigation() {
    const authActions = document.getElementById("authActions");
    const authMessage = document.getElementById("authMessage");

    if (!authActions) {
        return;
    }

    function renderSignedOut() {
        authActions.replaceChildren();

        const signInLink = document.createElement("a");
        signInLink.className = "login-link";
        signInLink.href = "login.html";
        signInLink.textContent = "Sign in";
        authActions.appendChild(signInLink);
    }

    function renderSignedIn(session) {
        authActions.replaceChildren();

        const accountLabel = document.createElement("span");
        accountLabel.className = "account-label";
        accountLabel.textContent = session.user.email;

        const signOutButton = document.createElement("button");
        signOutButton.type = "button";
        signOutButton.className = "login-link sign-out-button";
        signOutButton.textContent = "Sign out";
        signOutButton.addEventListener("click", async function () {
            signOutButton.disabled = true;
            try {
                const { error } = await supabase.auth.signOut();
                if (error) {
                    throw error;
                }
            } catch (error) {
                if (authMessage) {
                    authMessage.textContent = "Sign out failed: " + error.message;
                }
                signOutButton.disabled = false;
            }
        });

        authActions.append(accountLabel, signOutButton);
    }

    if (!isSupabaseConfigured) {
        renderSignedOut();
        if (authMessage) {
            authMessage.textContent =
                "Authentication is not configured yet. Follow the Supabase setup steps in README.md.";
        }
        return;
    }

    supabase.auth.onAuthStateChange(function (_event, session) {
        if (session) {
            renderSignedIn(session);
        } else {
            renderSignedOut();
        }
    });

    supabase.auth.getSession()
        .then(function ({ data, error }) {
            if (error) {
                throw error;
            }

            if (data.session) {
                renderSignedIn(data.session);
            } else {
                renderSignedOut();
            }
        })
        .catch(function (error) {
            if (authMessage) {
                authMessage.textContent = "Unable to check sign-in status: " + error.message;
            }
        });
}
