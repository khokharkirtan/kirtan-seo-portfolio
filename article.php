<?php
require_once __DIR__ . '/config.php';

$slug = $_GET['slug'] ?? '';
$art = null;
foreach ($ARTICLES as $item) {
    if ($item['slug'] === $slug) {
        $art = $item;
        break;
    }
}
if (!$art) {
    header('Location: journal.php', true, 302);
    exit;
}

$activeNav       = 'journal';
$pageSlug        = 'article.php?slug=' . $art['slug'];
$pageTitle       = $art['title'] . ' | ' . $SITE['full_name'];
$pageDescription = $art['excerpt'];
$pageOgType      = 'article';
$pageOgImage     = $art['img'];
$showPreloader   = false;

$schemaJson = json_encode([
    '@type' => 'Article',
    'headline' => $art['title'],
    'description' => $art['excerpt'],
    'image' => $art['img'],
    'datePublished' => date('Y-m-d', strtotime($art['date'])),
    'author' => [
        '@type' => 'Person',
        'name'  => $art['author'],
    ],
    'publisher' => [
        '@type' => 'Person',
        'name'  => $SITE['full_name'],
    ],
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

require_once __DIR__ . '/includes/header.php';
?>
<main class="pf-page ah-scope">
	<div class="pf-page__glow" aria-hidden="true"></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<article class="pf-wrap">
		<nav class="pf-breadcrumb" aria-label="Breadcrumb">
			<a href="index.php">Home</a> <span>/</span> <a href="journal.php">SEO Notes</a> <span>/</span> <span><?= e($art['cat_lbl']) ?></span>
		</nav>

		<div class="pf-tags">
			<span class="pf-tag"><?= e($art['cat_lbl']) ?></span>
			<span class="pf-tag"><?= e($art['date']) ?></span>
			<span class="pf-tag"><?= e($art['read']) ?></span>
		</div>

		<h1 class="pf-hero-title" style="max-width:20ch;"><?= e($art['title']) ?></h1>
		<p class="pf-lead"><?= e($art['excerpt']) ?></p>

		<div class="pf-media">
			<img src="<?= e($art['img']) ?>" alt="<?= e($art['title']) ?>" loading="eager">
		</div>

		<div class="pf-article-body">
			<?php foreach ($art['content'] as $para): ?>
			<p><?= e($para) ?></p>
			<?php endforeach; ?>
		</div>

		<div style="margin-top:48px;display:flex;flex-wrap:wrap;gap:18px;align-items:center;">
			<a href="contact.php" class="ah-btn ah-btn--primary" data-magnetic>
				<span class="ah-btn__label"><span>Need help with SEO?</span><span>Need help with SEO?</span></span>
				<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
			</a>
			<a href="journal.php" class="ah-link">All SEO notes <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
		</div>
	</article>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
