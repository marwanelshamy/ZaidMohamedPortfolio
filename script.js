/*
  Interaction logic for Zaid's portfolio.
  Responsibilities:
  - Mobile navigation toggle
  - Smooth section scrolling
  - Section reveal animations
  - Contact form validation (frontend only)
*/

document.addEventListener("DOMContentLoaded", () => {
    initCurrentYear();
    initMobileNavigation();
    initSmoothScrolling();
    initScrollReveal();
    initContactFormValidation();
});

/**
 * Keeps the footer year in sync with the current year.
 */
function initCurrentYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
}

/**
 * Handles opening/closing of the mobile navigation drawer.
 */
function initMobileNavigation() {
    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");

    if (!navToggle || !navLinks) return;

    navToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("is-open");
        navToggle.classList.toggle("is-open", isOpen);
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu when a link is clicked (mobile UX)
    navLinks.addEventListener("click", (event) => {
        const target = event.target;
        if (
            target instanceof HTMLElement &&
            target.classList.contains("nav-link") &&
            navLinks.classList.contains("is-open")
        ) {
            navLinks.classList.remove("is-open");
            navToggle.classList.remove("is-open");
            navToggle.setAttribute("aria-expanded", "false");
        }
    });
}

/**
 * Enables smooth scrolling for anchor links in the navigation.
 */
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach((link) => {
        link.addEventListener("click", (event) => {
            const href = link.getAttribute("href");
            if (!href || href === "#" || href.length <= 1) return;

            const targetId = href.slice(1);
            const targetEl = document.getElementById(targetId);
            if (!targetEl) return;

            event.preventDefault();
            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
}

/**
 * Uses IntersectionObserver to apply reveal animations as sections enter the viewport.
 */
function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (revealEls.length === 0) return;

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.15,
        }
    );

    revealEls.forEach((el) => observer.observe(el));
}

/**
 * Sets up client-side validation for the contact form.
 * Validation rules:
 *  - Name: required, min 2 characters
 *  - Email: required, valid format
 *  - Subject: required, min 4 characters
 *  - Message: required, min 10 characters
 */
function initContactFormValidation() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const statusEl = document.getElementById("form-status");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        // Clear status message each submit attempt
        if (statusEl) {
            statusEl.textContent = "";
            statusEl.style.color = "";
        }

        const fields = {
            name: form.querySelector("#name"),
            email: form.querySelector("#email"),
            subject: form.querySelector("#subject"),
            message: form.querySelector("#message"),
        };

        const errors = {};

        // Name validation
        const nameValue = getValue(fields.name);
        if (!nameValue) {
            errors.name = "Please enter your name.";
        } else if (nameValue.length < 2) {
            errors.name = "Name should be at least 2 characters.";
        }

        // Email validation
        const emailValue = getValue(fields.email);
        if (!emailValue) {
            errors.email = "Please enter your email.";
        } else if (!isValidEmail(emailValue)) {
            errors.email = "Please enter a valid email address.";
        }

        // Subject validation
        const subjectValue = getValue(fields.subject);
        if (!subjectValue) {
            errors.subject = "Please add a subject.";
        } else if (subjectValue.length < 4) {
            errors.subject = "Subject should be at least 4 characters.";
        }

        // Message validation
        const messageValue = getValue(fields.message);
        if (!messageValue) {
            errors.message = "Please enter a message.";
        } else if (messageValue.length < 10) {
            errors.message = "Message should be at least 10 characters long.";
        }

        // Apply error messages
        applyFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            if (statusEl) {
                statusEl.textContent =
                    "Please fix the highlighted fields and try again.";
                statusEl.style.color = "#f97373";
            }
            return;
        }

        // At this point the data is valid from a frontend perspective.
        // In a real production setup this would be sent to a backend endpoint.
        if (statusEl) {
            statusEl.textContent =
                "Thanks for your message. I’ll get back to you soon.";
            statusEl.style.color = "#a5b4fc";
        }

        form.reset();
    });
}

/**
 * Safe value accessor for form inputs and textareas.
 */
function getValue(field) {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
        return "";
    }
    return field.value.trim();
}

/**
 * Minimal email pattern suitable for frontend validation (not a full RFC implementation).
 */
function isValidEmail(value) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value);
}

/**
 * Renders validation errors into elements that declare [data-error-for="<fieldName>"].
 */
function applyFieldErrors(errors) {
    const errorEls = document.querySelectorAll(".form-field-error");

    errorEls.forEach((el) => {
        const key = el.getAttribute("data-error-for");
        if (!key) return;

        const message = errors[key];
        el.textContent = message || "";
    });
}