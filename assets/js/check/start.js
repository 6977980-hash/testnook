/* Device Check starter (homepage): device and purpose buttons, a first guess at the device, and the Start button. The check itself (run.js and one file per kind of check) is only downloaded after Start. */
(function () {
	'use strict';
	var root = document.getElementById('device-check');
	if (!root) { return; }
	var U = window.TNUtil;
	var setup = U.$('[data-dc-setup]', root), startBtn = U.$('[data-dc-start]', root), again = U.$('[data-dc-again]', root), statusEl = U.$('[data-dc-status]', root), count = U.$('[data-dc-count]', root);
	var choice = { device: 'pc', mode: 'quick' };
	var KEY = 'tn-check';

	function saved() {
		try {
			var s = JSON.parse(sessionStorage.getItem(KEY));
			return s && s.v === 1 && (s.device === 'pc' || s.device === 'phone') && s.r ? s : null;
		} catch (e) { return null; }
	}

	/* A saved run is only continued for the same device and purpose; any other choice starts a new one. */
	function match() {
		var s = saved();
		return s && s.device === choice.device && s.mode === choice.mode ? s : null;
	}

	function paint() {
		U.$$('[data-dc-set]', setup).forEach(function (b) {
			var p = b.getAttribute('data-dc-set').split(':');
			b.setAttribute('aria-pressed', choice[p[0]] === p[1] ? 'true' : 'false');
		});
		var s = match();
		startBtn.textContent = !s ? 'Start check' : s.view === 'report' ? 'Show my report' : 'Continue check';
		again.hidden = !s;
		count.textContent = root.getAttribute('data-steps-' + choice.device);
	}

	/* Only a guess: browsers do not say whether a device is a laptop, so the visitor can always change it. */
	if (navigator.maxTouchPoints > 0 && !U.hasFinePointer()) { choice.device = 'phone'; }
	var old = saved();
	if (old) { choice.device = old.device; choice.mode = old.mode; }

	U.$$('[data-dc-set]', setup).forEach(function (b) {
		b.addEventListener('click', function () {
			var p = b.getAttribute('data-dc-set').split(':');
			choice[p[0]] = p[1];
			paint();
		});
	});

	again.addEventListener('click', function () {
		try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ }
		paint();
		startBtn.focus();
	});

	startBtn.addEventListener('click', function () {
		if (startBtn.disabled) { return; }
		var open = function () {
			startBtn.disabled = false;
			U.status(statusEl, '', '');
			window.TNCheck.open({ device: choice.device, mode: choice.mode, resume: match(), onClose: paint });
		};
		if (window.TNCheck) { open(); return; }
		startBtn.disabled = true;
		U.status(statusEl, 'Loading...', '');
		var s = document.createElement('script');
		s.src = JSON.parse(root.getAttribute('data-src')).run;
		s.onload = open;
		s.onerror = function () {
			s.remove();
			startBtn.disabled = false;
			U.status(statusEl, 'The check could not be loaded. Check your connection and press Start again.', 'bad');
		};
		document.head.appendChild(s);
	});

	paint();
}());
