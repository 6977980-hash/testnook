/* Device Check, touchpad or mouse: left click, right click and both scroll directions inside one box. The wheel is only held back until both directions were seen. */
(function () {
	'use strict';
	var T = window.TNCheck, el = T.el;
	var PARTS = [['left', 'Click'], ['right', 'Right click'], ['up', 'Scroll up'], ['down', 'Scroll down']];

	T.add('pointer', function (box, api) {
		var got = {}, chips = {};
		var pad = el('div', 'dc-pad');
		PARTS.forEach(function (p) { chips[p[0]] = el('span', 'dc-chip', p[1]); pad.appendChild(chips[p[0]]); });
		box.appendChild(pad);

		function detail() {
			var yes = [], no = [];
			PARTS.forEach(function (p) { (got[p[0]] ? yes : no).push(p[1].toLowerCase()); });
			return (yes.length ? 'Registered: ' + yes.join(', ') + '.' : 'Nothing registered.') + (yes.length && no.length ? ' Not seen: ' + no.join(', ') + '.' : '');
		}
		function hit(k) {
			if (got[k]) { return; }
			got[k] = true;
			chips[k].classList.add('is-done');
			api.info(detail());
			api.canPass(true);
			if (PARTS.every(function (p) { return got[p[0]]; })) {
				api.auto('passed', 'Click, right click and scrolling both ways registered.');
				api.status('Everything registered.', 'ok');
			} else {
				api.status(detail(), '');
			}
		}
		pad.addEventListener('pointerdown', function (e) {
			if (e.pointerType !== 'mouse') { return; } // a touch screen says nothing about the touchpad
			if (e.button === 2 || (e.button === 0 && e.ctrlKey)) { hit('right'); } else if (e.button === 0) { hit('left'); }
		});
		pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
		pad.addEventListener('wheel', function (e) {
			if (!e.deltaY || e.ctrlKey) { return; }
			if (!(got.up && got.down)) { e.preventDefault(); }
			hit(e.deltaY < 0 ? 'up' : 'down');
		}, { passive: false });
		api.info(detail());
		api.status('Move the pointer into the box to begin.', '');
	});
}());
