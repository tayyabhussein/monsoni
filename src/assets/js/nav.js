(() => {
	// Configuration
	const CONFIG = {
		BREAKPOINTS: {
			MOBILE: 1023.5,
		},
		SELECTORS: {
			body: "body",
			navigation: "#mon-navigation",
			hamburger: "#mon-navigation .mon-toggle",
			menuWrapper: "#mon-ul-wrapper",
			dropdownToggle: ".mon-dropdown-toggle",
			dropdown: ".mon-dropdown",
			dropdownMenu: ".mon-drop-ul",
			navButton: ".mon-nav-button",
			darkModeToggle: "#dark-mode-toggle",
		},
		CLASSES: {
			active: "mon-active",
			menuOpen: "mon-open",
		},
	};

	// DOM Elements
	const elements = {
		body: document.querySelector(CONFIG.SELECTORS.body),
		navigation: document.querySelector(CONFIG.SELECTORS.navigation),
		hamburger: document.querySelector(CONFIG.SELECTORS.hamburger),
		menuWrapper: document.querySelector(CONFIG.SELECTORS.menuWrapper),
		navButton: document.querySelector(CONFIG.SELECTORS.navButton),
		darkModeToggle: document.querySelector(CONFIG.SELECTORS.darkModeToggle),
	};

	// Utilities
	const isMobile = () => window.matchMedia(`(max-width: ${CONFIG.BREAKPOINTS.MOBILE}px)`).matches;

	// State is always *set*, never flipped. The old toggle helpers flipped inert and
	// aria-expanded, so a single out-of-step call (e.g. the resize handler below
	// re-disabling an open menu) left the menu permanently inverted: open but
	// disabled, so taps fell through it and closed it instead of following links.

	// Dropdown Management
	const dropdownManager = {
		close(dropdown, shouldFocus = false) {
			if (!dropdown || !dropdown.classList.contains(CONFIG.CLASSES.active)) return false;

			dropdown.classList.remove(CONFIG.CLASSES.active);
			const button = dropdown.querySelector(CONFIG.SELECTORS.dropdownToggle);
			const menu = dropdown.querySelector(CONFIG.SELECTORS.dropdownMenu);

			if (button) {
				button.setAttribute("aria-expanded", "false");
				shouldFocus && button.focus();
			}

			if (menu) {
				menu.inert = true;
			}

			return true;
		},

		toggle(element) {
			const open = !element.classList.contains(CONFIG.CLASSES.active);
			element.classList.toggle(CONFIG.CLASSES.active, open);
			const button = element.querySelector(CONFIG.SELECTORS.dropdownToggle);
			const menu = element.querySelector(CONFIG.SELECTORS.dropdownMenu);

			button && button.setAttribute("aria-expanded", String(open));
			if (menu) menu.inert = !open;
		},

		closeAll() {
			if (!elements.navigation) return false;
			let closed = false;

			elements.navigation.querySelectorAll(`${CONFIG.SELECTORS.dropdown}.${CONFIG.CLASSES.active}`).forEach((dropdown) => {
				this.close(dropdown, true);
				closed = true;
			});

			return closed;
		},
	};

	// Menu Management
	const menuManager = {
		isOpen() {
			return !!elements.navigation && elements.navigation.classList.contains(CONFIG.CLASSES.active);
		},

		set(open) {
			if (!elements.hamburger || !elements.navigation) return;

			[elements.hamburger, elements.navigation].forEach((el) => el.classList.toggle(CONFIG.CLASSES.active, open));
			elements.body.classList.toggle(CONFIG.CLASSES.menuOpen, open);
			// the page scrolls on <html> (html and body both clip overflow-x), so the
			// lock goes there; locking <body> alone let the page scroll behind the menu
			document.documentElement.classList.toggle(CONFIG.CLASSES.menuOpen, open);
			elements.hamburger.setAttribute("aria-expanded", String(open));

			// On mobile the menu panel is disabled exactly when it's closed; on desktop
			// the links are always visible, so it's never disabled
			if (elements.menuWrapper) {
				elements.menuWrapper.inert = isMobile() && !open;
			}

			// When closing the mobile menu, also close any open dropdowns
			if (!open) dropdownManager.closeAll();
		},

		open() {
			menuManager.set(true);
		},

		close() {
			menuManager.set(false);
		},

		toggle() {
			menuManager.set(!menuManager.isOpen());
		},
	};

	// Keyboard Management
	const keyboardManager = {
		handleEscape() {
			if (!elements.navigation) return;

			// Close any open dropdown menus first
			const dropdownsClosed = dropdownManager.closeAll();
			if (dropdownsClosed) return;

			// Then close hamburger menu if open
			if (menuManager.isOpen()) {
				menuManager.close();
				elements.hamburger.focus();
			}
		},
	};

	// Event Management
	const eventManager = {
		handleDropdownClick(event) {
			if (!isMobile()) return;

			const button = event.target.closest(CONFIG.SELECTORS.dropdownToggle);
			if (!button) return;

			event.preventDefault();
			const dropdown = button.closest(CONFIG.SELECTORS.dropdown);
			if (dropdown) {
				dropdownManager.toggle(dropdown);
			}
		},

		handleDropdownKeydown(event) {
			if (event.key !== "Enter" && event.key !== " ") return;

			const button = event.target.closest(CONFIG.SELECTORS.dropdownToggle);
			if (!button) return;

			event.preventDefault();
			const dropdown = button.closest(CONFIG.SELECTORS.dropdown);
			if (dropdown) {
				dropdownManager.toggle(dropdown);
			}
		},

		handleFocusOut(event) {
			setTimeout(() => {
				if (!event.relatedTarget) return;

				const dropdown = event.target.closest(CONFIG.SELECTORS.dropdown);
				if (dropdown?.classList.contains(CONFIG.CLASSES.active) && !dropdown.contains(event.relatedTarget)) {
					dropdownManager.close(dropdown);
				}
			}, 10);
		},

		handleMobileFocus(event) {
			if (!isMobile() || !menuManager.isOpen()) return;
			if (elements.menuWrapper.contains(event.target) || elements.hamburger.contains(event.target)) return;
			// switching theme keeps the menu open, so the switch can be seen with it up
			if (elements.darkModeToggle && elements.darkModeToggle.contains(event.target)) return;

			menuManager.close();
		},

		// Any tap that isn't on a menu link, a dropdown button, the menu button or the
		// theme button closes the mobile menu: empty space in the panel, the dimmed
		// overlay and the header bar alike. (Previously only a tap landing exactly on
		// the header element closed it, and the panel covers nearly all of that.)
		handleOutsideTap(event) {
			if (!isMobile() || !menuManager.isOpen()) return;

			const keep = event.target.closest(`${CONFIG.SELECTORS.menuWrapper} a, ${CONFIG.SELECTORS.menuWrapper} button`);
			if (keep || elements.hamburger.contains(event.target)) return;
			if (elements.darkModeToggle && elements.darkModeToggle.contains(event.target)) return;

			menuManager.close();
		},

		handleDropdownHover(event) {
			if (isMobile()) return; // Only apply hover behavior on desktop

			const dropdown = event.target.closest(CONFIG.SELECTORS.dropdown);
			if (!dropdown) return;

			const menu = dropdown.querySelector(CONFIG.SELECTORS.dropdownMenu);
			if (!menu) return;

			if (event.type === "mouseenter") {
				menu.inert = false;
			} else if (event.type === "mouseleave") {
				// Only set inert=true if mouse is leaving the entire dropdown area
				// Use setTimeout to allow mouseleave/mouseenter events to complete
				setTimeout(() => {
					// Check if mouse is still over the dropdown or its menu
					if (!dropdown.matches(":hover")) {
						menu.inert = true;
					}
				}, 1);
			}
		},
	};

	// In-page links (e.g. "See how it works") glide to their section when clicked.
	// Smooth scrolling used to be a global `scroll-behavior` in root.scss, which also
	// animated the browser's own scroll on refresh whenever the address held a
	// #section. Now only a pointer click glides; refreshes, back/forward, links
	// arriving from other pages, keyboard activation and the skip link all land
	// instantly, and reduced-motion users always get the instant jump.
	const inPageLinks = {
		reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),

		handleClick(event) {
			// pointer clicks only (keyboard activation reports detail 0), no modifier keys
			if (event.defaultPrevented || event.button !== 0 || event.detail === 0) return;
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

			const link = event.target.closest('a[href*="#"]');
			if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return;

			const id = decodeURIComponent(link.hash.slice(1));
			if (!id || id === "main") return; // the skip link keeps its instant jump

			const target = document.getElementById(id);
			if (!target || inPageLinks.reduceMotion.matches) return;

			event.preventDefault();
			if (location.hash !== link.hash) history.pushState(null, "", link.hash);
			target.scrollIntoView({ behavior: "smooth", block: "start" });
		},
	};

	// Initialization & Setup
	const init = {
		inertState() {
			if (!elements.menuWrapper) return;

			// Disabled exactly when hidden: on mobile, when the menu is closed; on
			// desktop the links are always visible. This runs on every resize, and
			// phones resize whenever the address bar slides in or out, so it must
			// never disable a menu (or dropdown) that is open on screen.
			elements.menuWrapper.inert = isMobile() && !menuManager.isOpen();

			if (elements.navigation) {
				elements.navigation.querySelectorAll(CONFIG.SELECTORS.dropdown).forEach((dropdown) => {
					const menu = dropdown.querySelector(CONFIG.SELECTORS.dropdownMenu);
					if (menu) menu.inert = !dropdown.classList.contains(CONFIG.CLASSES.active);
				});
			}
		},

		eventListeners() {
			if (!elements.hamburger || !elements.navigation) return;

			// Hamburger menu
			elements.hamburger.addEventListener("click", () => menuManager.toggle());
			document.addEventListener("click", eventManager.handleOutsideTap);

			// Dropdown delegation
			elements.navigation.addEventListener("click", eventManager.handleDropdownClick);
			elements.navigation.addEventListener("keydown", eventManager.handleDropdownKeydown);
			elements.navigation.addEventListener("focusout", eventManager.handleFocusOut);

			// Desktop hover listeners for inert management
			elements.navigation.addEventListener("mouseenter", eventManager.handleDropdownHover, true);
			elements.navigation.addEventListener("mouseleave", eventManager.handleDropdownHover, true);

			// Global events
			document.addEventListener("keydown", (e) => e.key === "Escape" && keyboardManager.handleEscape());
			document.addEventListener("focusin", eventManager.handleMobileFocus);

			// Resize handling
			window.addEventListener("resize", () => {
				if (!isMobile() && menuManager.isOpen()) {
					menuManager.close();
				}
				this.inertState();
			});
		},
	};

	// Initialize navigation system
	init.inertState();
	init.eventListeners();
	document.addEventListener("click", inPageLinks.handleClick);
})();
