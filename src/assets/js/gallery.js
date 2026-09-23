//
//    Gallery slider
//
// Pressing a mosaic tile opens a full-screen slider at that image. Swipe, the
// arrow buttons or the arrow keys move between images, wrapping seamlessly from
// the last back to the first. Close with the X, a tap on the backdrop or Escape.
// Without JavaScript the tiles still link straight to the image files.

(() => {
	const links = [...document.querySelectorAll('#gallery a[data-lightbox="gallery"]')];
	if (!links.length || typeof HTMLDialogElement !== "function") return;

	const images = links.map((link) => ({
		src: link.getAttribute("href"),
		alt: link.dataset.imageAlt || link.querySelector("img")?.alt || "",
	}));
	const count = images.length;
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

	const chevron = (d) =>
		`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

	// The slides: a clone of the last image before the first, and of the first after
	// the last, so stepping past either end slides on seamlessly before quietly
	// jumping back to the real image.
	const order = [count - 1, ...images.keys(), 0];
	const dialog = document.createElement("dialog");
	dialog.className = "mon-lightbox";
	dialog.setAttribute("aria-label", "Gallery");
	dialog.innerHTML = `
		<div class="mon-lightbox-viewport">
			<ul class="mon-lightbox-track">
				${order
					.map(
						(i, n) => `<li class="mon-lightbox-slide"${n === 0 || n === order.length - 1 ? ' aria-hidden="true"' : ""}>
					<img data-src="${images[i].src}" alt="${images[i].alt}" decoding="async" draggable="false">
				</li>`,
					)
					.join("")}
			</ul>
		</div>
		<button type="button" class="mon-lightbox-close" aria-label="Close gallery">${chevron("M6 6l12 12M18 6L6 18")}</button>
		<button type="button" class="mon-lightbox-prev" aria-label="Previous image">${chevron("M15 5l-7 7 7 7")}</button>
		<button type="button" class="mon-lightbox-next" aria-label="Next image">${chevron("M9 5l7 7-7 7")}</button>
		<p class="mon-lightbox-counter" aria-live="polite"></p>`;
	document.body.append(dialog);

	const viewport = dialog.querySelector(".mon-lightbox-viewport");
	const track = dialog.querySelector(".mon-lightbox-track");
	const counter = dialog.querySelector(".mon-lightbox-counter");
	let index = 0; // the real image shown, 0-based
	let position = 1; // the slide shown, counting the leading clone
	let returnFocus = null;

	const setPosition = (animate) => {
		track.classList.toggle("mon-lightbox-animate", animate && !reduceMotion.matches);
		track.style.transform = `translate3d(${-position * 100}%, 0, 0)`;
		counter.textContent = `${index + 1} / ${count}`;
	};

	const go = (step) => {
		if (track.dataset.moving) return;
		index = (index + step + count) % count;
		position += step;
		setPosition(true);
		if (!track.classList.contains("mon-lightbox-animate")) settle();
		else track.dataset.moving = "1";
	};

	// after sliding onto a clone, jump to the real image without animating
	const settle = () => {
		delete track.dataset.moving;
		if (position === 0 || position === count + 1) {
			position = index + 1;
			setPosition(false);
		}
	};
	track.addEventListener("transitionend", (e) => e.target === track && settle());

	const open = (i, link) => {
		// load every image the first time, so sliding never waits on one
		dialog.querySelectorAll("img[data-src]").forEach((img) => {
			img.src = img.dataset.src;
			img.removeAttribute("data-src");
		});
		index = i;
		position = i + 1;
		setPosition(false);
		returnFocus = link;
		document.documentElement.classList.add("mon-lightbox-open");
		dialog.showModal();
	};

	const close = () => dialog.open && dialog.close();

	dialog.addEventListener("close", () => {
		document.documentElement.classList.remove("mon-lightbox-open");
		delete track.dataset.moving;
		returnFocus && returnFocus.focus({ preventScroll: true });
	});

	links.forEach((link, i) =>
		link.addEventListener("click", (e) => {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			e.preventDefault();
			open(i, link);
		}),
	);

	dialog.querySelector(".mon-lightbox-close").addEventListener("click", close);
	dialog.querySelector(".mon-lightbox-prev").addEventListener("click", () => go(-1));
	dialog.querySelector(".mon-lightbox-next").addEventListener("click", () => go(1));
	dialog.addEventListener("keydown", (e) => {
		if (e.key === "ArrowLeft") go(-1);
		else if (e.key === "ArrowRight") go(1);
	});

	// Swipe / drag: the slide follows the finger, then settles on the nearest image.
	// A tap on the backdrop (not on the image) closes.
	let start = null;
	viewport.addEventListener("pointerdown", (e) => {
		if (e.button !== 0 || track.dataset.moving) return;
		// note what was pressed now: pointer capture reports every later event on the viewport
		start = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, onImage: !!e.target.closest("img") };
		viewport.setPointerCapture(e.pointerId);
	});
	viewport.addEventListener("pointermove", (e) => {
		if (!start) return;
		const dx = e.clientX - start.x;
		if (!start.moved && Math.abs(dx) < 6) return;
		start.moved = true;
		track.classList.remove("mon-lightbox-animate");
		track.style.transform = `translate3d(calc(${-position * 100}% + ${dx}px), 0, 0)`;
	});
	const release = (e) => {
		if (!start) return;
		const dx = e.clientX - start.x;
		const fast = Math.abs(dx) / Math.max(1, performance.now() - start.t) > 0.5;
		const wasTap = !start.moved;
		const onImage = start.onImage;
		start = null;
		if (wasTap) {
			if (!onImage) close();
			return;
		}
		if (Math.abs(dx) > viewport.clientWidth * 0.18 || (fast && Math.abs(dx) > 30)) go(dx < 0 ? 1 : -1);
		else setPosition(true);
	};
	viewport.addEventListener("pointerup", release);
	viewport.addEventListener("pointercancel", () => {
		start = null;
		setPosition(true);
	});
})();
