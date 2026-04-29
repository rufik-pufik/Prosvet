const TRANSITION_STORAGE_KEY = "space-transition-origin";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function runPageEnterTransition() {
  if (prefersReducedMotion) {
    sessionStorage.removeItem(TRANSITION_STORAGE_KEY);
    return;
  }

  const raw = sessionStorage.getItem(TRANSITION_STORAGE_KEY);

  if (!raw) {
    return;
  }

  sessionStorage.removeItem(TRANSITION_STORAGE_KEY);

  try {
    JSON.parse(raw);
    document.body.classList.add("is-entering");

    window.setTimeout(() => {
      document.body.classList.remove("is-entering");
    }, 320);
  } catch {
    document.body.classList.remove("is-entering");
  }
}

export function enhanceTransitionLinks(root = document) {
  const links = root.querySelectorAll("a[data-transition]");

  links.forEach((link) => {
    if (link.dataset.transitionBound === "true") {
      return;
    }

    link.dataset.transitionBound = "true";

    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");

      if (!href || href.startsWith("#")) {
        return;
      }

      event.preventDefault();
      navigateWithCircleTransition(href, link);
    });
  });
}

export function navigateWithCircleTransition(url, sourceElement) {
  if (!url) {
    return;
  }

  if (prefersReducedMotion || !sourceElement) {
    window.location.href = url;
    return;
  }

  const rect = sourceElement.getBoundingClientRect();
  const x = (rect.left + rect.width / 2) / window.innerWidth;
  const y = (rect.top + rect.height / 2) / window.innerHeight;

  sessionStorage.setItem(TRANSITION_STORAGE_KEY, JSON.stringify({ x, y }));

  document.body.classList.add("is-transitioning");

  window.setTimeout(() => {
    window.location.href = url;
  }, 260);
}

function setTransitionOrigin(xRatio, yRatio) {
  const safeX = `${Math.max(0, Math.min(100, xRatio * 100))}%`;
  const safeY = `${Math.max(0, Math.min(100, yRatio * 100))}%`;

  document.documentElement.style.setProperty("--transition-x", safeX);
  document.documentElement.style.setProperty("--transition-y", safeY);
}
