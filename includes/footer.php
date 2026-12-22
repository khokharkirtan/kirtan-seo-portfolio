</div><!-- #main_content -->
</div><!-- #page -->

<div class="ah-footer-wrap" id="contact" data-reveal="yes" data-parallax="yes" data-entrance="yes" data-proximity="yes">
	<footer class="ah-footer ah-scope">
		<div class="ah-footer__glow" aria-hidden="true"></div>
		<div class="ah-grain" aria-hidden="true"></div>

		<div class="ah-footer__inner">
			<div class="ah-footer__top">
				<div>
					<p class="ah-eyebrow"><span class="ah-dot"></span><?= e($SITE['availability']) ?></p>
					<h2 class="ah-footer__title">
						<span class="ah-footer__line"><span>Got a website?</span></span>
						<span class="ah-footer__line"><span><em>Let's rank it.</em></span></span>
					</h2>
				</div>
				<div class="ah-footer__contact">
					<a href="mailto:<?= e($SITE['email']) ?>" class="ah-footer__email" data-cursor-label="Write me">
						<span class="ah-footer__roll">
							<span><?= e($SITE['email']) ?></span>
							<span aria-hidden="true"><?= e($SITE['email']) ?></span>
						</span>
					</a>
					<a href="tel:<?= e($SITE['phone_raw']) ?>" class="ah-footer__phone"><?= e($SITE['phone_label']) ?></a>
					<a href="contact.php" class="ah-btn ah-btn--primary" data-magnetic>
						<span class="ah-btn__label"><span>Request SEO audit</span><span>Request SEO audit</span></span>
						<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</a>
				</div>
			</div>

			<div class="ah-footer__cols">
				<nav class="ah-footer__col" aria-label="Sitemap">
					<p class="ah-label">Sitemap</p>
					<ul>
						<li><a href="index.php" class="ah-footer__link">Home</a></li>
						<li><a href="index.php#about" class="ah-footer__link">About Me</a></li>
						<li><a href="services.php" class="ah-footer__link">SEO Services</a></li>
						<li><a href="work.php" class="ah-footer__link">Case Studies</a></li>
						<li><a href="journal.php" class="ah-footer__link">SEO Notes</a></li>
						<li><a href="contact.php" class="ah-footer__link">Contact</a></li>
					</ul>
				</nav>
				<div class="ah-footer__col">
					<p class="ah-label">Socials</p>
					<ul>
						<li><a href="<?= e($SITE['socials']['linkedin']) ?>" target="_blank" rel="noopener" class="ah-footer__link">LinkedIn <i aria-hidden="true">↗</i></a></li>
						<li><a href="<?= e($SITE['socials']['instagram']) ?>" target="_blank" rel="noopener" class="ah-footer__link">Instagram <i aria-hidden="true">↗</i></a></li>
						<li><a href="<?= e($SITE['socials']['twitter']) ?>" target="_blank" rel="noopener" class="ah-footer__link">X / Twitter <i aria-hidden="true">↗</i></a></li>
						<li><a href="<?= e($SITE['whatsapp']) ?>" target="_blank" rel="noopener" class="ah-footer__link">WhatsApp <i aria-hidden="true">↗</i></a></li>
					</ul>
				</div>
				<div class="ah-footer__col">
					<p class="ah-label">Location</p>
					<address class="ah-footer__address"><?= nl2br(e($SITE['address'])) ?></address>
					<a href="contact.php" class="ah-link">Book a quick call <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
				</div>
				<div class="ah-footer__col ah-footer__clock"
					data-tz="<?= e($SITE['timezone']) ?>"
					data-weekend="Sun"
					data-open="10"
					data-close="19"
					data-seconds="yes"
					data-open-text="Available now · <?= e($SITE['city']) ?>, IST"
					data-closed-text="Offline · replies next morning">
					<p class="ah-label">Local time</p>
					<p class="ah-footer__time"><time datetime="">--:--<span>:--</span></time></p>
					<p class="ah-footer__status"><span class="ah-footer__status-dot"></span><span class="ah-footer__status-text"><?= e($SITE['tz_label']) ?></span></p>
				</div>
			</div>

			<div class="ah-footer__brand" aria-hidden="true">
				<?php
				$letters = preg_split('//u', $SITE['brand'], -1, PREG_SPLIT_NO_EMPTY);
				foreach ($letters as $ch) {
					echo '<span class="ah-fl">' . e($ch) . '</span>';
				}
				?><sup class="ah-fl ah-fl--r">®</sup>
			</div>

			<div class="ah-footer__bottom">
				<p class="ah-footer__copy">© <?= e($SITE['year']) ?> <?= e($SITE['full_name']) ?>. SEO Portfolio built with PHP &amp; technical precision.</p>
				<p class="ah-footer__legal">
					<a href="sitemap.xml">Sitemap</a>
					<a href="robots.txt">Robots</a>
					<a href="contact.php">Hire Me</a>
				</p>
				<button type="button" class="ah-totop" aria-label="Back to top">
					<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="ah-totop__track" cx="24" cy="24" r="22" /><circle class="ah-totop__ring" cx="24" cy="24" r="22" pathLength="1" /></svg>
					<span aria-hidden="true">↑</span>
				</button>
			</div>
		</div>
	</footer>
</div>

<!-- Animation & WebGL Libraries -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js"></script>

<!-- Aurem Core & Section Scripts (Exact Same Animations) -->
<script src="assets/js/aurem-core.js"></script>
<script src="assets/js/aurem-nav.js"></script>
<script src="assets/js/ah-hero-gl.js"></script>
<script src="assets/js/ah-hero.js"></script>
<script src="assets/js/ah-about-gl.js"></script>
<script src="assets/js/ah-about.js"></script>
<script src="assets/js/ah-services-gl.js"></script>
<script src="assets/js/ah-services.js"></script>
<script src="assets/js/ah-work.js"></script>
<script src="assets/js/ah-clients.js"></script>
<script src="assets/js/ah-team.js"></script>
<script src="assets/js/ah-journal.js"></script>
<script src="assets/js/ah-footer.js"></script>
</body>
</html>
