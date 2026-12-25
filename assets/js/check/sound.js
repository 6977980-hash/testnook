/* Device Check, speakers: a quiet tone on the left, right or both sides. Whether it was heard is always the visitor's answer. */
(function () {
	'use strict';
	var T = window.TNCheck;
	var SECONDS = 1.6;

	T.add('sound', function (box, api, step) {
		var AC = window.AudioContext || window.webkitAudioContext;
		var canPan = AC && 'createChannelMerger' in AC.prototype;
		if (!AC || !canPan) {
			api.auto('unsupported', 'This browser cannot play test tones.');
			api.status('This browser cannot play test tones.', 'bad');
			return;
		}
		var ctx = null, osc = null, timer = 0, turn = 0, played = {}, sides = [['left', 'Play left'], ['right', 'Play right']];
		var row = T.el('div', 'btn-row dc-center');
		sides.forEach(function (s) { row.appendChild(T.btn(s[1], 'btn-primary', function () { play(s[0]); })); });
		box.appendChild(row);
		api.info('Tones not played.');

		function quiet() {
			clearTimeout(timer);
			if (osc) { try { osc.stop(); } catch (e) { /* done */ } osc = null; }
			api.busy(false);
		}
		function play(side) {
			quiet();
			if (!ctx) { ctx = new AC(); }
			var go = function () {
				if (!api.alive() || !ctx) { return; }
				quiet();
				if (document.hidden) { api.status(T.HIDDEN, ''); return; }
				var t = ctx.currentTime, gain = ctx.createGain(), merge = ctx.createChannelMerger(2);
				osc = ctx.createOscillator();
				osc.type = 'triangle';
				osc.frequency.setValueAtTime(330, t);
				osc.frequency.linearRampToValueAtTime(660, t + SECONDS);
				gain.gain.setValueAtTime(0.0001, t);
				gain.gain.exponentialRampToValueAtTime(0.35, t + 0.05);
				gain.gain.setValueAtTime(0.35, t + SECONDS - 0.1);
				gain.gain.exponentialRampToValueAtTime(0.0001, t + SECONDS);
				osc.connect(gain);
				gain.connect(merge, 0, side === 'left' ? 0 : 1);
				merge.connect(ctx.destination);
				osc.start();
				osc.stop(t + SECONDS);
				api.busy(true);
				played[side] = true;
				api.status('Playing on the ' + side + '.', '');
				api.info(played.left && played.right ? 'Left and right tones played.' : 'Only the ' + side + ' tone was played.');
				api.canPass(!!(played.left && played.right));
				timer = setTimeout(function () {
					quiet();
					api.status(played.left && played.right ? (step.oneSpeaker ? 'Did you hear both tones clearly?' : 'Did you hear both tones clearly, each from its own side?') : 'Now play the other side.', '');
				}, SECONDS * 1000);
			};
			if (ctx.state === 'running') { go(); return; }
			// resume() can wait forever, for example with no sound output at all.
			var me = ++turn, failed = function () { if (me === turn) { turn++; api.status('The browser could not start the sound. Check that speakers or headphones are connected, then press the button again.', 'bad'); } };
			api.status('Starting the sound...', '');
			timer = setTimeout(failed, 3000);
			ctx.resume().then(function () { if (me === turn) { go(); } }, failed);
		}
		return function () {
			quiet();
			if (ctx) { ctx.close(); ctx = null; }
		};
	});
}());
