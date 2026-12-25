/* Device Check, touch screen: a full-screen grid that maps dead zones, and a multi-touch counter. Only fingers and pens count, not a mouse. */
(function () {
	'use strict';
	var T = window.TNCheck, el = T.el, U = window.TNUtil;

	function noTouch(api) {
		if (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) { return false; }
		api.auto('unsupported', 'The browser reports no touch screen on this device.');
		api.status('The browser reports no touch screen on this device. Skip this check.', '');
		return true;
	}

	T.add('touch', function (box, api) {
		if (noTouch(api)) { return; }
		box.appendChild(T.btn('Start touch check', 'btn-primary', start));
		api.info('Not run.');

		function start() {
			var layer = el('div', 'dc-grid'), pill = el('div', 'dc-pill'), left = el('span', '', 'Cover every square');
			var w = window.innerWidth, h = window.innerHeight, size = Math.min(w, h) > 600 ? 64 : 48;
			var cols = Math.max(5, Math.round(w / size)), rows = Math.max(5, Math.round(h / size)), total = cols * rows, done = 0, cells = [], last = {};
			layer.style.gridTemplate = 'repeat(' + rows + ', 1fr) / repeat(' + cols + ', 1fr)';
			for (var i = 0; i < total; i++) { cells.push(layer.appendChild(el('i'))); }
			pill.appendChild(left);
			pill.appendChild(T.btn('Stop', 'btn-sm', function () { close(); }));
			layer.appendChild(pill);

			function mark(x, y) {
				var r = layer.getBoundingClientRect();
				var cx = Math.floor((x - r.left) / r.width * cols), cy = Math.floor((y - r.top) / r.height * rows);
				if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) { return; }
				var c = cells[cy * cols + cx];
				if (c.className) { return; }
				c.className = 'is-done';
				done++;
				left.textContent = total - done + ' left';
				if (done === total) { setTimeout(function () { close(); }, 400); }
			}
			function trace(e) {
				var p = last[e.pointerId];
				if (!p) { return; }
				var n = Math.max(1, Math.ceil(Math.hypot(e.clientX - p.x, e.clientY - p.y) / (size / 3)));
				for (var s = 1; s <= n; s++) { mark(p.x + (e.clientX - p.x) * s / n, p.y + (e.clientY - p.y) * s / n); }
				p.x = e.clientX;
				p.y = e.clientY;
			}
			layer.addEventListener('pointerdown', function (e) {
				if (e.pointerType === 'mouse' || pill.contains(e.target)) { return; }
				e.preventDefault();
				try { layer.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
				last[e.pointerId] = { x: e.clientX, y: e.clientY };
				pill.classList.add('is-faded'); // the squares under it can be reached by dragging through
				mark(e.clientX, e.clientY);
			});
			layer.addEventListener('pointermove', function (e) {
				var l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
				(l.length ? l : [e]).forEach(trace);
			});
			['pointerup', 'pointercancel'].forEach(function (ev) {
				layer.addEventListener(ev, function (e) { delete last[e.pointerId]; if (!Object.keys(last).length) { pill.classList.remove('is-faded'); } });
			});
			layer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
			layer.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

			var close = api.overlay(layer, function () {
				var text = done + ' of ' + total + ' squares responded.';
				if (done === total) {
					api.auto('passed', 'All ' + total + ' squares responded.');
					api.status('All ' + total + ' squares responded.', 'ok');
				} else {
					api.status(text + ' If the empty ones did not react to your finger, choose Problem.', '');
				}
				api.info(done === total ? 'All ' + total + ' squares responded.' : text);
				api.canPass(done > 0);
			});
		}
	});

	T.add('multi', function (box, api) {
		if (noTouch(api)) { return; }
		var pad = el('div', 'dc-pad dc-multi'), num = el('strong', '', '0'), max = 0, down = {};
		pad.appendChild(num);
		pad.appendChild(el('span', '', 'fingers at once'));
		box.appendChild(pad);
		api.info('No second finger was seen.');
		function count() {
			var n = Object.keys(down).length;
			num.textContent = n;
			if (n > max) {
				max = n;
				api.info('Up to ' + max + (max === 1 ? ' finger' : ' fingers') + ' at once.');
				if (max > 1) {
					api.auto('passed', max + ' fingers registered at once.');
					api.status(max + ' fingers registered at once.', 'ok');
				} else {
					api.canPass(false);
					api.status('One finger. Add a second one.', '');
				}
			}
			if (max > 1) { api.canPass(true); }
		}
		pad.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') { return; } e.preventDefault(); down[e.pointerId] = 1; count(); });
		['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { pad.addEventListener(ev, function (e) { delete down[e.pointerId]; num.textContent = Object.keys(down).length; }); });
		pad.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
		pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
		api.status(U.isTouch() ? 'Waiting for your fingers.' : '', '');
	});
}());
