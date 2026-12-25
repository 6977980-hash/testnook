/*
 * Device Check: steps, results and report. Loaded by start.js after Start.
 *
 * A check module (keys, pointer, touch, screen, sound, media) registers with
 *   TNCheck.add('<kind>', function (box, api, step) { ...; return stop; })
 * It draws into box and is stopped by the runner when the visitor leaves the
 * step. api:
 *   auto(status, detail)  a result the browser measured or ran into
 *   info(detail, part)    the detail saved if the visitor answers now; part = true
 *                         when only some of it was tried (saved as Partly tested)
 *   canPass(bool)         turns the "Looks fine" button on
 *   status(text, type)    the live status line
 *   stream(constraints, what, ok, fail)  camera / microphone; the runner stops
 *                         every stream, also one that arrives after leaving
 *   overlay(el, onClose)  full-screen layer; returns its close function
 *   busy(bool)            true while sound plays, so a hidden page stops it
 *   focus(node)           moves the focus to node, or to the status line, if it
 *                         would otherwise be lost with a hidden or disabled button
 *
 * Results live in sessionStorage only. Nothing here calls the network except
 * loading the module files.
 */
(function () {
	'use strict';
	var U = window.TNUtil;
	var root = document.getElementById('device-check');
	var setup = U.$('[data-dc-setup]', root), box = U.$('[data-dc-run]', root);
	var src = JSON.parse(root.getAttribute('data-src'));
	var KEY = 'tn-check';

	var STATUS = {
		passed: ['Passed (measured)', 'ok'],
		fine: ['Looks fine (you checked)', 'ok'],
		partial: ['Partly tested', 'warn'],
		problem: ['Problem', 'bad'],
		blocked: ['Permission blocked', 'warn'],
		unsupported: ['Not supported', 'warn'],
		none: ['Not tested', ''],
		na: ['Not on this device', '']
	};
	/* Results somebody measured or judged: a retest that could not run never replaces them. */
	var REAL = { passed: 1, fine: 1, partial: 1, problem: 1 };
	var HIDDEN = 'Stopped because the page was hidden. Start it again when you are ready.';
	var DEVICE = { pc: 'Laptop or PC', phone: 'Phone or tablet' };

	/* [slug, link text]: tool = the full test, fix = a guide for when it fails. */
	var STEPS = {
		pc: [
			{ id: 'keys', kind: 'keys', name: 'Keyboard', how: 'Press each key once. It turns green when the browser receives it. Press Tab to leave the keyboard area.', tool: ['keyboard-tester', 'Keyboard tester'], fix: ['keyboard-key-not-working', 'Fix a key that does not work'] },
			{ id: 'pointer', kind: 'pointer', name: 'Touchpad or mouse', how: 'In the box, click, right click (two fingers on most touchpads) and scroll both ways.', tool: ['mouse-tester', 'Mouse tester'] },
			{ id: 'screen', kind: 'screen', name: 'Screen', how: 'Six plain colors fill the screen, one at a time. Look for dots, lines, stains or uneven patches. You change the color; nothing flashes by itself.', tool: ['monitor-check', 'Guided monitor check'], fix: ['dead-pixel-vs-stuck-pixel', 'Dead or stuck pixel?'] },
			{ id: 'sound', kind: 'sound', na: true, name: 'Speakers', how: 'Play each side at a normal volume. The left tone should come from the left, the right tone from the right, both without buzzing.', tool: ['sound-test', 'Sound test'] },
			{ id: 'mic', kind: 'mic', name: 'Microphone', how: 'Start the microphone and speak for a few seconds. The sound is measured on this device and never recorded.', tool: ['mic-test', 'Mic test'], fix: ['microphone-not-working', 'Fix a microphone that does not work'] },
			{ id: 'camera', kind: 'camera', na: true, name: 'Webcam', how: 'Start the camera and look at the picture. It is shown only to you.', tool: ['webcam-test', 'Webcam test'], fix: ['webcam-not-working', 'Fix a webcam that does not work'] }
		],
		phone: [
			{ id: 'touch', kind: 'touch', name: 'Touch screen', how: 'Drag one finger over the whole screen until every square is green. Go over striped squares again slowly. Squares that stay empty point to a dead zone; a spot smaller than a square can be missed.', tool: ['touch-screen-test', 'Touch screen test'] },
			{ id: 'multi', kind: 'multi', name: 'Multi-touch', how: 'Put two or more fingers in the box at the same time.', tool: ['touch-screen-test', 'Touch screen test'] },
			{ id: 'screen', kind: 'screen', name: 'Screen', how: 'Six plain colors fill the screen, one at a time. Look for dots, lines, stains or ghost images. You change the color; nothing flashes by itself.', tool: ['dead-pixel-test', 'Dead pixel test'], fix: ['dead-pixel-vs-stuck-pixel', 'Dead or stuck pixel?'] },
			{ id: 'sound', kind: 'sound', oneSpeaker: true, name: 'Speaker', how: 'Turn the volume up and silent mode off, then play the tones. They should be clear, without crackling.', tool: ['sound-test', 'Sound test'], fix: ['how-to-clean-phone-speaker', 'Clean a phone speaker'] },
			{ id: 'mic', kind: 'mic', name: 'Microphone', how: 'Start the microphone and speak for a few seconds. The sound is measured on this device and never recorded.', tool: ['mic-test', 'Mic test'], fix: ['microphone-not-working', 'Fix a microphone that does not work'] },
			{ id: 'front', kind: 'camera', facing: 'user', na: true, name: 'Front camera', how: 'Start the front camera and look at the picture. It is shown only to you.', tool: ['camera-test', 'Camera test'] },
			{ id: 'back', kind: 'camera', facing: 'environment', na: true, name: 'Back camera', how: 'Start the back camera and point it at something with detail. The picture is shown only to you.', tool: ['camera-test', 'Camera test'] }
		]
	};

	/* Used mode: things no browser can check, answered by hand. */
	var LIST = {
		pc: [
			{ id: 'h-battery', name: 'Battery wear', how: 'Windows: run powercfg /batteryreport in Command Prompt and compare full charge capacity with design capacity. Mac: System Settings > Battery > Battery Health.', tool: ['battery-health-explained', 'What the battery numbers mean'] },
			{ id: 'h-drive', name: 'Drive health', how: 'Windows 11: Settings > System > Storage > Advanced storage settings > Disks & volumes, then the drive\'s Properties (NVMe drives only). Mac: Disk Utility > select the disk > Info > S.M.A.R.T. status.' },
			{ id: 'h-lock', name: 'Accounts and locks', how: 'The seller signs out and resets it in front of you, and it starts as new. No firmware (BIOS) password, no Activation Lock, no company or school management.' },
			{ id: 'h-ports', name: 'Ports and charging', how: 'Plug something into every port and wiggle it gently. Charging should start at once and not cut out.' },
			{ id: 'h-body', name: 'Hinge and case', how: 'Open and close the lid slowly: no cracking, no flicker, no wobble. A bulging base or lifted touchpad can mean a swollen battery.' }
		],
		phone: [
			{ id: 'h-battery', name: 'Battery health', how: 'iPhone: Settings > Battery > Battery Health. Android: look in Settings > Battery or the maker\'s device care app; not every phone shows it.', tool: ['battery-health-explained', 'What the battery numbers mean'] },
			{ id: 'h-lock', name: 'Accounts and locks', how: 'The seller signs out of iCloud or Google and resets it in front of you. Dial *#06# and compare the IMEI with the box. Try your own SIM to check for a carrier lock.', tool: ['how-to-test-a-used-phone', 'Used phone checklist'] },
			{ id: 'h-ports', name: 'Buttons, port and charging', how: 'Press every button and flip every switch. Plug in a charger: it should sit firmly and start charging at once.' },
			{ id: 'h-body', name: 'Body and screen edges', how: 'Look along the edges in good light. A lifted screen or a bulging back can mean a swollen battery.' }
		]
	};

	var CANNOT = {
		pc: 'A browser cannot check battery wear, drive health, memory, heat and fan noise, ports, hinges or liquid damage.',
		phone: 'A browser cannot check battery wear, water resistance, call quality, buttons, the charging port, fingerprint or face unlock, or liquid damage.'
	};

	var T = window.TNCheck = { mods: {}, HIDDEN: HIDDEN, add: function (kind, fn) { T.mods[kind] = fn; } };
	var st = null, onClose = null, run = null, loading = {};

	function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode */ } }

	function el(tag, cls, text) {
		var n = document.createElement(tag);
		if (cls) { n.className = cls; }
		if (text !== undefined) { n.textContent = text; }
		return n;
	}
	function btn(text, cls, fn) {
		var b = el('button', 'btn ' + (cls || ''), text);
		b.type = 'button';
		b.addEventListener('click', fn);
		return b;
	}
	function link(pair) {
		var a = el('a', '', pair[1]);
		a.href = '/' + pair[0] + '/';
		a.target = '_blank'; // keeps the check open
		a.rel = 'noopener';
		a.appendChild(el('span', 'visually-hidden', ' (opens in a new tab)'));
		return a;
	}
	T.el = el;
	T.btn = btn;

	function steps() { return STEPS[st.device]; }
	function list() { return st.mode === 'used' ? LIST[st.device] : []; }

	/* ---------- Leaving a step: stop everything it started ---------- */
	function leave() {
		if (!run) { return; }
		var r = run;
		run = null;
		r.keep();
		if (r.closeOverlay) { r.closeOverlay(); }
		if (r.stop) { try { r.stop(); } catch (e) { /* already stopped */ } }
		r.streams.forEach(stopStream);
	}
	function stopStream(s) { s.getTracks().forEach(function (t) { t.stop(); }); }

	function load(kind, ok, bad) {
		var file = { multi: 'touch', mic: 'media', camera: 'media' }[kind] || kind;
		if (T.mods[kind]) { ok(); return; }
		var s = loading[file];
		if (!s) {
			s = loading[file] = document.createElement('script');
			s.src = src[file];
			document.head.appendChild(s);
		}
		s.addEventListener('load', ok);
		s.addEventListener('error', function () { delete loading[file]; s.remove(); bad(); });
	}

	/* note: why a later retest could not run; the earlier result stays. */
	function record(id, s, d, note) {
		st.r[id] = { s: s, d: d || '' };
		if (note) { st.r[id].n = note; }
		st.t = Date.now();
		save();
	}

	/* ---------- One step ---------- */
	function show(i, message, moveFocus) {
		leave();
		var step = steps()[i], prev = st.r[step.id], single = !!st.single;
		st.view = 'step';
		st.i = i;
		save();

		var me = run = { streams: [], stop: null, closeOverlay: null, busy: false, keep: keep };
		var alive = function () { return run === me; };
		var detail = '', part = false, answered = false;

		box.innerHTML = '';
		var head = el('div', 'dc-head'), title = el('h3', 'dc-title', step.name);
		title.tabIndex = -1;
		head.appendChild(el('p', 'dc-count', single ? 'One check' : 'Check ' + (i + 1) + ' of ' + steps().length));
		head.appendChild(title);
		var bar = el('div', 'dc-progress');
		steps().forEach(function (s, n) { bar.appendChild(el('i', (st.r[s.id] ? 'is-done' : '') + (n === i ? ' is-now' : ''))); });
		bar.setAttribute('aria-hidden', 'true');
		var stage = el('div', 'dc-stage');
		var status = el('p', 'tool-status');
		status.setAttribute('role', 'status');
		status.tabIndex = -1;
		var fine = btn('Looks fine', '', function () { answer('fine'); });
		var bad = btn('Problem', 'btn-danger', function () { answer('problem'); });
		var next = btn('', '', function () { forward(); });
		fine.disabled = true;

		var foot = el('div', 'btn-row dc-foot');
		if (!single) { foot.appendChild(btn('Back', '', function () { if (i) { show(i - 1, '', true); } else { close(); } })); }
		[fine, bad, next].forEach(function (b) { foot.appendChild(b); });
		var side = el('p', 'dc-side');
		side.appendChild(link(step.tool));
		if (step.na) { sideButton(STATUS.na[0], function () { answer('na'); }); }
		if (!single) { sideButton('Stop here and see the report', function () { report(true); }); }
		[head, bar, el('p', 'dc-how', step.how), stage, status, foot, side].forEach(function (n) { box.appendChild(n); });

		function sideButton(text, fn) {
			var b = el('button', 'link-btn', text);
			b.type = 'button';
			b.addEventListener('click', fn);
			side.appendChild(document.createTextNode(' \u00b7 '));
			side.appendChild(b);
		}
		function answer(s) {
			answered = true;
			if (s === 'fine' && part) {
				record(step.id, 'partial', detail + ' You saw no problem in the part you tested.');
			} else {
				record(step.id, s, s === 'na' ? '' : detail);
			}
			forward();
		}
		/* Leaving without an answer: what was tried so far is still worth a line, but never replaces a full result. */
		function keep() {
			var r = st.r[step.id];
			if (part && !answered && !(r && REAL[r.s] && r.s !== 'partial')) { record(step.id, 'partial', detail); }
		}
		function forward() {
			if (single || i === steps().length - 1) { if (!single && list().length) { hand(true); } else { report(true); } } else { show(i + 1, '', true); }
		}
		function paintNext() {
			var r = st.r[step.id];
			next.textContent = !r ? 'Skip' : single ? 'Back to the report' : 'Next';
			next.classList.toggle('btn-primary', !!r && r.s === 'passed');
		}

		var api = {
			alive: alive,
			status: function (t, type) { if (alive()) { U.status(status, t, type); } },
			info: function (d, p) { detail = d; part = !!p; },
			canPass: function (on) { if (alive()) { fine.disabled = !on; } },
			busy: function (on) { me.busy = on; },
			focus: function (node) {
				var a = document.activeElement;
				if (alive() && (!a || a === document.body || a === status || stage.contains(a))) { (node || status).focus({ preventScroll: true }); }
			},
			auto: function (s, d) {
				if (!alive()) { return; }
				var r = st.r[step.id];
				if (s === 'passed') { detail = d; part = false; }
				if (s !== 'passed' && r && REAL[r.s]) { record(step.id, r.s, r.d, d); } else { record(step.id, s, d); }
				bar.children[i].classList.add('is-done');
				paintNext();
			},
			stream: function (constraints, what, ok, fail) {
				var md = navigator.mediaDevices;
				if (!md || !md.getUserMedia) {
					api.auto('unsupported', 'This browser gives web pages no access to the ' + what + '.');
					api.status('This browser gives web pages no access to the ' + what + '.', 'bad');
					fail();
					return;
				}
				md.getUserMedia(constraints).then(function (s) {
					if (!alive()) { stopStream(s); return; }
					if (document.hidden) { stopStream(s); restart(); return; }
					me.streams.push(s);
					me.busy = true;
					ok(s);
				}).catch(function (err) {
					if (!alive()) { return; }
					var name = err && err.name;
					if (name === 'NotAllowedError' || name === 'SecurityError') {
						api.auto('blocked', 'The browser had no permission to use the ' + what + '. This is not a fault.');
					} else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
						api.auto('none', 'The browser found no ' + what + '. It may be missing, switched off or disabled.');
					} else if (name === 'NotReadableError' || name === 'AbortError') {
						api.auto('none', 'The ' + what + ' could not be started. Another app may be using it.');
					} else {
						api.auto('none', 'The ' + what + ' could not be started' + (name ? ' (' + name + ')' : '') + '.');
					}
					api.status(U.mediaError(err, what), 'bad');
					fail();
				});
			},
			overlay: function (layer, done) {
				var closed = false, entered = false;
				function onChange() {
					var now = document.fullscreenElement || document.webkitFullscreenElement;
					if (now === layer) { entered = true; } else if (entered) { shut(); }
				}
				function onPseudo(e) {
					// A late fallback for a layer that is already gone must not leave the page locked.
					if (closed) { document.body.classList.remove('has-pseudo-fs'); return; }
					if (!e.detail.on) { shut(); }
				}
				function onKey(e) {
					if (e.key === 'Escape') { shut(); return; }
					if (e.key !== 'Tab') { return; }
					// The page behind the layer cannot be seen, so Tab goes round the buttons of the layer.
					var b = U.$$('button', layer), at = b.indexOf(document.activeElement);
					e.preventDefault();
					b[e.shiftKey ? (at > 0 ? at : b.length) - 1 : (at + 1) % b.length].focus();
				}
				function shut() {
					if (closed) { return; }
					closed = true;
					me.closeOverlay = null;
					['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { document.removeEventListener(ev, onChange); });
					document.removeEventListener('keydown', onKey);
					if (entered || layer.classList.contains('is-pseudo-fs')) { U.exitFullscreen(); }
					layer.remove();
					if (alive()) { done(); api.focus(U.$('.btn-primary', stage)); }
				}
				['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { document.addEventListener(ev, onChange); });
				layer.addEventListener('tn:fullscreen', onPseudo);
				document.addEventListener('keydown', onKey);
				me.closeOverlay = shut;
				layer.classList.add('dc-layer');
				layer.tabIndex = -1;
				box.appendChild(layer);
				U.enterFullscreen(layer);
				layer.focus();
				return shut;
			}
		};

		paintNext();
		if (moveFocus) { focusOn(title); }
		if (message) { api.status(message, ''); } else if (prev) { api.status('Saved: ' + STATUS[prev.s][0] + '. Run it again or go on.', ''); }

		stage.appendChild(el('p', 'dc-how', 'Loading...'));
		load(step.kind, function () {
			if (!alive()) { return; }
			stage.innerHTML = '';
			me.stop = T.mods[step.kind](stage, api, step);
		}, function () {
			if (!alive()) { return; }
			stage.innerHTML = '';
			stage.appendChild(btn('Try again', 'btn-primary', function () { show(i, '', true); }));
			api.status('This check could not be loaded. Check your connection, try again or skip it.', 'bad');
		});
	}

	function focusOn(node) {
		node.focus({ preventScroll: true });
		var top = root.getBoundingClientRect().top;
		if (top < 60 || top > window.innerHeight / 2) { window.scrollTo(0, window.pageYOffset + top - 72); }
	}

	/* ---------- Used mode: checklist by hand ---------- */
	function hand(moveFocus) {
		leave();
		st.single = false;
		st.view = 'hand';
		save();
		box.innerHTML = '';
		var title = el('h3', 'dc-title', 'Check these by hand');
		title.tabIndex = -1;
		box.appendChild(el('p', 'dc-count', 'Last part'));
		box.appendChild(title);
		box.appendChild(el('p', 'dc-how', 'A browser cannot test these. Mark what you checked; anything you leave open is reported as not tested.'));
		var ul = el('ul', 'dc-hand');
		list().forEach(function (it) {
			var li = el('li'), seg = el('span', 'seg');
			seg.setAttribute('role', 'group');
			seg.setAttribute('aria-label', it.name + ' result');
			li.appendChild(el('strong', '', it.name));
			var p = el('p', 'dc-how', it.how + ' ');
			if (it.tool) { p.appendChild(link(it.tool)); }
			li.appendChild(p);
			[['fine', 'Looks fine'], ['problem', 'Problem'], ['na', STATUS.na[0]]].forEach(function (v) {
				var b = el('button', '', v[1]);
				b.type = 'button';
				b.setAttribute('data-v', v[0]);
				b.addEventListener('click', function () {
					if (st.r[it.id] && st.r[it.id].s === v[0]) { delete st.r[it.id]; save(); } else { record(it.id, v[0], ''); }
					paint();
				});
				seg.appendChild(b);
			});
			function paint() {
				U.$$('button', seg).forEach(function (b) { b.setAttribute('aria-pressed', st.r[it.id] && st.r[it.id].s === b.getAttribute('data-v') ? 'true' : 'false'); });
			}
			paint();
			li.appendChild(seg);
			ul.appendChild(li);
		});
		box.appendChild(ul);
		var foot = el('div', 'btn-row dc-foot');
		foot.appendChild(btn('Back', '', function () { show(steps().length - 1, '', true); }));
		foot.appendChild(btn('See the report', 'btn-primary', function () { report(true); }));
		box.appendChild(foot);
		if (moveFocus) { focusOn(title); }
	}

	/* ---------- Report: the screen, the copied text and the print all use rows() ---------- */
	function rows() {
		return steps().concat(list()).map(function (it) {
			var r = st.r[it.id] || { s: 'none', d: '' };
			return { it: it, s: r.s, label: STATUS[r.s][0], d: r.n ? (r.d ? r.d + ' ' : '') + 'Last retest: ' + r.n : r.d, hand: !it.kind };
		});
	}
	function counts(all) {
		var n = {};
		all.forEach(function (r) { n[r.s] = (n[r.s] || 0) + 1; });
		var out = [];
		[['problem', n.problem === 1 ? 'problem' : 'problems'], ['passed', 'passed (measured)'], ['fine', 'fine by your own check'], ['partial', 'partly tested'], ['blocked', 'blocked by permission'], ['unsupported', 'not supported'], ['none', 'not tested'], ['na', 'not on this device']].forEach(function (k) { if (n[k[0]]) { out.push(n[k[0]] + ' ' + k[1]); } });
		return out.join(', ') + '.';
	}
	function verdict(all) {
		var bad = all.filter(function (r) { return r.s === 'problem'; }).length;
		var ran = all.filter(function (r) { return STATUS[r.s][1] === 'ok'; }).length;
		var part = all.filter(function (r) { return r.s === 'partial'; }).length;
		var there = all.filter(function (r) { return r.s !== 'na'; }).length;
		if (bad) { return 'Look at the ' + (bad === 1 ? 'problem' : 'problems') + ' below first.'; }
		if (!ran && !part) { return 'Nothing was tested yet, so this report says nothing about the device.'; }
		if (part) { return 'No problem was found in the parts you tested, but not everything was covered.'; }
		return ran === there ? 'No problem was found in these checks.' : 'No problem was found in the checks you ran. The rest is still open.';
	}
	function facts() {
		return [
			['Date', new Date(st.t || Date.now()).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })],
			['Device', DEVICE[st.device] + ' (chosen by the user)'],
			['Screen size in the browser', screen.width + ' x ' + screen.height + ', pixel ratio ' + (Math.round((window.devicePixelRatio || 1) * 100) / 100) + ' (includes browser zoom and system scaling)']
		];
	}
	function text() {
		var all = rows(), out = ['Testnook Device Check (testnook.com)'];
		facts().forEach(function (f) { out.push(f[0] + ': ' + f[1]); });
		out.push('', 'Summary: ' + counts(all), verdict(all), '');
		all.forEach(function (r) { out.push(r.it.name + ': ' + r.label + (r.d ? '. ' + r.d : '')); });
		out.push('', CANNOT[st.device]);
		return out.join('\n');
	}

	function report(moveFocus) {
		leave();
		st.single = false;
		st.view = 'report';
		save();
		box.innerHTML = '';
		var all = rows(), rep = el('div', 'dc-report'), title = el('h3', 'dc-title', 'Your report');
		title.tabIndex = -1;
		rep.appendChild(title);
		var dl = el('dl', 'dc-facts');
		facts().forEach(function (f) { var d = el('div'); d.appendChild(el('dt', '', f[0])); d.appendChild(el('dd', '', f[1])); dl.appendChild(d); });
		rep.appendChild(dl);
		var sum = el('p', 'dc-sum');
		sum.appendChild(el('strong', '', counts(all)));
		sum.appendChild(document.createTextNode(' ' + verdict(all)));
		rep.appendChild(sum);
		var ul = el('ul', 'dc-rows');
		all.forEach(function (r) {
			var li = el('li', 'dc-row dc-row--' + (STATUS[r.s][1] || 'open'));
			var line = el('div', 'dc-line');
			line.appendChild(el('strong', '', r.it.name));
			line.appendChild(el('span', 'dc-badge', r.label));
			li.appendChild(line);
			if (r.d) { li.appendChild(el('p', 'dc-detail', r.d)); }
			var act = el('p', 'dc-act');
			var again = el('button', 'link-btn', r.s === 'none' || r.s === 'na' ? 'Check now' : 'Check again');
			again.type = 'button';
			again.setAttribute('aria-label', again.textContent + ': ' + r.it.name);
			again.addEventListener('click', function () {
				if (r.hand) { hand(true); return; }
				st.single = true;
				show(steps().indexOf(r.it), '', true);
			});
			act.appendChild(again);
			if (STATUS[r.s][1] !== 'ok' && r.s !== 'na') { [r.it.tool, r.s === 'problem' ? r.it.fix : null].forEach(function (p) { if (p) { act.appendChild(link(p)); } }); }
			li.appendChild(act);
			ul.appendChild(li);
		});
		rep.appendChild(ul);
		rep.appendChild(el('p', 'dc-cannot', CANNOT[st.device]));
		box.appendChild(rep);

		var foot = el('div', 'btn-row dc-foot');
		var copy = btn('Copy report', 'btn-primary', function () { U.copyText(text(), copy); });
		foot.appendChild(copy);
		if (window.print) { foot.appendChild(btn('Print or save as PDF', '', print)); }
		foot.appendChild(btn('Start over', '', function () { st = null; try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ } close(); }));
		box.appendChild(foot);
		box.appendChild(el('p', 'dc-side', 'The report stays in this browser tab until you close it. Nothing is sent to Testnook.'));
		if (moveFocus) { focusOn(title); }
	}

	/* The class only matters in print CSS: it hides the rest of the homepage. */
	function print() {
		document.documentElement.classList.add('dc-print');
		window.print();
	}
	window.addEventListener('afterprint', function () { document.documentElement.classList.remove('dc-print'); });

	/* ---------- Open, close, page hidden ---------- */
	function close() {
		leave();
		box.innerHTML = '';
		box.hidden = true;
		setup.hidden = false;
		if (onClose) { onClose(); }
		U.$('[data-dc-start]', root).focus({ preventScroll: true });
	}

	T.open = function (o) {
		onClose = o.onClose;
		st = o.resume || { v: 1, device: o.device, mode: o.mode, i: 0, r: {}, view: 'step', t: 0 };
		setup.hidden = true;
		box.hidden = false;
		if (st.view === 'report') { report(true); } else if (st.view === 'hand') { hand(true); } else { show(steps()[st.i] ? st.i : 0, '', true); }
	};

	function restart() { show(st.i, HIDDEN, box.contains(document.activeElement)); }
	function hide() { if (run && run.busy) { restart(); } }
	document.addEventListener('visibilitychange', function () { if (document.hidden) { hide(); } });
	window.addEventListener('pagehide', function () { if (run) { show(st.i, '', false); } });
}());
