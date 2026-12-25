/* Device Check, touchpad or mouse: left click, right click and both scroll directions inside one box. The wheel is only held back until both directions were seen. */
(function () {
	'use strict';
	var T = window.TNCheck, el = T.el;
	var MAC = /Mac/.test(navigator.platform || '');
	var PARTS = [['left', 'Click'], ['right', 'Right click'], ['up', 'Scroll up'], ['down', 'Scroll down']];

	T.add('pointer', function (box, api) {
		var got = {}, chips = {}, ctrlOnly = false;
		var pad = el('div', 'dc-pad');
		PARTS.forEach(function (p) { chips[p[0]] = el('span', 'dc-chip', p[1]); pad.appendChild(chips[p[0]]); });
		box.appendChild(pad);

		/* Ctrl + click is a right click on a Mac only, and says nothing about the two-finger or right button click. */
		function name(p) { return p[0] === 'right' && got.right && ctrlOnly ? 'right click (as Ctrl + click)' : p[1].toLowerCase(); }
		function detail() {
			var yes = [], no = [];
			PARTS.forEach(function (p) { (got[p[0]] ? yes : no).push(name(p)); });
			return (yes.length ? 'Registered: ' + yes.join(', ') + '.' : 'Nothing registered.') + (yes.length && no.length ? ' Not seen: ' + no.join(', ') + '.' : '');
		}
		function hit(k, ctrl) {
			if (got[k] && !(k === 'right' && ctrlOnly && !ctrl)) { return; }
			if (k === 'right') { ctrlOnly = !!ctrl; }
			got[k] = true;
			chips[k].classList.add('is-done');
			var all = PARTS.every(function (p) { return got[p[0]]; });
			api.info(detail(), !all);
			api.canPass(true);
			if (all) {
				api.auto('passed', 'Click, ' + name(PARTS[1]) + ' and scrolling both ways registered.');
				api.status('Everything registered.', 'ok');
			} else {
				api.status(detail(), '');
			}
		}
		pad.addEventListener('pointerdown', function (e) {
			if (e.pointerType !== 'mouse') { return; } // a touch screen says nothing about the touchpad
			var ctrl = MAC && e.ctrlKey;
			if (e.button === 2 || (e.button === 0 && ctrl)) { hit('right', ctrl); } else if (e.button === 0) { hit('left'); }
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
