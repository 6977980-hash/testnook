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
			var w = 0, h = 0, cols = 0, rows = 0, total = 0, done = 0, unsure = 0, cells = [], last = {}, timer = 0, restarted = false;

			function build(nw, nh) {
				w = nw;
				h = nh;
				var size = Math.min(w, h) > 600 ? 64 : 48;
				cols = Math.max(5, Math.round(w / size));
				rows = Math.max(5, Math.round(h / size));
				total = cols * rows;
				done = unsure = 0;
				last = {};
				clearTimeout(timer);
				cells.forEach(function (c) { c.remove(); });
				cells = [];
				layer.style.gridTemplate = 'repeat(' + rows + ', 1fr) / repeat(' + cols + ', 1fr)';
				for (var i = 0; i < total; i++) { cells.push(layer.insertBefore(el('i'), pill)); }
			}
			pill.appendChild(left);
			pill.appendChild(T.btn('Stop', 'btn-sm', function () { close(); }));
			layer.appendChild(pill);
			build(window.innerWidth, window.innerHeight);

			function report() {
				return done + ' of ' + total + ' squares responded.' + (unsure ? ' ' + unsure + (unsure === 1 ? ' was' : ' were') + ' crossed too fast to be sure.' : '');
			}
			/* Turned or resized: the squares now lie over other parts of the glass, so earlier marks mean nothing. */
			function resized() {
				var r = layer.getBoundingClientRect();
				if (!r.width || (Math.abs(r.width - w) < 24 && Math.abs(r.height - h) < 24)) { return; }
				var had = done + unsure > 0;
				build(r.width, r.height);
				pill.classList.remove('is-faded');
				if (had) {
					restarted = true;
					left.textContent = 'The screen turned or changed size. Start again.';
					api.info('Not run.');
				}
			}
			/* Position in squares; the grid lines are at whole numbers. */
			function at(x, y) {
				var r = layer.getBoundingClientRect();
				return { x: (x - r.left) / r.width * cols, y: (y - r.top) / r.height * rows };
			}
			/* sure: the screen reported a touch in this square. Otherwise the finger only jumped over it. */
			function mark(p, sure) {
				var cx = Math.floor(p.x), cy = Math.floor(p.y);
				if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) { return; }
				var c = cells[cy * cols + cx];
				if (c.className === 'is-done' || (!sure && c.className)) { return; }
				if (c.className) { unsure--; }
				c.className = sure ? 'is-done' : 'is-unsure';
				if (sure) { done++; } else { unsure++; }
				left.textContent = total - done + ' left' + (unsure ? '. Go over striped squares again slowly.' : '');
				api.info(report(), done < total);
				if (done === total) { timer = setTimeout(function () { close(); }, 400); }
			}
			/* A jump of more than one square may have crossed a dead spot, so the squares under it have to be touched again. */
			function trace(id, x, y) {
				var a = last[id], b = at(x, y);
				if (!a) { return; }
				var far = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
				mark(b, true);
				if (far > 1) {
					for (var n = Math.ceil(far * 4), s = 1; s < n; s++) { mark({ x: a.x + (b.x - a.x) * s / n, y: a.y + (b.y - a.y) * s / n }, false); }
				}
				last[id] = b;
			}
			layer.addEventListener('pointerdown', function (e) {
				if (e.pointerType === 'mouse' || pill.contains(e.target)) { return; }
				e.preventDefault();
				try { layer.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
				last[e.pointerId] = at(e.clientX, e.clientY);
				pill.classList.add('is-faded'); // the squares under it can be reached by dragging through
				mark(last[e.pointerId], true);
			});
			layer.addEventListener('pointermove', function (e) {
				var l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
				// The finger's number comes from the main event: Safari on iOS 18.2 gives the coalesced ones a wrong pointerId.
				(l.length ? l : [e]).forEach(function (c) { trace(e.pointerId, c.clientX, c.clientY); });
			});
			['pointerup', 'pointercancel'].forEach(function (ev) {
				layer.addEventListener(ev, function (e) { delete last[e.pointerId]; if (!Object.keys(last).length) { pill.classList.remove('is-faded'); } });
			});
			layer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
			layer.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

			var watcher = window.ResizeObserver ? new ResizeObserver(resized) : null;
			if (!watcher) { window.addEventListener('resize', resized); }

			var close = api.overlay(layer, function () {
				if (watcher) { watcher.disconnect(); } else { window.removeEventListener('resize', resized); }
				clearTimeout(timer);
				var text = report();
				if (done === total) {
					api.auto('passed', 'All ' + total + ' squares responded.');
					api.status('All ' + total + ' squares responded.', 'ok');
				} else {
					api.status(text + ' If the empty ones did not react to your finger, choose Problem.' + (restarted ? ' The grid started again when the screen turned or changed size.' : ''), '');
				}
				if (done < total) { api.info(text, done > 0); }
				api.canPass(done > 0);
			});
			if (watcher) { watcher.observe(layer); }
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
