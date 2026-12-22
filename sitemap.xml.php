<?php
require_once __DIR__ . '/config.php';

header('Content-Type: application/xml; charset=UTF-8');

$today = date('Y-m-d');
$urls = [
    ['loc' => $SITE['base_url'] . '/',             'lastmod' => $today, 'priority' => '1.0', 'changefreq' => 'weekly'],
    ['loc' => $SITE['base_url'] . '/services.php', 'lastmod' => $today, 'priority' => '0.9', 'changefreq' => 'monthly'],
    ['loc' => $SITE['base_url'] . '/work.php',     'lastmod' => $today, 'priority' => '0.9', 'changefreq' => 'weekly'],
    ['loc' => $SITE['base_url'] . '/journal.php',  'lastmod' => $today, 'priority' => '0.8', 'changefreq' => 'weekly'],
    ['loc' => $SITE['base_url'] . '/contact.php',  'lastmod' => $today, 'priority' => '0.8', 'changefreq' => 'monthly'],
];

foreach ($CASE_STUDIES as $cs) {
    $urls[] = [
        'loc'        => $SITE['base_url'] . '/case-study.php?slug=' . urlencode($cs['slug']),
        'lastmod'    => $today,
        'priority'   => '0.8',
        'changefreq' => 'monthly',
    ];
}

foreach ($ARTICLES as $art) {
    $urls[] = [
        'loc'        => $SITE['base_url'] . '/article.php?slug=' . urlencode($art['slug']),
        'lastmod'    => date('Y-m-d', strtotime($art['date'])),
        'priority'   => '0.7',
        'changefreq' => 'monthly',
    ];
}

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<?php foreach ($urls as $u): ?>
	<url>
		<loc><?= htmlspecialchars($u['loc'], ENT_XML1, 'UTF-8') ?></loc>
		<lastmod><?= $u['lastmod'] ?></lastmod>
		<changefreq><?= $u['changefreq'] ?></changefreq>
		<priority><?= $u['priority'] ?></priority>
	</url>
<?php endforeach; ?>
</urlset>
