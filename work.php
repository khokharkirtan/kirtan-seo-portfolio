<?php
require_once __DIR__ . '/config.php';

$activeNav       = 'work';
$pageSlug        = 'work.php';
$pageTitle       = 'SEO Case Studies & Results | ' . $SITE['full_name'];
$pageDescription = 'Explore real SEO case studies across Local SEO, Technical SEO, B2B industrial, real estate, and e-commerce with measurable traffic and ranking growth.';
$showPreloader   = false;

$schemaJson = json_encode([
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $SITE['base_url'] . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Case Studies', 'item' => $SITE['base_url'] . '/work.php'],
    ],
], JSON_UNESCAPED_SLASHES);

require_once __DIR__ . '/includes/header.php';
?>
<main class="pf-page ah-scope">
	<div class="pf-page__glow" aria-hidden="true"></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="pf-wrap">
		<nav class="pf-breadcrumb" aria-label="Breadcrumb">
			<a href="index.php">Home</a> <span>/</span> <span>Case Studies</span>
		</nav>
		<h1 class="pf-hero-title">Selected SEO <em>case studies.</em></h1>
		<p class="pf-lead">Detailed breakdowns of the challenges, keyword &amp; technical strategies, and organic outcomes delivered across <?= e($SITE['experience']) ?> of hands-on SEO work.</p>

		<div class="pf-grid pf-grid--2">
			<?php foreach ($CASE_STUDIES as $i => $cs): ?>
			<article class="pf-card">
				<div class="pf-media" style="margin:0 0 22px;max-height:260px;">
					<img src="<?= e($cs['img']) ?>" alt="<?= e($cs['alt']) ?>" loading="lazy">
				</div>
				<span class="pf-card__num"><?= str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT) ?> — <?= e($cs['year']) ?> · <?= e($cs['duration']) ?></span>
				<h2 class="pf-card__title"><?= e($cs['client']) ?></h2>
				<div class="pf-tags">
					<?php foreach ($cs['tags'] as $tag): ?>
					<span class="pf-tag"><?= e($tag) ?></span>
					<?php endforeach; ?>
				</div>
				<p class="pf-card__text"><?= e($cs['outcome']) ?></p>
				<a href="case-study.php?slug=<?= e($cs['slug']) ?>" class="ah-btn ah-btn--primary" data-magnetic>
					<span class="ah-btn__label"><span>Read full case</span><span>Read full case</span></span>
					<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
				</a>
			</article>
			<?php endforeach; ?>
		</div>
	</div>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
