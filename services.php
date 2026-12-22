<?php
require_once __DIR__ . '/config.php';

$activeNav       = 'services';
$pageSlug        = 'services.php';
$pageTitle       = 'SEO Services — Technical, On-Page, Local SEO & Audits | ' . $SITE['full_name'];
$pageDescription = 'End-to-end SEO services backed by ' . $SITE['experience'] . ' of hands-on experience: keyword research, on-page optimization, technical SEO audits, Local SEO/GBP, and GA4 reporting.';
$showPreloader   = false;

$schemaJson = json_encode([
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $SITE['base_url'] . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'SEO Services', 'item' => $SITE['base_url'] . '/services.php'],
    ],
], JSON_UNESCAPED_SLASHES);

require_once __DIR__ . '/includes/header.php';
?>
<main class="pf-page ah-scope">
	<div class="pf-page__glow" aria-hidden="true"></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="pf-wrap">
		<nav class="pf-breadcrumb" aria-label="Breadcrumb">
			<a href="index.php">Home</a> <span>/</span> <span>SEO Services</span>
		</nav>
		<h1 class="pf-hero-title">SEO services built for <em>real rankings.</em></h1>
		<p class="pf-lead">Practical, white-hat search engine optimization backed by <?= e($SITE['experience']) ?> of hands-on execution across WordPress, PHP, and Shopify sites.</p>

		<div class="pf-grid pf-grid--2">
			<?php foreach ($SERVICES as $svc): ?>
			<article class="pf-card" id="<?= e($svc['slug']) ?>">
				<span class="pf-card__num"><?= e($svc['num']) ?> — <?= e($svc['timeline']) ?></span>
				<h2 class="pf-card__title"><?= e($svc['title']) ?></h2>
				<div class="pf-tags">
					<?php foreach ($svc['tags'] as $tag): ?>
					<span class="pf-tag"><?= e($tag) ?></span>
					<?php endforeach; ?>
				</div>
				<p class="pf-card__text"><?= e($svc['desc']) ?></p>
				<ul class="pf-list">
					<?php foreach ($svc['deliver'] as $d): ?>
					<li><?= e($d) ?></li>
					<?php endforeach; ?>
				</ul>
				<a href="contact.php?service=<?= urlencode($svc['title']) ?>" class="ah-link">Discuss <?= e($svc['title']) ?> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
			</article>
			<?php endforeach; ?>
		</div>
	</div>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
