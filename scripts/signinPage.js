const signInForm = document.getElementById("signInForm");
const createAccountForm = document.getElementById("createAccountForm");
const showCreateAccountLink = document.getElementById("showCreateAccountLink");
const showSignInLink = document.getElementById("showSignInLink");
const signInButton = document.getElementById("signInButton");
const createAccountButton = document.getElementById("createAccountButton");
const messageBanner = document.getElementById("message");

function validEmail(email) {
    return email.toLowerCase().includes("@premiumprojectors.com");
}

function containsSpecialCharacter(password) {
    const specialCharacters = "!@#$%^&*()-_=+[]{};:,.<>?";

    return password.split("").some(function(character) {
        return specialCharacters.includes(character);
    });
}

function showMessage(type, message) {
    messageBanner.textContent = message;
    messageBanner.className = "message-banner " + type;
}

function showSignInForm() {
    signInForm.classList.remove("is-hidden");
    createAccountForm.classList.add("is-hidden");
    messageBanner.className = "message-banner is-hidden";
    messageBanner.textContent = "";
}

function showCreateAccountForm() {
    signInForm.classList.add("is-hidden");
    createAccountForm.classList.remove("is-hidden");
    messageBanner.className = "message-banner is-hidden";
    messageBanner.textContent = "";
}

// Mimics a lightweight local auth flow so the prototype can validate the account rules before redirecting.
function handleSignIn() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const newUsername = document.getElementById("newUsername").value;
    const newPassword = document.getElementById("newPassword").value;

    if (username === newUsername && password === newPassword && validEmail(newUsername) && containsSpecialCharacter(newPassword) && newPassword.length >= 8) {
        showMessage("success", "Successfully signed in!");
        window.location.href = "index.html";
        return;
    }

    showMessage("error", "Invalid username or password. Please try again.");
}

function handleCreateAccount() {
    const newUsername = document.getElementById("newUsername").value;
    const newPassword = document.getElementById("newPassword").value;
    const errors = [];

    if (!validEmail(newUsername)) {
        errors.push('Email must end in "@premiumprojectors.com".');
    }

    if (newPassword.length < 8) {
        errors.push("Password must contain at least 8 characters.");
    }

    if (!containsSpecialCharacter(newPassword)) {
        errors.push("Password must contain at least one special character.");
    }

    if (errors.length) {
        showMessage("error", errors.join(" "));
        return;
    }

    showMessage("success", "Account created successfully. You can now sign in.");
    showSignInForm();
}

showCreateAccountLink.addEventListener("click", function(event) {
    event.preventDefault();
    showCreateAccountForm();
});

showSignInLink.addEventListener("click", function(event) {
    event.preventDefault();
    showSignInForm();
});

signInButton.addEventListener("click", handleSignIn);
createAccountButton.addEventListener("click", handleCreateAccount);

document.getElementById("password").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        handleSignIn();
    }
});

document.getElementById("newPassword").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        handleCreateAccount();
    }
});

showSignInForm();
