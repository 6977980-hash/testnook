/* Device Check, screen: six plain colors, changed only by the visitor and at most 2.5 times a second, so it can never flash. */
(function () {
	'use strict';
	var T = window.TNCheck, el = T.el;
	var COLORS = [['White', '#fff'], ['Black', '#000'], ['Red', '#f00'], ['Green', '#0f0'], ['Blue', '#00f'], ['Gray', '#808080']];
	var MIN_MS = 400;

	T.add('screen', function (box, api) {
		var seen = {};
		box.appendChild(T.btn('Show colors', 'btn-primary', start));
		api.info('Colors not viewed.');

		function start() {
			var i = 0, changed = 0;
			var layer = el('div', 'dc-colors'), bar = el('div', 'dc-pill'), name = el('span');
			layer.setAttribute('role', 'group');
			layer.setAttribute('aria-label', 'Screen colors. Tap or press the right arrow for the next color, Escape to stop.');
			name.setAttribute('role', 'status');
			bar.appendChild(name);
			bar.appendChild(T.btn('Next', 'btn-sm', function (e) { e.stopPropagation(); go(1); }));
			bar.appendChild(T.btn('Stop', 'btn-sm', function (e) { e.stopPropagation(); close(); }));
			layer.appendChild(bar);
			function paint() {
				seen[i] = true;
				changed = performance.now();
				layer.style.backgroundColor = COLORS[i][1];
				bar.classList.toggle('is-top', i % 2 === 1); // moves away, so no part of the screen stays covered
				name.textContent = COLORS[i][0] + ', ' + (i + 1) + ' of ' + COLORS.length;
			}
			function go(step) {
				if (performance.now() - changed < MIN_MS || i + step < 0) { return; }
				i += step;
				if (i >= COLORS.length) { close(); return; }
				paint();
			}
			layer.addEventListener('click', function () { go(1); });
			layer.addEventListener('keydown', function (e) {
				if (e.repeat) { return; }
				if (e.key === 'ArrowLeft') { go(-1); } else if (e.key === 'ArrowRight' || (e.target === layer && (e.key === ' ' || e.key === 'Enter'))) { e.preventDefault(); go(1); }
			});
			paint();
			var close = api.overlay(layer, function () {
				var n = Object.keys(seen).length;
				api.info(n + ' of ' + COLORS.length + ' colors viewed.');
				api.canPass(n === COLORS.length);
				api.status(n === COLORS.length ? 'Did every color look clean and even?' : n + ' of ' + COLORS.length + ' colors viewed. Look at all of them before you choose Looks fine.', '');
			});
		}
	});
}());
