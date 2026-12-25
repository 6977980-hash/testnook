<?php
/**
 * Homepage Device Check card: device, purpose and Start. The rest is built by
 * assets/js/check/run.js, which start.js loads after Start is pressed.
 * On/off: TN_DEVICE_CHECK in inc/config.php.
 */

defined( 'ABSPATH' ) || exit;

$tn_src = array();
foreach ( array( 'run', 'keys', 'pointer', 'touch', 'screen', 'sound', 'media' ) as $tn_name ) {
	$tn_rel             = 'assets/js/check/' . $tn_name . '.js';
	$tn_src[ $tn_name ] = add_query_arg( 'ver', tn_asset_ver( $tn_rel ), TN_URI . '/' . $tn_rel );
}
$tn_opts = array(
	array( 'What are you checking?', array( 'device:pc' => 'Laptop or PC', 'device:phone' => 'Phone or tablet' ), 'device:pc' ),
	array( 'What for?', array( 'mode:quick' => 'Quick check', 'mode:used' => 'Buying or selling' ), 'mode:quick' ),
);
$tn_pc    = 'Six checks: keyboard, touchpad or mouse, screen, speakers, mic and webcam.';
$tn_phone = 'Seven checks: touch screen, multi-touch, screen, speaker, mic and both cameras.';
?>
<section class="tool dc" id="device-check" aria-labelledby="h-device-check" data-src="<?php echo esc_attr( wp_json_encode( $tn_src ) ); ?>" data-steps-pc="<?php echo esc_attr( $tn_pc ); ?>" data-steps-phone="<?php echo esc_attr( $tn_phone ); ?>">
	<h2 id="h-device-check">Device Check</h2>
	<div data-dc-setup>
		<div class="dc-opts">
			<?php foreach ( $tn_opts as $tn_opt ) : ?>
				<div class="dc-opt" role="group" aria-label="<?php echo esc_attr( $tn_opt[0] ); ?>">
					<span><?php echo esc_html( $tn_opt[0] ); ?></span>
					<div class="seg">
						<?php foreach ( $tn_opt[1] as $tn_value => $tn_label ) : ?>
							<button type="button" data-dc-set="<?php echo esc_attr( $tn_value ); ?>" aria-pressed="<?php echo $tn_value === $tn_opt[2] ? 'true' : 'false'; ?>"><?php echo esc_html( $tn_label ); ?></button>
						<?php endforeach; ?>
					</div>
				</div>
			<?php endforeach; ?>
		</div>
		<div class="btn-row">
			<button type="button" class="btn btn-primary" data-dc-start>Start check</button>
			<button type="button" class="btn" data-dc-again hidden>Start over</button>
		</div>
		<p class="tool-status" data-dc-status role="status"></p>
		<p class="dc-note"><span data-dc-count><?php echo esc_html( $tn_pc ); ?></span> You can skip any of them, and nothing is uploaded.</p>
	</div>
	<div data-dc-run hidden></div>
	<noscript><p class="notice notice--warn">The check needs JavaScript. Please enable it in your browser settings.</p></noscript>
</section>
