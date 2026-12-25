/* Device Check, microphone and camera. The runner opens and stops the streams; nothing is recorded, stored or sent. */
(function () {
	'use strict';
	var T = window.TNCheck, el = T.el;

	/* Passed once 0.3 s of sound was clearly louder than both -45 dB and the quietest moment so far, so steady noise does not count. */
	T.add('mic', function (box, api) {
		var AC = window.AudioContext || window.webkitAudioContext;
		var ctx = null, raf = 0;
		var meter = el('div', 'meter'), fill = el('span');
		meter.appendChild(fill);
		meter.setAttribute('aria-hidden', 'true');
		var go = T.btn('Start microphone', 'btn-primary', start);
		box.appendChild(go);
		box.appendChild(meter);
		api.info('Microphone not started.');

		function start() {
			if (go.disabled) { return; }
			if (!AC) { api.auto('unsupported', 'This browser cannot measure sound.'); api.status('This browser cannot measure sound.', 'bad'); return; }
			go.disabled = true;
			if (!ctx) { ctx = new AC(); }
			if (ctx.state !== 'running') { ctx.resume(); }
			api.status('Waiting for permission. Choose Allow in the browser message.', '');
			api.focus();
			api.stream({ audio: true }, 'microphone', listen, function () { go.disabled = false; api.focus(go); });
		}
		function listen(stream) {
			var an = ctx.createAnalyser(), track = stream.getAudioTracks()[0];
			an.fftSize = 2048;
			ctx.createMediaStreamSource(stream).connect(an);
			var buf = new Float32Array(an.fftSize), floor = 0, loud = 0, last = performance.now(), began = last, passed = false, hinted = false;
			go.hidden = true;
			api.info('No clear sound was measured.');
			api.status('Listening. Say a few words.', '');
			track.addEventListener('ended', function () { cancelAnimationFrame(raf); fill.style.width = '0'; go.hidden = go.disabled = false; api.status('The microphone was disconnected.', 'bad'); api.focus(go); });
			(function draw() {
				raf = requestAnimationFrame(draw);
				an.getFloatTimeDomainData(buf);
				var sum = 0, now = performance.now();
				for (var i = 0; i < buf.length; i++) { sum += buf[i] * buf[i]; }
				var rms = Math.sqrt(sum / buf.length), db = rms > 0 ? 20 * Math.log10(rms) : -100;
				fill.style.width = Math.max(0, Math.min(100, (db + 60) / 60 * 100)) + '%';
				if (now - began > 200) {
					floor = Math.min(floor, db);
					if (db > -45 && db > floor + 12) { loud += Math.min(100, now - last); }
				}
				last = now;
				if (!passed && loud >= 300) {
					passed = true;
					api.auto('passed', 'Sound reached the microphone.');
					api.canPass(true);
					api.status('Sound reached the microphone. To hear how it sounds, use the full mic test below.', 'ok');
				} else if (!passed && !hinted && now - began > 8000) {
					hinted = true;
					api.status(ctx.state !== 'running' ? 'The browser did not start its sound system. Reload the page and try again.' : track.muted || floor <= -99 && loud === 0 ? 'The browser gets silence. Check a mute key or switch and which microphone the browser uses.' : 'No clear voice yet. Speak closer, or choose Problem if it stays like this.', 'bad');
				}
			}());
		}
		return function () {
			cancelAnimationFrame(raf);
			if (ctx) { ctx.close(); ctx = null; }
		};
	});

	/* Passed when frames keep arriving and the picture is not blank; how it looks is for the visitor to judge. */
	T.add('camera', function (box, api, step) {
		var timer = 0, what = step.facing === 'environment' ? 'back camera' : step.facing ? 'front camera' : 'camera';
		var video = el('video', 'dc-video' + (step.facing === 'environment' ? '' : ' is-mirrored'));
		video.muted = true;
		video.playsInline = true;
		video.setAttribute('playsinline', '');
		video.setAttribute('aria-label', 'Live picture from the ' + what);
		video.hidden = true;
		var go = T.btn('Start ' + what, 'btn-primary', start);
		box.appendChild(go);
		box.appendChild(video);
		api.info('Camera not started.');

		function start() {
			if (go.disabled) { return; }
			go.disabled = true;
			api.status('Waiting for permission. Choose Allow in the browser message.', '');
			api.focus();
			var v = { width: { ideal: 1280 }, height: { ideal: 720 } };
			if (step.facing) { v.facingMode = step.facing === 'environment' ? { exact: 'environment' } : 'user'; }
			api.stream({ video: v }, what, watch, function () { go.disabled = false; api.focus(go); });
		}
		function watch(stream) {
			var track = stream.getVideoTracks()[0], set = track.getSettings ? track.getSettings() : {};
			if (step.facing && set.facingMode === (step.facing === 'user' ? 'environment' : 'user')) {
				track.stop();
				api.busy(false);
				go.disabled = false;
				api.auto('none', 'The browser offered no ' + what + '.');
				api.status('The browser offered no ' + what + '.', 'bad');
				api.focus(go);
				return;
			}
			var side = step.facing && !set.facingMode ? ' The browser did not say which camera this is. Check that the picture comes from the ' + (step.facing === 'user' ? 'front' : 'back') + '.' : '';
			var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), moved = 0, lastTime = -1, began = performance.now(), passed = false;
			c.width = 32;
			c.height = 24;
			go.hidden = true;
			video.hidden = false;
			video.srcObject = stream;
			var p = video.play();
			if (p && p.catch) { p.catch(function () { /* the check below reports it */ }); }
			api.info('The camera started but sent no picture.');
			api.status('Starting the picture...', '');
			track.addEventListener('ended', function () { clearInterval(timer); video.hidden = true; go.hidden = go.disabled = false; api.status('The camera was disconnected or taken by another app.', 'bad'); api.focus(go); });
			timer = setInterval(function () {
				var w = video.videoWidth, h = video.videoHeight;
				if (w && video.currentTime !== lastTime) { lastTime = video.currentTime; moved++; }
				if (moved >= 3 && !passed) {
					g.drawImage(video, 0, 0, 32, 24);
					var d = g.getImageData(0, 0, 32, 24).data, lo = 255, hi = 0;
					for (var i = 0; i < d.length; i += 4) { var y = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; lo = Math.min(lo, y); hi = Math.max(hi, y); }
					if (hi - lo > 12) {
						passed = true;
						api.canPass(true);
						api.auto('passed', 'Live picture, ' + w + ' x ' + h + '.' + side);
						api.status('Live picture, ' + w + ' x ' + h + '.' + side + ' If it looks blurry, stained or has the wrong colors, choose Problem.', 'ok');
					} else {
						api.info('Video arrived, but the picture was blank.');
						api.status('The picture is blank. Open the privacy shutter, uncover the lens or turn on a light.', 'bad');
					}
				} else if (moved < 3 && performance.now() - began > 6000) {
					api.status('The camera started but sends no picture. Close other apps that use it, or choose Problem.', 'bad');
				}
			}, 250);
		}
		return function () {
			clearInterval(timer);
			video.srcObject = null;
		};
	});
}());
