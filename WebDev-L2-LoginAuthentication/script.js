
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // PASSWORD VISIBILITY
    // =====================================

    document.querySelectorAll(".toggle-password").forEach(button => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.target ||
                (button.id === "togglePassword" ? "password" : "");

            const input = document.getElementById(targetId);

            if (!input) return;

            const show = input.type === "password";
            input.type = show ? "text" : "password";
            button.textContent = show ? "Hide" : "Show";
        });
    });


    // =====================================
    // REGISTER SYSTEM
    // =====================================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        const fullName = document.getElementById("fullName");
        const email = document.getElementById("registerEmail");
        const password = document.getElementById("registerPassword");
        const confirmPassword = document.getElementById("confirmPassword");
        const terms = document.getElementById("terms");
        const message = document.getElementById("registerMessage");

        registerForm.addEventListener("submit", event => {
            event.preventDefault();

            message.style.color = "#ff8f9c";

            if (fullName.value.trim().length < 3) {
                message.textContent = "Please enter your full name.";
                fullName.focus();
                return;
            }

            if (!email.validity.valid || !email.value.trim()) {
                message.textContent = "Please enter a valid email address.";
                email.focus();
                return;
            }

            if (password.value.length < 8) {
                message.textContent = "Password must contain at least 8 characters.";
                password.focus();
                return;
            }

            if (password.value !== confirmPassword.value) {
                message.textContent = "Passwords do not match.";
                confirmPassword.focus();
                return;
            }

            if (!terms.checked) {
                message.textContent = "Please accept the Terms & Conditions.";
                return;
            }

            const users = JSON.parse(localStorage.getItem("lumoraUsers") || "[]");

            const normalizedEmail = email.value.trim().toLowerCase();

            const existingUser = users.find(user =>
                user.email === normalizedEmail
            );

            if (existingUser) {
                message.textContent = "An account with this email already exists.";
                email.focus();
                return;
            }

            const newUser = {
                name: fullName.value.trim(),
                email: normalizedEmail,
                password: password.value
            };

            users.push(newUser);
            localStorage.setItem("lumoraUsers", JSON.stringify(users));

            message.style.color = "#a78bfa";
            message.textContent = "Account created successfully! Redirecting to login...";

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1800);
        });
    }


    // =====================================
    // PASSWORD RESET SYSTEM
    // =====================================

    const resetPasswordForm = document.getElementById("resetPasswordForm");

    if (resetPasswordForm) {
        const resetEmail = document.getElementById("resetEmail");
        const newPassword = document.getElementById("newPassword");
        const confirmNewPassword = document.getElementById("confirmNewPassword");
        const resetMessage = document.getElementById("resetMessage");

        resetPasswordForm.addEventListener("submit", event => {
            event.preventDefault();

            resetMessage.style.color = "#ff8f9c";

            const email = resetEmail.value.trim().toLowerCase();
            const password = newPassword.value;
            const confirmPassword = confirmNewPassword.value;

            if (password.length < 8) {
                resetMessage.textContent = "Password must contain at least 8 characters.";
                newPassword.focus();
                return;
            }

            if (password !== confirmPassword) {
                resetMessage.textContent = "Passwords do not match. Please try again.";
                confirmNewPassword.focus();
                return;
            }

            const users = JSON.parse(localStorage.getItem("lumoraUsers") || "[]");

            const userIndex = users.findIndex(user => user.email === email);

            if (userIndex === -1) {
                resetMessage.textContent = "No account found with this email address.";
                resetEmail.focus();
                return;
            }

            users[userIndex].password = password;

            localStorage.setItem("lumoraUsers", JSON.stringify(users));

            resetMessage.style.color = "#a78bfa";
            resetMessage.textContent = "Password reset successfully! Redirecting to login...";

            resetPasswordForm.reset();

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1800);
        });
    }


    // =====================================
    // LOGIN SYSTEM
    // =====================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        const email = document.getElementById("email");
        const password = document.getElementById("password");
        const message = document.getElementById("loginMessage");
        const forgotPassword = document.getElementById("forgotPassword");

        loginForm.addEventListener("submit", event => {
            event.preventDefault();

            message.style.color = "#ff8f9c";

            const normalizedEmail = email.value.trim().toLowerCase();

            const users = JSON.parse(localStorage.getItem("lumoraUsers") || "[]");

            const user = users.find(account =>
                account.email === normalizedEmail &&
                account.password === password.value
            );

            if (!user) {
                message.textContent = "Invalid email or password. Please try again.";
                return;
            }

            sessionStorage.setItem("lumoraCurrentUser", JSON.stringify({
                name: user.name,
                email: user.email
            }));

            message.style.color = "#a78bfa";
            message.textContent = "Login successful! Redirecting...";

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);
        });


        // FORGOT PASSWORD LINK

        if (forgotPassword) {
            forgotPassword.addEventListener("click", event => {
                event.preventDefault();
                window.location.href = "forgot-password.html";
            });
        }
    }


    // =====================================
    // DASHBOARD SYSTEM
    // =====================================

    const dashboardPage = document.querySelector(".dashboard-page");

    if (dashboardPage) {
        const savedUser = sessionStorage.getItem("lumoraCurrentUser");

        if (!savedUser) {
            window.location.href = "index.html";
            return;
        }

        const user = JSON.parse(savedUser);

        const welcomeName = document.getElementById("welcomeName");
        const sidebarName = document.getElementById("sidebarName");
        const profileName = document.getElementById("profileName");
        const profileEmail = document.getElementById("profileEmail");
        const detailName = document.getElementById("detailName");
        const detailEmail = document.getElementById("detailEmail");
        const profileAvatar = document.getElementById("profileAvatar");

        if (welcomeName) welcomeName.textContent = user.name;
        if (sidebarName) sidebarName.textContent = user.name;
        if (profileName) profileName.textContent = user.name;
        if (profileEmail) profileEmail.textContent = user.email;
        if (detailName) detailName.textContent = user.name;
        if (detailEmail) detailEmail.textContent = user.email;

        if (profileAvatar) {
            profileAvatar.textContent = user.name.charAt(0).toUpperCase();
        }

        document.querySelectorAll(".user-avatar, .topbar-avatar").forEach(avatar => {
            avatar.textContent = user.name.charAt(0).toUpperCase();
        });


        // =====================================
        // EDIT PROFILE SYSTEM
        // =====================================

        const editProfileBtn = document.getElementById("editProfileBtn");
        const editProfileForm = document.getElementById("editProfileForm");
        const editName = document.getElementById("editName");
        const editEmail = document.getElementById("editEmail");
        const saveProfileBtn = document.getElementById("saveProfileBtn");
        const cancelEditBtn = document.getElementById("cancelEditBtn");
        const editProfileMessage = document.getElementById("editProfileMessage");

        if (editProfileBtn && editProfileForm) {

            editProfileBtn.addEventListener("click", () => {
                editName.value = user.name;
                editEmail.value = user.email;

                editProfileForm.hidden = false;
                editProfileBtn.hidden = true;
                editProfileMessage.textContent = "";
            });

            cancelEditBtn.addEventListener("click", () => {
                editProfileForm.hidden = true;
                editProfileBtn.hidden = false;
                editProfileMessage.textContent = "";
            });

            saveProfileBtn.addEventListener("click", () => {

                const newName = editName.value.trim();
                const newEmail = editEmail.value.trim().toLowerCase();

                editProfileMessage.style.color = "#ff8f9c";

                if (newName.length < 3) {
                    editProfileMessage.textContent =
                        "Please enter a name with at least 3 characters.";
                    return;
                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
                    editProfileMessage.textContent =
                        "Please enter a valid email address.";
                    return;
                }

                const users = JSON.parse(
                    localStorage.getItem("lumoraUsers") || "[]"
                );

                const duplicateEmail = users.find(account =>
                    account.email === newEmail && account.email !== user.email
                );

                if (duplicateEmail) {
                    editProfileMessage.textContent =
                        "This email address is already registered.";
                    return;
                }

                const userIndex = users.findIndex(account =>
                    account.email === user.email
                );

                if (userIndex === -1) {
                    editProfileMessage.textContent =
                        "Account not found. Please log in again.";
                    return;
                }

                users[userIndex].name = newName;
                users[userIndex].email = newEmail;

                localStorage.setItem("lumoraUsers", JSON.stringify(users));

                user.name = newName;
                user.email = newEmail;

                sessionStorage.setItem(
                    "lumoraCurrentUser",
                    JSON.stringify(user)
                );

                // UPDATE DASHBOARD DETAILS

                document.getElementById("welcomeName").textContent = newName;
                document.getElementById("sidebarName").textContent = newName;
                document.getElementById("profileName").textContent = newName;
                document.getElementById("profileEmail").textContent = newEmail;
                document.getElementById("detailName").textContent = newName;
                document.getElementById("detailEmail").textContent = newEmail;

                document.getElementById("profileAvatar").textContent =
                    newName.charAt(0).toUpperCase();

                document.querySelectorAll(".user-avatar, .topbar-avatar").forEach(avatar => {
                    avatar.textContent = newName.charAt(0).toUpperCase();
                });

                editProfileMessage.style.color = "#a78bfa";
                editProfileMessage.textContent = "Profile updated successfully!";

                setTimeout(() => {
                    editProfileForm.hidden = true;
                    editProfileBtn.hidden = false;
                }, 1500);
            });
        }


        // =====================================
        // LOGOUT SYSTEM
        // =====================================

        const logoutBtn = document.getElementById("logoutBtn");

        if (logoutBtn) {
            logoutBtn.addEventListener("click", event => {
                event.preventDefault();

                sessionStorage.removeItem("lumoraCurrentUser");
                window.location.href = "index.html";
            });
        }
    }

});
