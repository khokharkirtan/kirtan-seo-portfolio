<?php
require_once __DIR__ . '/config.php';

$activeNav       = 'journal';
$pageSlug        = 'journal.php';
$pageTitle       = 'SEO Notes, Checklists & Guides | ' . $SITE['full_name'];
$pageDescription = 'Practical SEO articles, technical checklists, local SEO playbooks, and keyword strategy guides from ' . $SITE['full_name'] . '.';
$showPreloader   = false;

$schemaJson = json_encode([
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $SITE['base_url'] . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'SEO Notes', 'item' => $SITE['base_url'] . '/journal.php'],
    ],
], JSON_UNESCAPED_SLASHES);

require_once __DIR__ . '/includes/header.php';
?>
<main class="pf-page ah-scope">
	<div class="pf-page__glow" aria-hidden="true"></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="pf-wrap">
		<nav class="pf-breadcrumb" aria-label="Breadcrumb">
			<a href="index.php">Home</a> <span>/</span> <span>SEO Notes</span>
		</nav>
		<h1 class="pf-hero-title">Notes from the <em>SERPs.</em></h1>
		<p class="pf-lead">Actionable SEO checklists, technical audits, keyword clustering workflows, and experiments from <?= e($SITE['experience']) ?> in the field.</p>

		<div class="pf-grid">
			<?php foreach ($ARTICLES as $idx => $art): ?>
			<article class="pf-card">
				<div class="pf-media" style="margin:0 0 20px;max-height:200px;">
					<img src="<?= e($art['img']) ?>" alt="<?= e($art['title']) ?>" loading="lazy">
				</div>
				<span class="pf-card__num"><?= e($art['cat_lbl']) ?> · <?= e($art['date']) ?> · <?= e($art['read']) ?></span>
				<h2 class="pf-card__title" style="font-size:1.3rem;"><?= e($art['title']) ?></h2>
				<p class="pf-card__text"><?= e($art['excerpt']) ?></p>
				<a href="article.php?slug=<?= e($art['slug']) ?>" class="ah-link">Read article <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
			</article>
			<?php endforeach; ?>
		</div>
	</div>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
