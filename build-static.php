<?php
/**
 * Builds a clean, SEO-optimized static export in ./public/ for Vercel deployment.
 * Run with: C:\xampp\php\php.exe build-static.php
 */

$liveBase = 'https://kirtan-seo-portfolio.vercel.app';
$localUrl = 'http://localhost/seo-portfolio';
$rootDir  = __DIR__;
$outDir   = $rootDir . '/public';

if (!is_dir($outDir)) {
    mkdir($outDir, 0755, true);
}

require_once $rootDir . '/config.php';

// Helper to recursively copy assets/
function copyDir(string $src, string $dst): void {
    if (!is_dir($dst)) mkdir($dst, 0755, true);
    foreach (scandir($src) as $item) {
        if ($item === '.' || $item === '..') continue;
        $s = $src . '/' . $item;
        $d = $dst . '/' . $item;
        if (is_dir($s)) copyDir($s, $d);
        else copy($s, $d);
    }
}

copyDir($rootDir . '/assets', $outDir . '/assets');

// Helper to convert rendered PHP HTML into clean static Vercel URLs
function rewriteForVercel(string $html, string $liveBase, string $localUrl, string $depthPrefix = '/'): string {
    // Replace localhost base URL with live Vercel domain
    $html = str_replace($localUrl, $liveBase, $html);

    // Fix relative asset paths to root-relative so nested routes (/case-study/xyz/) always load CSS/JS/img
    $html = preg_replace('#(href|src|data-src)="assets/#i', '$1="/assets/', $html);
    $html = preg_replace("#url\('assets/#i", "url('/assets/", $html);

    // Rewrite case-study & article query links to clean SEO URLs
    $html = preg_replace('#case-study\.php\?slug=([a-z0-9-]+)#i', '/case-study/$1', $html);
    $html = preg_replace('#article\.php\?slug=([a-z0-9-]+)#i', '/article/$1', $html);

    // Rewrite top-level PHP links to clean URLs
    $map = [
        'href="index.php#'    => 'href="/#',
        'href="index.php"'    => 'href="/"',
        'href="services.php#' => 'href="/services#',
        'href="services.php"' => 'href="/services"',
        'href="work.php"'     => 'href="/work"',
        'href="journal.php"'  => 'href="/journal"',
        'href="contact.php?'  => 'href="/contact?',
        'href="contact.php"'  => 'href="/contact"',
        'action="contact.php"' => 'action="/contact"',
        'href="sitemap.xml"'  => 'href="/sitemap.xml"',
        'href="robots.txt"'   => 'href="/robots.txt"',
    ];
    $html = str_replace(array_keys($map), array_values($map), $html);

    // Clean canonical URLs ending in .php
    $html = str_replace(
        ['/services.php', '/work.php', '/journal.php', '/contact.php', '/index.php'],
        ['/services',     '/work',     '/journal',     '/contact',     ''],
        $html
    );

    return $html;
}

function fetchPage(string $url): string {
    $ctx = stream_context_create(['http' => ['timeout' => 15]]);
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false) {
        fwrite(STDERR, "FAILED to fetch $url\n");
        exit(1);
    }
    return $body;
}

$routes = [
    ['src' => 'index.php',    'dest' => 'index.html'],
    ['src' => 'services.php', 'dest' => 'services/index.html'],
    ['src' => 'work.php',     'dest' => 'work/index.html'],
    ['src' => 'journal.php',  'dest' => 'journal/index.html'],
    ['src' => 'contact.php',  'dest' => 'contact/index.html'],
];

foreach ($CASE_STUDIES as $cs) {
    $routes[] = [
        'src'  => 'case-study.php?slug=' . urlencode($cs['slug']),
        'dest' => 'case-study/' . $cs['slug'] . '/index.html',
    ];
}

foreach ($ARTICLES as $art) {
    $routes[] = [
        'src'  => 'article.php?slug=' . urlencode($art['slug']),
        'dest' => 'article/' . $art['slug'] . '/index.html',
    ];
}

foreach ($routes as $r) {
    $html = fetchPage($localUrl . '/' . $r['src']);
    $html = rewriteForVercel($html, $liveBase, $localUrl);

    // Make contact form gracefully work on static Vercel hosting (mailto fallback + instant toast)
    if ($r['src'] === 'contact.php') {
        $staticFormJs = <<<'JS'
<script>
document.addEventListener('DOMContentLoaded', function () {
  var form = document.querySelector('form[action="/contact"]');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = (form.querySelector('[name="name"]') || {}).value || '';
    var email = (form.querySelector('[name="email"]') || {}).value || '';
    var website = (form.querySelector('[name="website"]') || {}).value || '';
    var service = (form.querySelector('[name="service"]') || {}).value || '';
    var message = (form.querySelector('[name="message"]') || {}).value || '';
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert('Please fill in your name, email address, and message.');
      return;
    }
    var subject = encodeURIComponent('SEO Inquiry from ' + name.trim() + ' — ' + service);
    var body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\nWebsite: ' + website + '\nService: ' + service + '\n\nMessage:\n' + message);
    var alertBox = document.createElement('div');
    alertBox.className = 'pf-alert pf-alert--ok';
    alertBox.setAttribute('role', 'status');
    alertBox.innerHTML = 'Thank you, <strong>' + name.replace(/</g,'&lt;') + '</strong>! Opening your email app to send this inquiry to <strong>hello@kirtanseo.in</strong>.';
    var existing = form.parentNode.querySelector('.pf-alert');
    if (existing) existing.remove();
    form.parentNode.insertBefore(alertBox, form);
    window.location.href = 'mailto:hello@kirtanseo.in?subject=' + subject + '&body=' + body;
  });
});
</script>
JS;
        $html = str_replace('</body>', $staticFormJs . "\n</body>", $html);
    }

    $destPath = $outDir . '/' . $r['dest'];
    $destDir  = dirname($destPath);
    if (!is_dir($destDir)) mkdir($destDir, 0755, true);
    file_put_contents($destPath, $html);
    echo "BUILT: /{$r['dest']} (" . strlen($html) . " bytes)\n";
}

// Build clean XML sitemap for live Vercel domain
$today = date('Y-m-d');
$xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
$smapUrls = [
    ['/', '1.0', 'weekly'],
    ['/services', '0.9', 'monthly'],
    ['/work', '0.9', 'weekly'],
    ['/journal', '0.8', 'weekly'],
    ['/contact', '0.8', 'monthly'],
];
foreach ($CASE_STUDIES as $cs) $smapUrls[] = ['/case-study/' . $cs['slug'], '0.8', 'monthly'];
foreach ($ARTICLES as $art)    $smapUrls[] = ['/article/' . $art['slug'], '0.7', 'monthly'];

foreach ($smapUrls as [$u, $prio, $freq]) {
    $xml .= "\t<url>\n\t\t<loc>{$liveBase}{$u}</loc>\n\t\t<lastmod>{$today}</lastmod>\n\t\t<changefreq>{$freq}</changefreq>\n\t\t<priority>{$prio}</priority>\n\t</url>\n";
}
$xml .= "</urlset>\n";
file_put_contents($outDir . '/sitemap.xml', $xml);
echo "BUILT: /sitemap.xml\n";

// Build clean robots.txt for live Vercel domain
$robots = "User-agent: *\nAllow: /\n\nSitemap: {$liveBase}/sitemap.xml\n";
file_put_contents($outDir . '/robots.txt', $robots);
echo "BUILT: /robots.txt\n";

echo "DONE! Static build exported to ./public/\n";
