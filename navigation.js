const damSection = document.getElementById("DAM");
const workflowSection = document.getElementById("contentWorkflow");
const analyticsSection = document.getElementById("analyticsPage");
const sideNav = document.getElementById("mySidenav");
const menuToggle = document.getElementById("menuToggle");
const navLinks = {
    DAM: document.getElementById("DAMLink"),
    contentWorkflow: document.getElementById("ContentWorkFlowLink"),
    analyticsPage: document.getElementById("analyticsPageLink")
};

function setActiveView(activeViewId) {
    const sections = [
        { id: "DAM", element: damSection, display: "flex" },
        { id: "contentWorkflow", element: workflowSection, display: "block" },
        { id: "analyticsPage", element: analyticsSection, display: "block" }
    ];

    // Keep the view switch centralized so the side navigation and sections stay in sync.
    sections.forEach(function(section) {
        section.element.style.display = section.id === activeViewId ? section.display : "none";
    });

    Object.keys(navLinks).forEach(function(linkKey) {
        navLinks[linkKey].classList.toggle("is-active", linkKey === activeViewId);
    });

    closeNav();
}

function DAM() {
    setActiveView("DAM");
}

function contentWorkFlow() {
    setActiveView("contentWorkflow");
}

function analyticsPage() {
    setActiveView("analyticsPage");
}

function openNav() {
    sideNav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
}

function closeNav() {
    sideNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
}

document.addEventListener("click", function(event) {
    if (!sideNav.classList.contains("is-open")) {
        return;
    }

    const clickedInsideNav = sideNav.contains(event.target);
    const clickedMenuButton = menuToggle.contains(event.target);

    if (!clickedInsideNav && !clickedMenuButton) {
        closeNav();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeNav();

        const assetModal = document.getElementById("myModal");
        if (assetModal.style.display === "block") {
            assetModal.style.display = "none";
        }
    }
});

const assetModal = document.getElementById("myModal");
const assetModalCloseButton = assetModal.querySelector(".close");

assetModalCloseButton.addEventListener("click", function() {
    assetModal.style.display = "none";
});

assetModal.addEventListener("click", function(event) {
    if (event.target === assetModal) {
        assetModal.style.display = "none";
    }
});

setActiveView("DAM");
