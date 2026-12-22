<?php
require_once __DIR__ . '/config.php';

$slug = $_GET['slug'] ?? '';
$cs = null;
foreach ($CASE_STUDIES as $item) {
    if ($item['slug'] === $slug) {
        $cs = $item;
        break;
    }
}
if (!$cs) {
    header('Location: work.php', true, 302);
    exit;
}

$activeNav       = 'work';
$pageSlug        = 'case-study.php?slug=' . $cs['slug'];
$pageTitle       = $cs['client'] . ' — SEO Case Study | ' . $SITE['full_name'];
$pageDescription = $cs['outcome'];
$pageOgImage     = $cs['img'];
$showPreloader   = false;

$schemaJson = json_encode([
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $SITE['base_url'] . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Case Studies', 'item' => $SITE['base_url'] . '/work.php'],
        ['@type' => 'ListItem', 'position' => 3, 'name' => $cs['client'], 'item' => $SITE['base_url'] . '/case-study.php?slug=' . $cs['slug']],
    ],
], JSON_UNESCAPED_SLASHES);

require_once __DIR__ . '/includes/header.php';
?>
<main class="pf-page ah-scope">
	<div class="pf-page__glow" aria-hidden="true"></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="pf-wrap">
		<nav class="pf-breadcrumb" aria-label="Breadcrumb">
			<a href="index.php">Home</a> <span>/</span> <a href="work.php">Case Studies</a> <span>/</span> <span><?= e($cs['client']) ?></span>
		</nav>

		<div class="pf-tags">
			<?php foreach ($cs['tags'] as $tag): ?>
			<span class="pf-tag"><?= e($tag) ?></span>
			<?php endforeach; ?>
			<span class="pf-tag"><?= e($cs['year']) ?></span>
		</div>

		<h1 class="pf-hero-title"><?= $cs['headline'] ?></h1>
		<p class="pf-lead"><strong><?= e($cs['client']) ?></strong> · <?= e($cs['role']) ?> · Duration: <?= e($cs['duration']) ?></p>

		<div class="pf-media">
			<img src="<?= e($cs['img']) ?>" alt="<?= e($cs['alt']) ?>" loading="eager">
		</div>

		<div class="pf-metrics">
			<?php foreach ($cs['metrics'] as $m): ?>
			<div class="pf-metric">
				<strong><?= e($m['count']) ?><?= e($m['suffix']) ?></strong>
				<span><?= e($m['label']) ?></span>
			</div>
			<?php endforeach; ?>
			<div class="pf-metric">
				<strong><?= e($cs['duration']) ?></strong>
				<span>Campaign duration</span>
			</div>
		</div>

		<div class="pf-grid pf-grid--2">
			<section class="pf-card">
				<span class="pf-card__num">01 — The Challenge</span>
				<h2 class="pf-card__title">What was holding rankings back</h2>
				<p class="pf-card__text"><?= e($cs['challenge']) ?></p>
				<div class="pf-tags" style="margin-top:16px;">
					<?php foreach ($cs['tools'] as $tool): ?>
					<span class="pf-tag"><?= e($tool) ?></span>
					<?php endforeach; ?>
				</div>
			</section>

			<section class="pf-card">
				<span class="pf-card__num">02 — Strategy &amp; Execution</span>
				<h2 class="pf-card__title">What I implemented</h2>
				<ul class="pf-list">
					<?php foreach ($cs['strategy'] as $step): ?>
					<li><?= e($step) ?></li>
					<?php endforeach; ?>
				</ul>
			</section>
		</div>

		<section class="pf-card" style="margin-top:24px;">
			<span class="pf-card__num">03 — Outcome</span>
			<h2 class="pf-card__title">Measured organic growth</h2>
			<p class="pf-card__text"><?= e($cs['outcome']) ?></p>
			<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;">
				<a href="contact.php" class="ah-btn ah-btn--primary" data-magnetic>
					<span class="ah-btn__label"><span>Request similar results</span><span>Request similar results</span></span>
					<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
				</a>
				<a href="work.php" class="ah-link">Back to all case studies <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
			</div>
		</section>
	</div>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
