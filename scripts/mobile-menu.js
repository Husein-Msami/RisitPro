window.initMobileMenu = function initMobileMenu() {
  const grid = document.querySelector(".dashboard .grid");
  const menuToggle = document.querySelector("#menu-toggle");

  if (!grid || !menuToggle) {
    return;
  }

  const mobileMenuQuery = window.matchMedia("(max-width: 687px)");
  const mobileMenuTooltips = document.querySelectorAll("wa-tooltip[data-mobile-menu-tooltip]");

  function syncMobileMenu() {
    const isMobile = mobileMenuQuery.matches;

    if (!isMobile) {
      grid.classList.remove("is-mobile-collapsed");
    }

    const isCollapsed = isMobile && grid.classList.contains("is-mobile-collapsed");
    menuToggle.setAttribute("aria-expanded", String(!isCollapsed));
    menuToggle.setAttribute("aria-label", isCollapsed ? "Open menu" : "Collapse menu");

    mobileMenuTooltips.forEach((tooltip) => {
      tooltip.setAttribute("trigger", isCollapsed ? "hover focus" : "manual");
    });
  }

  function syncViewportMenuState() {
    grid.classList.toggle("is-mobile-collapsed", mobileMenuQuery.matches);
    syncMobileMenu();
  }

  menuToggle.addEventListener("click", () => {
    if (!mobileMenuQuery.matches) {
      return;
    }

    grid.classList.toggle("is-mobile-collapsed");
    syncMobileMenu();
  });

  grid.querySelectorAll(".links .LinksButtons").forEach((link) => {
    link.addEventListener("click", () => {
      if (mobileMenuQuery.matches) {
        grid.classList.add("is-mobile-collapsed");
        syncMobileMenu();
      }
    });
  });

  mobileMenuQuery.addEventListener("change", syncViewportMenuState);
  syncViewportMenuState();
};
