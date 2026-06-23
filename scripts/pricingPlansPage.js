const planCards = Array.from(document.querySelectorAll("[data-price]"));
const purchaseModal = document.getElementById("purchaseModal");
const closePurchaseModalButton = document.getElementById("closePurchaseModalButton");
const selectedPrice = document.getElementById("selectedPrice");

function openPurchaseModal(priceText) {
    selectedPrice.textContent = priceText;
    purchaseModal.classList.add("is-open");
}

function closePurchaseModal() {
    purchaseModal.classList.remove("is-open");
}

planCards.forEach(function(planCard) {
    planCard.addEventListener("click", function() {
        openPurchaseModal(planCard.dataset.price);
    });
});

closePurchaseModalButton.addEventListener("click", closePurchaseModal);
purchaseModal.addEventListener("click", function(event) {
    if (event.target === purchaseModal) {
        closePurchaseModal();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closePurchaseModal();
    }
});
