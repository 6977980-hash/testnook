/* Device Check starter (homepage): device and purpose buttons, a first guess at the device, and the Start button. The check itself (run.js and one file per kind of check) is only downloaded after Start. */
(function () {
	'use strict';
	var root = document.getElementById('device-check');
	if (!root) { return; }
	var U = window.TNUtil;
	var setup = U.$('[data-dc-setup]', root), startBtn = U.$('[data-dc-start]', root), again = U.$('[data-dc-again]', root), statusEl = U.$('[data-dc-status]', root), count = U.$('[data-dc-count]', root);
	var choice = { device: 'pc', mode: 'quick' };
	var NAMES = { pc: 'laptop or PC', phone: 'phone or tablet' };
	var asking = false;
	var KEY = 'tn-check';

	function saved() {
		try {
			var s = JSON.parse(sessionStorage.getItem(KEY));
			return s && s.v === 1 && (s.device === 'pc' || s.device === 'phone') && s.r ? s : null;
		} catch (e) { return null; }
	}

	/* A saved run goes on for the same device. Another purpose keeps its results and only adds or leaves out the list by hand. */
	function match() {
		var s = saved();
		if (!s || s.device !== choice.device) { return null; }
		if (s.mode !== choice.mode) {
			s.mode = choice.mode;
			s.single = false;
			if (s.mode === 'used' && s.view === 'report') { s.view = 'hand'; } else if (s.mode === 'quick' && s.view === 'hand') { s.view = 'report'; }
		}
		return s;
	}

	/* Results of the other device, which a new check would delete. */
	function other() {
		var s = saved();
		return s && s.device !== choice.device && Object.keys(s.r).length ? s : null;
	}

	function paint() {
		asking = false;
		U.status(statusEl, '', '');
		again.textContent = 'Start over';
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

	function ask(s) {
		asking = true;
		U.status(statusEl, 'You have saved results for a ' + NAMES[s.device] + '. Starting a new check deletes them.', '');
		startBtn.textContent = 'Delete and start';
		again.textContent = 'Keep my results';
		again.hidden = false;
	}

	again.addEventListener('click', function () {
		var s = asking && other();
		if (s) {
			choice.device = s.device;
			choice.mode = s.mode;
			paint();
			startBtn.focus();
			return;
		}
		try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ }
		paint();
		startBtn.focus();
	});

	startBtn.addEventListener('click', function (e) {
		if (startBtn.disabled) { return; }
		if (asking && e.detail > 1) { return; } // the second half of a double click is not an answer
		if (!asking && other()) { ask(other()); return; }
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
