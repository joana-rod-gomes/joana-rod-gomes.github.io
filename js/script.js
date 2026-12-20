const sectionLinks = [...document.querySelectorAll(".section-nav a")];
const sections = sectionLinks.map((link) => document.querySelector(link.hash));
let currentSection = 0;
let framePending = false;

function updateCurrentSection() {
    framePending = false;
    const viewportHeight = window.innerHeight;
    const anchorOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const readingLine = Math.max(anchorOffset + 24, viewportHeight * 0.3);
    const atBottom = window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 2;
    let activeSection = 0;

    for (const [index, section] of sections.entries()) {
        if (section.getBoundingClientRect().top <= readingLine) {
            activeSection = index;
        }
    }

    if (atBottom) {
        activeSection = sections.length - 1;
    }

    if (activeSection !== currentSection) {
        sectionLinks[currentSection].removeAttribute("aria-current");
        sectionLinks[activeSection].setAttribute("aria-current", "location");
        currentSection = activeSection;
    }
}

function scheduleSectionUpdate() {
    if (!framePending) {
        framePending = true;
        requestAnimationFrame(updateCurrentSection);
    }
}

if (sectionLinks.length) {
    window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
    window.addEventListener("resize", scheduleSectionUpdate);
    window.addEventListener("pageshow", scheduleSectionUpdate);
    updateCurrentSection();
}

if ("IntersectionObserver" in window) {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealTargets = document.querySelectorAll([
        ".section-heading",
        ".timeline-list > li",
        ".project-card",
        ".skill-group",
        ".contact-email",
        ".case-cover",
        ".case-section > :not(.case-grid)",
        ".case-figure",
        ".case-gallery-group > h3",
    ].join(", "));

    const revealObserver = new IntersectionObserver((entries, observer) => {
        let delay = 0;

        for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) {
                continue;
            }

            observer.unobserve(target);

            if (motionPreference.matches || target.matches(":focus-within")) {
                continue;
            }

            target.style.setProperty("--entrance-delay", `${delay}ms`);
            target.classList.add("is-revealing");
            target.addEventListener("animationend", () => target.classList.remove("is-revealing"), { once: true });
            target.addEventListener("animationcancel", () => target.classList.remove("is-revealing"), { once: true });
            delay = Math.min(delay + 65, 195);
        }
    }, { rootMargin: "0px 0px 24px" });

    for (const target of revealTargets) {
        revealObserver.observe(target);
    }
}
