document.body.classList.add("is-loading");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobileViewport = window.matchMedia("(max-width: 700px)");
const saveData = Boolean(navigator.connection && navigator.connection.saveData);
const preloader = document.querySelector(".preloader");
const header = document.querySelector(".site-header");
const progressBar = document.querySelector(".scroll-progress span");
const siteMenu = document.querySelector("#site-menu");
const menuTrigger = document.querySelector("[data-menu-toggle]");
const year = document.querySelector("#year");

let hasVisited = false;
let loadingFinished = false;

try {
  hasVisited = sessionStorage.getItem("garage-intro-seen") === "true";
} catch {
  hasVisited = false;
}

year.textContent = new Date().getFullYear();

const finishLoading = () => {
  if (loadingFinished) return;
  loadingFinished = true;

  const introDelay = hasVisited ? 80 : mobileViewport.matches ? 320 : 680;
  window.setTimeout(() => {
    preloader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
    try {
      sessionStorage.setItem("garage-intro-seen", "true");
    } catch {
      // The site still works when browser storage is unavailable.
    }
    document.querySelectorAll(".hero [data-reveal]").forEach((element, index) => {
      window.setTimeout(
        () => element.classList.add("is-visible"),
        reducedMotion ? 0 : index * (mobileViewport.matches ? 65 : 110),
      );
    });
  }, reducedMotion ? 20 : introDelay);
};

if (document.readyState === "complete") {
  finishLoading();
} else {
  window.addEventListener("load", finishLoading, { once: true });
}
window.setTimeout(finishLoading, 1400);

let scrollTicking = false;
const updateScrollUI = () => {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;

  header.classList.toggle("is-scrolled", scrollTop > 24);
  progressBar.style.transform = `scaleX(${progress})`;
  scrollTicking = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  },
  { passive: true },
);
updateScrollUI();

const mobileMenuLinks = siteMenu.querySelectorAll('.site-nav__links--mobile a[href^="#"]');
const navigateToMenuTarget = (href) => {
  const target = document.querySelector(href);
  if (!target) return;
  if (window.location.hash === href) {
    history.replaceState(null, "", href);
  } else {
    history.pushState(null, "", href);
  }
  target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
};

const menuBackdrop = document.createElement("div");
menuBackdrop.className = "menu-backdrop";

const setMenuOpen = (open, restoreFocus = true) => {
  siteMenu.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
  menuTrigger.setAttribute("aria-expanded", String(open));
  siteMenu.setAttribute("aria-hidden", String(!open));

  if (open) {
    document.body.appendChild(menuBackdrop);
    window.setTimeout(() => siteMenu.querySelector("[data-menu-close]").focus(), 40);
  } else {
    menuBackdrop.remove();
    if (restoreFocus) menuTrigger.focus();
  }
};

menuTrigger.addEventListener("click", () => setMenuOpen(true));
siteMenu.querySelector("[data-menu-close]").addEventListener("click", () => setMenuOpen(false));
menuBackdrop.addEventListener("click", () => setMenuOpen(false));

mobileMenuLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const href = link.getAttribute("href");
    setMenuOpen(false, false);
    navigateToMenuTarget(href);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (siteMenu.classList.contains("is-open")) {
    setMenuOpen(false);
  }
});

const revealElements = document.querySelectorAll("[data-reveal]:not(.hero [data-reveal])");

if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: mobileViewport.matches ? 0.06 : 0.12,
      rootMargin: mobileViewport.matches ? "0px 0px -3%" : "0px 0px -8%",
    },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  const cursorGlow = document.querySelector(".cursor-glow");
  let mouseX = 0;
  let mouseY = 0;
  let glowX = 0;
  let glowY = 0;

  window.addEventListener("pointermove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  const renderGlow = () => {
    glowX += (mouseX - glowX) * 0.09;
    glowY += (mouseY - glowY) * 0.09;
    cursorGlow.style.setProperty("--x", `${glowX}px`);
    cursorGlow.style.setProperty("--y", `${glowY}px`);
    requestAnimationFrame(renderGlow);
  };
  renderGlow();

  document.querySelectorAll(".magnetic").forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const bounds = element.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      element.style.transform = `translate(${x * 0.1}px, ${y * 0.14}px)`;
    });

    element.addEventListener("pointerleave", () => {
      element.style.transform = "translate(0, 0)";
    });
  });

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.transform = `rotateY(${x * 5}deg) rotateX(${y * -5}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "rotateY(0) rotateX(0) translateY(0)";
    });
  });

  const parallax = document.querySelector("[data-parallax]");
  window.addEventListener("pointermove", (event) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 14;
    const y = (event.clientY / window.innerHeight - 0.5) * 14;
    parallax.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });
}

const canvas = document.querySelector("#embers");
const context = canvas.getContext("2d");
let sparks = [];
let animationFrame;

const resizeCanvas = () => {
  const ratio = Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.25 : 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const sparkCount = mobileViewport.matches
    ? Math.min(12, Math.floor(window.innerWidth / 38))
    : Math.min(34, Math.floor(window.innerWidth / 34));
  sparks = Array.from({ length: sparkCount }, createSpark);
};

function createSpark() {
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.5 + 0.35,
    speed: Math.random() * 0.25 + 0.08,
    drift: (Math.random() - 0.5) * 0.18,
    alpha: Math.random() * 0.45 + 0.12,
  };
}

const renderSparks = () => {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  sparks.forEach((spark) => {
    spark.y -= spark.speed;
    spark.x += spark.drift;

    if (spark.y < -8 || spark.x < -8 || spark.x > window.innerWidth + 8) {
      Object.assign(spark, createSpark(), { y: window.innerHeight + 6 });
    }

    context.beginPath();
    context.fillStyle = `rgba(239, 121, 31, ${spark.alpha})`;
    context.shadowColor = "rgba(239, 121, 31, .45)";
    context.shadowBlur = 8;
    context.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
    context.fill();
  });

  animationFrame = requestAnimationFrame(renderSparks);
};

if (!reducedMotion && !saveData) {
  resizeCanvas();
  renderSparks();
  window.addEventListener("resize", resizeCanvas);
} else {
  canvas.remove();
}

document.addEventListener("visibilitychange", () => {
  if (reducedMotion || saveData) return;
  if (document.hidden) {
    cancelAnimationFrame(animationFrame);
  } else {
    renderSparks();
  }
});
