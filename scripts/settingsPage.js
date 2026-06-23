const toggleMfaInput = document.getElementById("toggleMFA");
const mfaOptions = document.getElementById("mfaOptions");

// Keeps the optional MFA phone field aligned with the current toggle state.
function updateMfaVisibility() {
    mfaOptions.classList.toggle("is-hidden", !toggleMfaInput.checked);
}

toggleMfaInput.addEventListener("change", updateMfaVisibility);
updateMfaVisibility();
