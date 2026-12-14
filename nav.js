/**
 * Apkia Site Navigation — Single Source of Truth
 * ---------------------------------------------------------------------------
 * Edit `MENU_SECTIONS` below to add, remove, rename, or reorder menu items
 * across every page on the site.
 *
 * Supported item shapes:
 *   { label: "Page Name", path: "about/" }
 *   { label: "Dropdown", children: [ { label: "Sub", path: "sub.html" }, ... ] }
 *
 * Paths are relative to the site root (where this file lives).
 */
const BRAND_CONFIG = {
  name: "Apkia",
  path: "index.html",
  logo: "apkia_logo.png",
};

const MENU_SECTIONS = [
  { label: "Home", path: "index.html" },
  {
    label: "Services",
    children: [
      { label: "Accessibility Development (iOS)", path: "index.html#ios-dev" },
      { label: "Accessibility QA (iOS)", path: "index.html#qa-testing" },
      { label: "ReplayKit Development (iOS)", path: "replaykit-service.html" },
      { label: "Smart Glasses (iOS + Web)", path: "smart-glasses.html" },
      { label: "Bluetooth (BLE) Development (iOS)", path: "ble-development.html" },
      { label: "Apple Vision Pro Apps (iOS/AR/VR)", path: "apple-vision.html" },
    ],
  },
  { label: "Principles", path: "principles/" },
  { label: "About Us", path: "about/" },
  { label: "Team", path: "team/" },
  { label: "Contact", path: "index.html#contact" },
];

/* ------------------------------------------------------------------------- */

(() => {
  // Feature-detect native Popover API; load polyfill only when missing.
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(
      () => {},
    );
  }

  const scriptEl = document.currentScript;
  const BASE_URL = new URL(
    ".",
    (scriptEl && scriptEl.src) || window.location.href,
  );

  function resolveUrl(path) {
    return new URL(path, BASE_URL);
  }

  function normalizePathname(pathname) {
    return pathname.replace(/\/index\.html$/i, "/").replace(/\/+$/, "/");
  }

  function isCurrentPage(url) {
    // Hash links (e.g. index.html#contact) are section anchors, not standalone pages.
    if (url.hash) return false;
    return (
      normalizePathname(url.pathname) ===
      normalizePathname(window.location.pathname)
    );
  }

  function createSvg(paths, size = 18) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    for (const d of paths) {
      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
    return svg;
  }

  function buildHeader(header) {
    header.classList.add("site-header");
    header.textContent = "";

    const inner = document.createElement("div");
    inner.className = "header-inner";

    // Brand link (top-left)
    const logoLink = document.createElement("a");
    logoLink.className = "site-logo";
    logoLink.href = resolveUrl(BRAND_CONFIG.path).href;

    if (BRAND_CONFIG.logo) {
      const img = document.createElement("img");
      img.src = resolveUrl(BRAND_CONFIG.logo).href;
      img.alt = "";
      img.width = 28;
      img.height = 28;
      img.className = "site-logo-mark";
      img.addEventListener("error", () => {
        img.style.display = "none";
      });
      logoLink.appendChild(img);
    }

    const brandText = document.createElement("span");
    brandText.className = "site-logo-text";
    brandText.textContent = BRAND_CONFIG.name;
    logoLink.appendChild(brandText);

    // Primary navigation (top-right)
    const nav = document.createElement("nav");
    nav.className = "site-nav";
    nav.setAttribute("aria-label", "Primary");

    const menuBtn = document.createElement("button");
    menuBtn.className = "menu-button";
    menuBtn.type = "button";
    menuBtn.setAttribute("popovertarget", "site-menu");
    menuBtn.setAttribute("popovertargetaction", "toggle");
    menuBtn.setAttribute("aria-controls", "site-menu");

    const menuIcon = createSvg(["M4 7h16", "M4 12h16", "M4 17h16"], 18);
    menuIcon.classList.add("menu-button-icon");
    menuBtn.appendChild(menuIcon);

    const menuLabel = document.createElement("span");
    menuLabel.textContent = "Menu";
    menuBtn.appendChild(menuLabel);

    const menuList = document.createElement("ul");
    menuList.id = "site-menu";
    menuList.className = "site-menu";
    menuList.setAttribute("popover", "auto");

    const submenus = [];

    MENU_SECTIONS.forEach((item, index) => {
      const li = document.createElement("li");

      if (Array.isArray(item.children) && item.children.length > 0) {
        li.className = "nav-dropdown";
        const submenuId = `site-submenu-${index}`;

        const trigger = document.createElement("button");
        trigger.className = "dropdown-trigger";
        trigger.type = "button";
        trigger.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-controls", submenuId);
        trigger.setAttribute("popovertarget", submenuId);

        const triggerText = document.createElement("span");
        triggerText.textContent = item.label;
        trigger.appendChild(triggerText);

        const chevron = createSvg(["m6 9 6 6 6-6"], 14);
        chevron.classList.add("dropdown-chevron");
        trigger.appendChild(chevron);

        const subList = document.createElement("ul");
        subList.id = submenuId;
        subList.className = "dropdown-list";

        let hasCurrentChild = false;
        for (const child of item.children) {
          const subLi = document.createElement("li");
          const subLink = document.createElement("a");
          const childUrl = resolveUrl(child.path);
          subLink.href = childUrl.href;
          subLink.textContent = child.label;
          if (isCurrentPage(childUrl)) {
            subLink.setAttribute("aria-current", "page");
            hasCurrentChild = true;
          }
          subLi.appendChild(subLink);
          subList.appendChild(subLi);
        }

        if (hasCurrentChild) {
          trigger.classList.add("is-current-branch");
        }

        li.appendChild(trigger);
        li.appendChild(subList);
        submenus.push({ li, trigger, subList });
      } else {
        const link = document.createElement("a");
        const url = resolveUrl(item.path);
        link.href = url.href;
        link.textContent = item.label;
        if (isCurrentPage(url)) {
          link.setAttribute("aria-current", "page");
        }
        li.appendChild(link);
      }

      menuList.appendChild(li);
    });

    nav.appendChild(menuBtn);
    nav.appendChild(menuList);
    inner.appendChild(logoLink);
    inner.appendChild(nav);
    header.appendChild(inner);

    return { inner, menuBtn, menuList, submenus };
  }

  function init() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const { inner, menuBtn, menuList, submenus } = buildHeader(header);
    const supportsAnchorPositioning = CSS.supports(
      "position-area",
      "block-end",
    );
    const canHover = window.matchMedia("(hover: hover)");

    let isWide = false;
    let lastWidth = 0;

    // Close mobile popover when clicking an anchor link on the same page
    menuList.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      if (!isWide && menuList.matches(":popover-open")) {
        try {
          menuList.hidePopover();
        } catch {
          // Ignore if polyfill/browser already closed
        }
      }
    });

    // Submenu interaction: wide floating popover vs. narrow inline disclosure
    for (const { li, trigger, subList } of submenus) {
      let hoverPreview = false;

      trigger.addEventListener("click", (event) => {
        if (isWide) {
          if (hoverPreview) {
            hoverPreview = false;
            event.preventDefault();
          }
          return;
        }
        const nextExpanded = subList.hidden;
        subList.hidden = !nextExpanded;
        trigger.setAttribute("aria-expanded", String(nextExpanded));
      });

      subList.addEventListener("toggle", (event) => {
        if (!isWide) return;
        const open = event.newState === "open";
        trigger.setAttribute("aria-expanded", String(open));
        if (!open) {
          hoverPreview = false;
          return;
        }
        if (!supportsAnchorPositioning) {
          const triggerRect = trigger.getBoundingClientRect();
          const menuRect = subList.getBoundingClientRect();
          let top = triggerRect.bottom + 8;
          if (top + menuRect.height > window.innerHeight - 8) {
            top = Math.max(8, triggerRect.top - menuRect.height - 8);
          }
          const maxLeft = Math.max(8, window.innerWidth - menuRect.width - 8);
          const left = Math.min(Math.max(8, triggerRect.left), maxLeft);
          subList.style.top = `${top}px`;
          subList.style.left = `${left}px`;
        }
      });

      li.addEventListener("pointerenter", (event) => {
        if (!isWide || !canHover.matches || event.pointerType === "touch")
          return;
        if (!subList.matches(":popover-open")) {
          hoverPreview = true;
          try {
            subList.showPopover({ source: trigger });
          } catch {
            try {
              subList.showPopover();
            } catch {
              // Ignore
            }
          }
        }
      });

      li.addEventListener("pointerleave", () => {
        if (!isWide || !hoverPreview) return;
        hoverPreview = false;
        if (subList.matches(":popover-open")) {
          try {
            subList.hidePopover();
          } catch {
            // Ignore
          }
        }
      });

      li.addEventListener("focusout", (event) => {
        if (!isWide) return;
        if (event.relatedTarget && !li.contains(event.relatedTarget)) {
          hoverPreview = false;
          if (subList.matches(":popover-open")) {
            try {
              subList.hidePopover();
            } catch {
              // Ignore
            }
          }
        }
      });
    }

    function updateLayout() {
      const currentWidth = header.clientWidth;
      // While collapsed, only remeasure when the header grows to avoid layout thrash.
      if (!isWide && lastWidth > 0 && currentWidth <= lastWidth) {
        return;
      }
      lastWidth = currentWidth;

      const wasOpen = !isWide && menuList.matches(":popover-open");

      header.classList.add("is-measuring", "is-wide");
      menuList.removeAttribute("popover");
      for (const { subList } of submenus) {
        subList.setAttribute("popover", "auto");
        subList.hidden = false;
      }

      const fits = inner.scrollWidth <= inner.clientWidth;
      isWide = fits;

      if (fits) {
        for (const { trigger, subList } of submenus) {
          subList.setAttribute("popover", "auto");
          subList.hidden = false;
          if (!subList.matches(":popover-open")) {
            trigger.setAttribute("aria-expanded", "false");
          }
        }
      } else {
        header.classList.remove("is-wide");
        menuList.setAttribute("popover", "auto");
        for (const { trigger, subList } of submenus) {
          subList.removeAttribute("popover");
          subList.hidden = true;
          trigger.setAttribute("aria-expanded", "false");
        }
        if (wasOpen) {
          try {
            menuList.showPopover({ source: menuBtn });
          } catch {
            try {
              menuList.showPopover();
            } catch {
              // Ignore
            }
          }
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    }

    updateLayout();

    if ("ResizeObserver" in window) {
      let rafId = 0;
      const ro = new ResizeObserver(() => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          updateLayout();
        });
      });
      ro.observe(header);
      ro.observe(menuList);
    } else {
      window.addEventListener("resize", updateLayout, { passive: true });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        lastWidth = 0;
        updateLayout();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
