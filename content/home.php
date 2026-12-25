<?php
/**
 * Homepage copy. The tool grid itself is built from content/catalog.php.
 */

defined( 'ABSPATH' ) || exit;

// Text about the Device Check, left out when it is switched off (inc/config.php).
$check_description = 'Run a free online hardware test on your laptop, PC or phone. Check the screen, keys, touchpad, speakers, mic and camera, then copy or print an honest report.';
$check_body        = '<h2>What the Device Check looks at</h2>
<p>On a laptop or PC it goes through the keyboard, the touchpad or mouse, the screen, the left and right speaker, the microphone and the webcam. On a phone or tablet it covers the touch screen, multi-touch, the screen, the speaker, the microphone and both cameras. Choose "Buying or selling" to add a short list of things to check by hand, such as battery wear and account locks.</p>
<h2>How to read the report</h2>
<div class="table-scroll"><table>
<thead><tr><th>Result</th><th>What it means</th></tr></thead>
<tbody>
<tr><td>Passed (measured)</td><td>The browser received the signal: all 46 main keys, every touch square, a voice or a live picture.</td></tr>
<tr><td>Looks fine (you checked)</td><td>Only you can judge it. Screen colors and speakers always end here, because a browser cannot see your screen or hear your speakers.</td></tr>
<tr><td>Partly tested</td><td>You tried only part of the keyboard, the touchpad or mouse, or the touch screen. The report says how much responded; the rest is still open.</td></tr>
<tr><td>Problem</td><td>You marked a fault. The report links to the full test and, where we have one, a guide with fixes.</td></tr>
<tr><td>Permission blocked</td><td>The browser was not allowed to use the camera or microphone. This says nothing about the hardware.</td></tr>
<tr><td>Not supported</td><td>This browser or device does not offer what the check needs.</td></tr>
<tr><td>Not tested</td><td>You skipped it, or the browser could not find or start the part. The report says which.</td></tr>
</tbody></table></div>
<p>There is no overall score on purpose. A percentage would suggest that parts a browser cannot reach were checked too.</p>
<h2>What a browser cannot check</h2>
<p>No web page can read battery wear, drive health, memory faults, heat, fan noise, loose ports, a weak hinge or liquid damage. For those, use the tools built into the device, such as the Windows battery report, or a repair shop. How each kind of test works, and where it stops, is on <a href="/how-we-test/">How we test</a>; what happens to your data is in the <a href="/privacy-policy/">privacy policy</a>.</p>
';

$check_faq         = array(
	array( 'Can I copy, print or save the Device Check report?', 'Yes. At the end, choose "Copy report" to paste it into a message or note, or "Print or save as PDF" to keep a file. Do this before you close the tab: the report exists only in that browser tab and is gone once you close it. Nothing is sent to Testnook.' ),
	array( 'Should I run the Device Check or a single test?', 'Run the Device Check for a quick look at the whole device, for example before you buy or sell it. Open a single test when one part needs a closer look: the <a href="/keyboard-tester/">keyboard tester</a> also covers function keys and the number pad, the <a href="/touch-screen-test/">touch screen test</a> has a finer grid, and the <a href="/mic-test/">mic test</a> lets you hear a recording of yourself.' ),
);

return array(
	'updated'     => '2026-12-25', // the homepage's sitemap lastmod: move it with every content change, never without one
	'seo_title'   => 'Online Hardware Test: Check Your Laptop, PC or Phone | Testnook',
	'description' => TN_DEVICE_CHECK ? $check_description : 'Run free online hardware tests on your laptop, PC or phone: screen, keys, touchpad, speakers, mic and camera. No download, no account, and nothing is recorded.',
	'h1'          => 'Online hardware test for your laptop, PC or phone',
	'intro'       => TN_DEVICE_CHECK ? 'Run a short guided check, or pick a single test below. It all happens in your browser.' : 'Pick a test below. It all happens in your browser, with nothing to install.',

	'features'    => array(
		array( 'No download', 'Open a test and it starts. Works in Chrome, Edge, Firefox and Safari on Windows, Mac, Linux, Android and iPhone.' ),
		array( 'Private by design', 'Camera, microphone and input tests are processed on your device. We never record, upload or store them. Click, reaction, typing and aim tests share only the final score, anonymously.' ),
		array( 'Real answers', 'Each test explains what the result means and how to fix the most common problems, so you know what to do next.' ),
		array( 'Always free', 'No account, no trial and no limits. Use the tests as often as you like, at home or at a shop before you buy.' ),
	),

	'body'        => ( TN_DEVICE_CHECK ? $check_body : '' ) . '<h2>Why test your hardware online?</h2>
<p>Most hardware problems are easy to miss until they get in your way: a key that only registers half the time, a mouse that double clicks on its own, a controller stick that drifts, a dead pixel in the corner of a new monitor or a microphone that sounds fine to you but silent to everyone on the call. A quick browser test tells you in seconds whether the fault is in the device or somewhere else, such as a driver, a cable or an app setting.</p>
<p>Online tests are also the fastest way to check a device before a return window closes, before you sell or buy something second hand, or before an important meeting, stream or match.</p>
<h2>How the tests work</h2>
<p>Modern browsers can read keyboards, mice, gamepads, touch screens, cameras and microphones directly through standard web APIs. Testnook uses those same APIs to show you exactly what your device reports, in real time. When a test needs your camera or microphone, your browser asks for permission first, and you can revoke it at any time from the address bar.</p>
<p>Because the tests run locally, they work even on slow connections once the page has loaded, and the results reflect your actual hardware rather than a server somewhere else.</p>',

	'faq'         => array_merge( array(
		array( 'Are these tests really free?', 'Yes. Every test on Testnook is free to use with no account and no limits.' ),
		array( 'Do you record my camera or microphone?', 'No. Camera and microphone tests run entirely in your browser. Video and audio are never uploaded or stored. Recordings you make in a playback test stay in your browser memory and disappear when you close the page.' ),
		array( 'Do I need to install anything?', 'No. All you need is an up-to-date browser such as Chrome, Edge, Firefox or Safari. Nothing is downloaded to your computer or phone.' ),
		array( 'Why does the browser ask for permission?', 'Browsers protect your camera and microphone. A test can only use them after you click Allow. If you blocked a request by mistake, click the camera or lock icon in the address bar to allow it again.' ),
		array( 'Do the tests work on phones?', 'Yes. Screen, touch, speaker, camera and microphone tests work on Android and iPhone. Keyboard and mouse tests need a physical keyboard or mouse, so they are best on a computer.' ),
		array( 'Can I test a used laptop before buying it?', 'Yes. Open this page on the laptop and test the keys, touchpad, screen, speakers, microphone and webcam in a few minutes. Also check the battery report, the drive health, the ports and the hinge yourself, and make sure the seller has signed out and reset it.' ),
		array( 'What can an online test not detect?', 'Battery wear, a failing drive, bad memory, overheating, loose ports, liquid damage and faults that come and go. A clean result means the parts you tested responded at that moment, not that the whole device is healthy.' ),
		array( 'A test says my device has a problem. What now?', 'Each test page has a "Common problems and fixes" section. Start with the simple steps such as reconnecting, updating drivers or trying another port. If the fault stays, the hardware may need repair or a warranty claim.' ),
	), TN_DEVICE_CHECK ? $check_faq : array() ),
);
