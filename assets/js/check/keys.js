/* Device Check, keyboard: a compact board of the 46 keys every laptop keyboard has, matched by physical position (event.code). Tab is never captured, so focus can always leave. */
(function () {
	'use strict';
	var T = window.TNCheck, el = T.el;
	var ROWS = [
		['Digit1:1', 'Digit2:2', 'Digit3:3', 'Digit4:4', 'Digit5:5', 'Digit6:6', 'Digit7:7', 'Digit8:8', 'Digit9:9', 'Digit0:0', 'Backspace:Bksp:1.6'],
		['KeyQ:Q', 'KeyW:W', 'KeyE:E', 'KeyR:R', 'KeyT:T', 'KeyY:Y', 'KeyU:U', 'KeyI:I', 'KeyO:O', 'KeyP:P'],
		['KeyA:A', 'KeyS:S', 'KeyD:D', 'KeyF:F', 'KeyG:G', 'KeyH:H', 'KeyJ:J', 'KeyK:K', 'KeyL:L', 'Enter:Enter:1.6'],
		['ShiftLeft:Shift:1.6', 'KeyZ:Z', 'KeyX:X', 'KeyC:C', 'KeyV:V', 'KeyB:B', 'KeyN:N', 'KeyM:M', 'Comma:,', 'Period:.'],
		['Space:Space:5', 'ArrowLeft:\u2190', 'ArrowUp:\u2191', 'ArrowDown:\u2193', 'ArrowRight:\u2192']
	];

	T.add('keys', function (box, api) {
		var keys = {}, order = [], done = 0, other = 0, seen = {};
		var board = el('div', 'dc-board');
		board.tabIndex = 0;
		board.setAttribute('role', 'group');
		board.setAttribute('aria-label', 'Keyboard area. Press each key once. Tab leaves this area.');
		ROWS.forEach(function (row) {
			var r = el('div', 'dc-keys');
			row.forEach(function (k) {
				var p = k.split(':'), n = el('span', 'dc-key', p[1]);
				if (p[2]) { n.style.flexGrow = p[2]; }
				keys[p[0]] = { n: n, label: p[1], ok: false };
				order.push(p[0]);
				r.appendChild(n);
			});
			board.appendChild(r);
		});
		box.appendChild(board);

		function missing() { return order.filter(function (c) { return !keys[c].ok; }).map(function (c) { return keys[c].label; }); }
		function detail() {
			var m = missing();
			if (!m.length) { return 'All ' + order.length + ' main keys registered.'; }
			return done + ' of ' + order.length + ' main keys registered.' + (done ? ' Not seen: ' + (m.length > 12 ? m.slice(0, 12).join(' ') + ' and ' + (m.length - 12) + ' more' : m.join(' ')) + '.' : '');
		}
		function down(e) {
			if (e.target !== document.body && !box.parentNode.contains(e.target)) { return; } // typing elsewhere on the page
			var onBoard = e.target === board;
			if (!onBoard && e.target.closest && e.target.closest('button, a') && /^(Enter|Space|NumpadEnter)$/.test(e.code)) { return; } // these press the focused button
			if (e.ctrlKey || e.metaKey || !e.code || e.code === 'Unidentified') { return; }
			// Keep Space, arrows, Backspace and quick find quiet inside the board. Tab, Escape and the F keys stay with the browser.
			if (onBoard && !e.altKey && !/^(Tab|Escape|F\d+)$/.test(e.code)) { e.preventDefault(); }
			if (e.repeat) { return; }
			var k = keys[e.code];
			if (!k) {
				if (!seen[e.code]) { seen[e.code] = 1; other++; }
				api.status((e.key && e.key.length > 1 ? e.key : 'Key "' + e.key + '"') + ' works too. ' + detail(), '');
			} else if (!k.ok) {
				k.ok = true;
				done++;
				if (e.key && e.key.length === 1 && e.key !== ' ' && !e.shiftKey && !e.altKey) { k.label = k.n.textContent = e.key.toUpperCase(); } // the label of this layout, e.g. AZERTY
				k.n.classList.add('is-done');
				if (done === order.length) {
					api.auto('passed', detail());
					api.status(detail() + ' Function keys and other special keys are not part of this check.', 'ok');
				} else {
					api.status(done + ' of ' + order.length + ' keys', '');
				}
			}
			api.info(detail(), done > 0 && done < order.length);
			api.canPass(done > 0);
		}
		document.addEventListener('keydown', down);
		api.info(detail());
		api.status('Waiting for the first key.', '');
		board.focus({ preventScroll: true });
		return function () { document.removeEventListener('keydown', down); };
	});
}());
