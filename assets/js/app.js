const hamMenu = document.getElementById("menu-toggle");
const offScreenMenu = document.getElementById("off-screen-menu");

if (hamMenu && offScreenMenu) {
    const setMenuOpen = (isOpen) => {
        hamMenu.setAttribute("aria-expanded", String(isOpen));
        hamMenu.classList.toggle("active", isOpen);
        offScreenMenu.classList.toggle("active", isOpen);
        offScreenMenu.setAttribute("aria-hidden", String(!isOpen));
        offScreenMenu.inert = !isOpen;
    };

    hamMenu.addEventListener("click", () => {
        const isExpanded = hamMenu.getAttribute("aria-expanded") === "true";
        setMenuOpen(!isExpanded);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && hamMenu.getAttribute("aria-expanded") === "true") {
            setMenuOpen(false);
            hamMenu.focus();
        }
    });

    offScreenMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });
}
