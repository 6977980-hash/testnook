/* Shared screen calibration: CSS pixels per inch from a bank card or the screen diagonal.
   Stored under the online ruler's key, so calibrating once serves the ruler, eye tests and screen size page.
   Tool scripts read window.TNScreenCal.ppi() and listen with TNScreenCal.onChange(fn).

   A calibration belongs to one screen at one scale, so ENV_KEY keeps the pixel ratio and screen size it was made at.
   When the page is opened (or zoomed, or moved) under other values:
   - rotated: nothing changes;
   - browser zoom: the ppi is rescaled and stays valid;
   - display scaling changed: the ppi is rescaled, but a recheck is asked for, because another monitor with the same
     pixel count looks identical;
   - another screen: the ppi is kept and a recheck is asked for;
   - saved before ENV_KEY existed: the ppi is kept and a recheck is asked for.
   calibrated() is true in all of these; valid() is only true when no recheck is needed (the eye test scores on it). */
(function () {
	'use strict';
	// SRC_KEY remembers a typed diagonal as 'diag:<ppi>'; both extra keys only count while their ppi matches KEY.
	var KEY = 'tn-ruler-ppi', SRC_KEY = 'tn-ruler-ppi-src', ENV_KEY = 'tn-ruler-ppi-env', CARD_MM = 85.6, D_MIN = 3, D_MAX = 100;
	var base = null;  // { ppi, src, env } as saved, never rewritten by a rescale
	var now = { ppi: 96, check: '', screenPpi: 96 }, listeners = [];
	var FIREFOX = 'mozInnerScreenX' in window;

	/* Window width over page width: follows the browser zoom in Chrome, Edge and Opera. 0 inside a frame, where it means nothing. */
	function zoomGuess() {
		return window.top === window.self && window.outerWidth && window.innerWidth ? window.outerWidth / window.innerWidth : 0;
	}
	function readEnv() {
		return { dpr: window.devicePixelRatio || 1, w: Math.max(screen.width, screen.height), h: Math.min(screen.width, screen.height), z: zoomGuess() };
	}
	function near(a, b, tol) { return Math.abs(a / b - 1) <= tol; }

	/* Which ppi applies now, and why a recheck is needed ('' when it is not). screenPpi is in screen.width pixels per inch. */
	function resolve() {
		if (!base) { return { ppi: 96, check: '', screenPpi: 96 }; }
		var a = base.env, b = readEnv(), p = base.ppi;
		if (!a) { return { ppi: p, check: 'old', screenPpi: p }; }
		var r = b.dpr / a.dpr, sameSize = Math.abs(a.w - b.w) <= 1 && Math.abs(a.h - b.h) <= 1, sameDpr = near(r, 1, 0.005);
		if (sameSize && sameDpr) { return { ppi: p, check: '', screenPpi: p }; }
		if (sameSize && !FIREFOX) {
			// Chrome's zoom changes the pixel ratio and leaves screen.width alone. A second monitor can look the same (1920 x 1080
			// at 100% and 4K at 200%), but there the window and page widths do not drift apart by the same factor.
			if (!a.z || !b.z) { return { ppi: p / r, check: 'scale', screenPpi: p }; }
			if (Math.abs(Math.log(b.z / a.z) - Math.log(r)) < 0.04) { return { ppi: p / r, check: '', screenPpi: p }; }
		} else if (!sameDpr && near(a.w * a.dpr, b.w * b.dpr, 0.01) && near(a.h * a.dpr, b.h * b.dpr, 0.01)) {
			// Same physical pixels at another ratio: Firefox's zoom, or display scaling in any browser.
			return { ppi: p / r, check: FIREFOX ? '' : 'scale', screenPpi: p / r };
		}
		return { ppi: p, check: 'screen', screenPpi: p };
	}

	try {
		var saved = parseFloat(localStorage.getItem(KEY));
		if (saved > 20 && saved < 1000) {
			var env = null;
			try { env = JSON.parse(localStorage.getItem(ENV_KEY)); } catch (e) { /* not ours */ }
			base = {
				ppi: saved,
				src: localStorage.getItem(SRC_KEY) === 'diag:' + saved.toFixed(2) ? 'diag' : 'card',
				env: env && env.ppi === saved.toFixed(2) && env.dpr > 0 && env.w > 0 && env.h > 0 ? env : null
			};
		}
	} catch (e) { /* private mode */ }
	now = resolve();

	function notify() {
		paint();
		listeners.forEach(function (fn) { fn(now.ppi, !!base); });
	}

	function set(v, isCal, src) {
		base = isCal ? { ppi: v, src: src || 'card', env: readEnv() } : null;
		now = resolve();
		try {
			if (isCal) {
				localStorage.setItem(KEY, v.toFixed(2));
				localStorage.setItem(ENV_KEY, JSON.stringify({ ppi: v.toFixed(2), dpr: base.env.dpr, w: base.env.w, h: base.env.h, z: base.env.z }));
			} else {
				localStorage.removeItem(KEY);
				localStorage.removeItem(ENV_KEY);
			}
			if (isCal && src === 'diag') { localStorage.setItem(SRC_KEY, 'diag:' + v.toFixed(2)); } else { localStorage.removeItem(SRC_KEY); }
		} catch (e) { /* ignore */ }
		notify();
	}

	/* Zoomed, or moved to another screen, with the page open. */
	function refresh() {
		var was = now;
		now = resolve();
		if (now.ppi !== was.ppi || now.check !== was.check) { notify(); }
	}

	/* A typed diagonal is only right at 100% zoom: Chrome keeps screen.width the same while the page's pixels grow. */
	function zoomed() {
		var z = zoomGuess(), dpr = window.devicePixelRatio || 1;
		if (FIREFOX || !z || near(z, 1, 0.05)) { return false; }
		// An open side panel also widens the gap, so only count it when what is left is a usual display scaling (100%, 125%, ...).
		var scale = dpr / z, step = Math.max(1, Math.round(scale * 4) / 4);
		return near(scale, step, 0.025);
	}

	window.TNScreenCal = {
		ppi: function () { return now.ppi; },
		/* Pixels per inch to use with screen.width and screen.height, which Chrome does not change when the page is zoomed. */
		screenPpi: function () { return now.screenPpi; },
		calibrated: function () { return !!base; },
		/* Calibrated, and nothing says the screen or its scale has changed since. */
		valid: function () { return !!base && !now.check; },
		/* A sentence saying why a recheck is needed, or ''. */
		checkText: function () {
			return !base || !now.check ? '' : now.check === 'old' ? 'Your saved calibration does not say which screen it was made on.'
				: now.check === 'scale' ? 'The display scaling is different from when you calibrated.' : 'This looks like a different screen from the one you calibrated.';
		},
		/* 'card', 'diag' (typed diagonal) or '' when not calibrated. */
		source: function () { return base ? base.src : ''; },
		pxPerMm: function () { return now.ppi / 25.4; },
		set: function (v, src) { set(v, true, src); },
		reset: function () { set(96, false); },
		refresh: refresh,
		zoomed: zoomed,
		ZOOMED_TEXT: 'The page is zoomed, so the screen size method would be off. Set browser zoom to 100% (Ctrl+0 or Cmd+0) and try again, or use the bank card.',
		onChange: function (fn) { listeners.push(fn); }
	};
	window.addEventListener('resize', refresh);
	// Moving to a screen with another pixel ratio does not always resize the window.
	(function watchDpr() {
		if (!window.matchMedia) { return; }
		var mq = matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
		if (mq.addEventListener) { mq.addEventListener('change', function () { refresh(); watchDpr(); }, { once: true }); }
	}());

	var box = document.getElementById('sc-cal');
	if (!box) { return; }
	var $ = function (s) { return box.querySelector(s); };
	var card = $('#sc-card'), slider = $('#sc-slider'), state = $('#sc-state'), diag = $('#sc-diag'), hint = $('#sc-hint'), diagMsg = $('#sc-diag-msg');
	// On a narrow phone screen the card's long side (85.60 mm) does not fit, so match its short side (53.98 mm) instead.
	var SHORT_MM = 53.98, edge = CARD_MM, other = SHORT_MM;

	function size(w) {
		card.style.width = w + 'px';
		card.style.height = (w * other / edge) + 'px';
	}

	function paint() {
		if (!box) { return; }
		var narrow = window.innerWidth < 560;
		edge = narrow ? SHORT_MM : CARD_MM;
		other = narrow ? CARD_MM : SHORT_MM;
		hint.textContent = narrow ? 'Hold a bank or ID card upright against the screen and drag the slider until the box is exactly as wide as the card\'s short side.' : 'Hold any bank or ID card flat against the screen and drag the slider until the box is exactly as wide as the card.';
		var w = edge / 25.4 * now.ppi;
		size(w);
		slider.value = Math.round(w);
		state.textContent = !base ? '(not calibrated: sizes assume 96 px per inch)' : now.check ? '(check again: ' + Math.round(now.ppi) + ' px per inch saved earlier)' : '(calibrated: ' + Math.round(now.ppi) + ' px per inch)';
		box.classList.toggle('is-cal', !!base && !now.check);
	}

	slider.addEventListener('input', function () { size(Number(slider.value)); });
	$('#sc-card-apply').addEventListener('click', function () { set(Number(slider.value) / (edge / 25.4), true); });
	$('#sc-diag-apply').addEventListener('click', function () {
		var d = parseFloat(diag.value);
		if (!(d >= D_MIN && d <= D_MAX)) {
			diagMsg.textContent = 'Enter a diagonal between ' + D_MIN + ' and ' + D_MAX + ' inches.';
			diagMsg.hidden = false;
			diag.setAttribute('aria-invalid', 'true');
			diag.focus();
			return;
		}
		if (zoomed()) {
			diagMsg.textContent = window.TNScreenCal.ZOOMED_TEXT;
			diagMsg.hidden = false;
			return;
		}
		diagMsg.hidden = true;
		diag.removeAttribute('aria-invalid');
		set(Math.hypot(screen.width, screen.height) / d, true, 'diag');
	});
	diag.addEventListener('input', function () { diagMsg.hidden = true; diag.removeAttribute('aria-invalid'); });
	$('#sc-reset').addEventListener('click', function () { set(96, false); });
	paint();
}());
