
// ---------- PAGE LOADER ----------
window.addEventListener("load", () => {
    const loader = document.getElementById("pageLoader");

    setTimeout(() => {
        loader.classList.add("hidden");
    }, 500);
});
// ---------- HEADER SCROLL EFFECT ----------
const header = document.querySelector(".header");

window.addEventListener("scroll", () => {
    if (header) {
        header.classList.toggle("scrolled", window.scrollY > 50);
    }
});

// ---------- SCROLL REVEAL ----------
const revealElements = document.querySelectorAll(
    ".section, .timeline-item, .legacy-card, .intro-content"
);

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
});