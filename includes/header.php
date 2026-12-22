<?php
if (!isset($SITE)) {
    require_once __DIR__ . '/../config.php';
}

$pageTitle       = $pageTitle       ?? $SITE['meta_title'];
$pageDescription = $pageDescription ?? $SITE['meta_description'];
$pageKeywords    = $pageKeywords    ?? $SITE['meta_keywords'];
$pageCanonical   = $pageCanonical   ?? ($SITE['base_url'] . '/' . ltrim($pageSlug ?? '', '/'));
$pageOgType      = $pageOgType      ?? 'website';
$pageOgImage     = $pageOgImage     ?? $SITE['og_image'];
if (!preg_match('#^https?://#i', $pageOgImage)) {
    $pageOgImage = rtrim($SITE['base_url'], '/') . '/' . ltrim($pageOgImage, '/');
}
$activeNav       = $activeNav       ?? 'home';
$extraCss        = $extraCss        ?? [];
$schemaJson      = $schemaJson      ?? null;
$showPreloader   = $showPreloader   ?? true;
?>
<!doctype html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title><?= e($pageTitle) ?></title>
	<meta name="description" content="<?= e($pageDescription) ?>">
	<meta name="keywords" content="<?= e($pageKeywords) ?>">
	<meta name="author" content="<?= e($SITE['full_name']) ?>">
	<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
	<link rel="canonical" href="<?= e($pageCanonical) ?>">

	<!-- Open Graph / Facebook / LinkedIn -->
	<meta property="og:type" content="<?= e($pageOgType) ?>">
	<meta property="og:title" content="<?= e($pageTitle) ?>">
	<meta property="og:description" content="<?= e($pageDescription) ?>">
	<meta property="og:url" content="<?= e($pageCanonical) ?>">
	<meta property="og:site_name" content="<?= e($SITE['full_name']) ?> — SEO Portfolio">
	<meta property="og:image" content="<?= e($pageOgImage) ?>">
	<meta property="og:locale" content="en_IN">

	<!-- Twitter Card -->
	<meta name="twitter:card" content="summary_large_image">
	<meta name="twitter:title" content="<?= e($pageTitle) ?>">
	<meta name="twitter:description" content="<?= e($pageDescription) ?>">
	<meta name="twitter:image" content="<?= e($pageOgImage) ?>">

	<!-- Theme & Favicons -->
	<meta name="theme-color" content="#07060a">
	<link rel="icon" href="assets/img/aurem-site-icon-32x32.png" sizes="32x32">
	<link rel="icon" href="assets/img/aurem-site-icon-192x192.png" sizes="192x192">
	<link rel="apple-touch-icon" href="assets/img/aurem-site-icon-180x180.png">

	<!-- Fonts -->
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap">

	<!-- Aurem Core & Section Styles (Exact Same Design) -->
	<link rel="stylesheet" href="assets/css/aurem-base.css">
	<link rel="stylesheet" href="assets/css/aurem-components.css">
	<link rel="stylesheet" href="assets/css/style.css">
	<link rel="stylesheet" href="assets/css/aurem-banner.css">
	<link rel="stylesheet" href="assets/css/ah-hero.css">
	<link rel="stylesheet" href="assets/css/ah-about.css">
	<link rel="stylesheet" href="assets/css/ah-services.css">
	<link rel="stylesheet" href="assets/css/ah-work.css">
	<link rel="stylesheet" href="assets/css/ah-clients.css">
	<link rel="stylesheet" href="assets/css/ah-team.css">
	<link rel="stylesheet" href="assets/css/ah-journal.css">
	<link rel="stylesheet" href="assets/css/ah-footer.css">
	<?php foreach ($extraCss as $cssFile): ?>
	<link rel="stylesheet" href="<?= e($cssFile) ?>">
	<?php endforeach; ?>
	<link rel="stylesheet" href="assets/css/portfolio-pages.css">

	<!-- Structured Data (JSON-LD) for Rich SEO -->
	<script type="application/ld+json">
	{
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Person",
				"@id": "<?= e($SITE['base_url']) ?>/#person",
				"name": "<?= e($SITE['full_name']) ?>",
				"jobTitle": "<?= e($SITE['role']) ?>",
				"description": "<?= e($SITE['meta_description']) ?>",
				"url": "<?= e($SITE['base_url']) ?>/",
				"email": "mailto:<?= e($SITE['email']) ?>",
				"telephone": "<?= e($SITE['phone_raw']) ?>",
				"image": "<?= e(preg_match('#^https?://#i', $SITE['portrait_url']) ? $SITE['portrait_url'] : rtrim($SITE['base_url'], '/') . '/' . ltrim($SITE['portrait_url'], '/')) ?>",
				"address": {
					"@type": "PostalAddress",
					"addressLocality": "<?= e($SITE['city']) ?>",
					"addressCountry": "IN"
				},
				"knowsAbout": [
					"Search Engine Optimization",
					"Technical SEO",
					"On-Page SEO",
					"Off-Page SEO",
					"Local SEO",
					"Keyword Research",
					"Google Search Console",
					"Google Analytics 4",
					"Schema Markup"
				],
				"sameAs": [
					"<?= e($SITE['socials']['linkedin']) ?>",
					"<?= e($SITE['socials']['instagram']) ?>",
					"<?= e($SITE['socials']['twitter']) ?>"
				]
			},
			{
				"@type": "WebSite",
				"@id": "<?= e($SITE['base_url']) ?>/#website",
				"url": "<?= e($SITE['base_url']) ?>/",
				"name": "<?= e($SITE['full_name']) ?> — SEO Portfolio",
				"inLanguage": "en",
				"publisher": { "@id": "<?= e($SITE['base_url']) ?>/#person" }
			}
			<?php if ($schemaJson): ?>,<?= $schemaJson ?><?php endif; ?>
		]
	}
	</script>
</head>
<body class="home wp-theme-aurem">
<div class="ah-cursor" aria-hidden="true"></div>
<div class="ah-cursor-ring" aria-hidden="true"><span class="ah-cursor-ring__label"></span></div>

<div id="page" class="site site_wrapper">
<?php if ($showPreloader): ?>
<div id="ah-site-preloader" class="ah-pre" role="status" aria-live="polite" aria-label="Loading" data-repeat="quick" data-min="1200">
	<div class="ah-pre__inner">
		<span class="ah-pre__label"><?= e(strtolower($SITE['brand'])) ?></span>
		<span class="ah-pre__num" aria-hidden="true" data-ah-pre-num>000</span>
		<span class="ah-pre__bar" aria-hidden="true"><i data-ah-pre-bar></i></span>
		<span class="ah-pre__label ah-pre__label--bottom">Optimizing organic growth</span>
	</div>
</div>
<noscript><style>#ah-site-preloader{display:none!important}html.ah-pre-lock{overflow:auto!important}</style></noscript>

<style id="ah-preloader-css">
.ah-pre{--ah-pre-bg:var(--ah-ink,#07060a);--ah-pre-accent:var(--ah-ember,#ff5a2a);--ah-pre-ease:cubic-bezier(.87,0,.13,1);position:fixed;inset:0;z-index:999999;display:grid;place-items:center;background:var(--ah-pre-bg);color:var(--ah-text,#f7efe9);clip-path:inset(0 0 0 0);animation:ah-pre-failsafe .01s 10s forwards}
html.ah-pre-lock,html.ah-pre-lock body{overflow:hidden}
.ah-pre__inner{display:grid;justify-items:center;gap:18px;padding:24px;text-align:center;transition:transform .6s cubic-bezier(.55,0,1,.45),opacity .6s cubic-bezier(.55,0,1,.45)}
.ah-pre__num{font-family:var(--ah-display,"Bricolage Grotesque",system-ui,sans-serif);font-size:clamp(5rem,16vw,12rem);font-weight:700;line-height:.8;letter-spacing:-.06em;font-variant-numeric:tabular-nums;padding:0 .08em .04em;background:linear-gradient(180deg,var(--ah-gold,#ffc58f),var(--ah-pre-accent) 55%,var(--ah-crimson,#c8102e));-webkit-background-clip:text;background-clip:text;color:transparent}
.ah-pre__bar{display:block;width:min(280px,60vw);height:2px;background:var(--ah-line,rgba(255,255,255,.12));overflow:hidden}
.ah-pre__bar i{display:block;height:100%;background:var(--ah-pre-accent);transform:scaleX(0);transform-origin:left}
.ah-pre__label{font-family:var(--ah-sans,Manrope,system-ui,sans-serif);font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--ah-muted,rgba(247,239,233,.6))}
.ah-pre.is-quick .ah-pre__num{font-size:clamp(3rem,9vw,6rem)}
.ah-pre.is-quick .ah-pre__label--bottom{display:none}
.ah-pre.is-leaving{pointer-events:none}
.ah-pre.is-leaving .ah-pre__inner{transform:translateY(-30%);opacity:0}
.ah-pre.is-open{clip-path:inset(0 0 100% 0);transition:clip-path 1.1s var(--ah-pre-ease)}
@keyframes ah-pre-failsafe{to{visibility:hidden}}
@media (prefers-reduced-motion:reduce){.ah-pre__inner{transition:none}.ah-pre.is-open{clip-path:none;opacity:0;transition:opacity .4s}}
</style>

<script id="ah-preloader-js">
(function(){
	var root=document.getElementById('ah-site-preloader');if(!root)return;
	var html=document.documentElement,repeat=root.getAttribute('data-repeat'),seen=false;
	try{seen='1'===window.sessionStorage.getItem('ahPreSeen')}catch(e){}
	if(seen&&'once'===repeat){root.parentNode.removeChild(root);return}
	root.style.animation='none';html.classList.add('ah-pre-lock');window.AuremPreloader={active:true};
	var quick=seen&&'quick'===repeat;if(quick)root.classList.add('is-quick');
	var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var numEl=root.querySelector('[data-ah-pre-num]'),barEl=root.querySelector('[data-ah-pre-bar]');
	var start=Date.now(),minTime=quick?300:parseInt(root.getAttribute('data-min'),10)||0;
	var loaded='complete'===document.readyState,shown=0,target=0,finished=false;
	window.addEventListener('load',function(){loaded=true});
	window.setTimeout(function(){loaded=true},6000);
	window.setTimeout(function(){if(!finished){render(100);finish()}},9000);
	function next(){if(document.hidden){window.setTimeout(tick,100)}else{window.requestAnimationFrame(tick)}}
	function pad(v){return('00'+v).slice(-3)}
	function render(v){numEl.textContent=pad(Math.round(v));barEl.style.transform='scaleX('+(v/100)+')'}
	function finish(){
		finished=true;try{window.sessionStorage.setItem('ahPreSeen','1')}catch(e){}
		root.classList.add('is-leaving');root.setAttribute('aria-busy','false');
		window.setTimeout(function(){
			root.classList.add('is-open');html.classList.remove('ah-pre-lock');
			window.AuremPreloader.active=false;window.AuremPreloader.done=true;
			window.setTimeout(function(){document.dispatchEvent(new window.CustomEvent('aurem:preloaded'))},reduced?0:200);
		},reduced?0:350);
		window.setTimeout(function(){if(root.parentNode)root.parentNode.removeChild(root)},reduced?500:1500);
	}
	function tick(){
		if(finished)return;
		var early=Date.now()-start<minTime,cap=loaded?(early?96:100):92,speed=quick?2.2:1.2;
		target+=(cap-target)*(loaded?.14:.03)*speed;shown+=(target-shown)*Math.min(1,.2*speed);
		if(loaded&&!early&&(shown>99.5||document.hidden))shown=100;
		render(shown);if(100===shown){finish();return}next();
	}
	root.setAttribute('aria-busy','true');next();
})();
</script>
<?php endif; ?>

<div class="ah-scope ah-site-header">
	<header class="ah-nav" data-hide-on-scroll="yes" data-scroll-offset="60">
		<a href="index.php" class="ah-nav__brand ah-reveal-nav" aria-label="<?= e($SITE['full_name']) ?>">
			<svg class="ah-logo" viewBox="0 0 40 40" aria-hidden="true">
				<defs>
					<linearGradient id="ah-brand-lg" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0" style="stop-color:var(--ah-gold,#ffc58f)" />
						<stop offset=".55" style="stop-color:var(--ah-ember,#ff5a2a)" />
						<stop offset="1" style="stop-color:var(--ah-crimson,#c8102e)" />
					</linearGradient>
				</defs>
				<path d="M6 34 L20 6 L34 34" fill="none" stroke="url(#ah-brand-lg)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
				<circle cx="20" cy="26" r="3.6" fill="url(#ah-brand-lg)" />
			</svg>
			<span><?= e($SITE['brand']) ?><sup>®</sup></span>
		</a>

		<nav class="ah-nav__links ah-reveal-nav" aria-label="Primary">
			<span class="ah-nav__indicator" aria-hidden="true"></span>
			<a href="index.php" class="<?= $activeNav === 'home' ? 'is-active' : '' ?>"<?= $activeNav === 'home' ? ' aria-current="page"' : '' ?>>Home</a>
			<a href="services.php" class="<?= $activeNav === 'services' ? 'is-active' : '' ?>"<?= $activeNav === 'services' ? ' aria-current="page"' : '' ?>>Services</a>
			<a href="work.php" class="<?= $activeNav === 'work' ? 'is-active' : '' ?>"<?= $activeNav === 'work' ? ' aria-current="page"' : '' ?>>Case Studies</a>
			<a href="index.php#tools">Tools &amp; Skills</a>
			<a href="journal.php" class="<?= $activeNav === 'journal' ? 'is-active' : '' ?>"<?= $activeNav === 'journal' ? ' aria-current="page"' : '' ?>>Journal</a>
			<a href="contact.php" class="<?= $activeNav === 'contact' ? 'is-active' : '' ?>"<?= $activeNav === 'contact' ? ' aria-current="page"' : '' ?>>Contact</a>
		</nav>

		<div class="ah-nav__right">
			<div class="ah-nav__social ah-reveal-nav">
				<a href="<?= e($SITE['socials']['instagram']) ?>" target="_blank" rel="noopener" class="ah-icon-btn" data-magnetic aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" class="ah-fill" /></svg></a>
				<a href="<?= e($SITE['socials']['twitter']) ?>" target="_blank" rel="noopener" class="ah-icon-btn" data-magnetic aria-label="X / Twitter"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l14 16M19 4L5 20" stroke-linecap="round" /></svg></a>
				<a href="<?= e($SITE['socials']['linkedin']) ?>" target="_blank" rel="noopener" class="ah-icon-btn" data-magnetic aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="6.8" r="1.5" class="ah-fill" /><rect x="5.6" y="10" width="2.8" height="8.5" rx=".4" class="ah-fill" /><path class="ah-fill" d="M11 18.5V10h2.8v1.3c.6-1 1.6-1.5 2.9-1.5 2 0 3.3 1.3 3.3 3.9v4.8h-2.8v-4.3c0-1.2-.5-1.9-1.5-1.9s-1.9.7-1.9 2v4.2z" /></svg></a>
			</div>
			<div class="ah-nav__menu ah-reveal-nav">
				<button class="ah-menu-btn" type="button" data-magnetic aria-expanded="false" aria-controls="ah-site-menu" data-open="Menu" data-close="Close">
					<span class="ah-menu-btn__text">Menu</span>
					<span class="ah-menu-btn__lines" aria-hidden="true"><i></i><i></i></span>
				</button>
			</div>
		</div>
	</header>

	<div class="ah-menu ah-menu--tree" id="ah-site-menu" aria-hidden="true" data-lenis-prevent>
		<ul class="ah-menu__list">
			<li class="<?= $activeNav === 'home' ? 'is-current' : '' ?>"><a href="index.php" class="ah-menu__link<?= $activeNav === 'home' ? ' is-active' : '' ?>"><em>01</em>Home</a></li>
			<li class="<?= $activeNav === 'about' ? 'is-current' : '' ?>"><a href="index.php#about" class="ah-menu__link"><em>02</em>About Me</a></li>
			<li class="has-sub<?= $activeNav === 'services' ? ' is-current' : '' ?>">
				<a href="services.php" class="ah-menu__link<?= $activeNav === 'services' ? ' is-active' : '' ?>"><em>03</em>Services</a>
				<button type="button" class="ah-menu__toggle" aria-expanded="false" aria-controls="ah-sub-services" aria-label="Show SEO services"><i></i><i></i></button>
				<div class="ah-menu__sub" id="ah-sub-services" data-lenis-prevent>
					<p class="ah-menu__subhead">SEO Services <sup><?= count($SERVICES) ?></sup></p>
					<ul>
						<?php foreach ($SERVICES as $svc): ?>
						<li><a href="services.php#<?= e($svc['slug']) ?>" class="ah-menu__sublink"><?= e($svc['title']) ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			</li>
			<li class="has-sub<?= $activeNav === 'work' ? ' is-current' : '' ?>">
				<a href="work.php" class="ah-menu__link<?= $activeNav === 'work' ? ' is-active' : '' ?>"><em>04</em>Case Studies</a>
				<button type="button" class="ah-menu__toggle" aria-expanded="false" aria-controls="ah-sub-work" aria-label="Show case studies"><i></i><i></i></button>
				<div class="ah-menu__sub" id="ah-sub-work" data-lenis-prevent>
					<p class="ah-menu__subhead">Case Studies <sup><?= count($CASE_STUDIES) ?></sup></p>
					<ul>
						<?php foreach ($CASE_STUDIES as $cs): ?>
						<li><a href="case-study.php?slug=<?= e($cs['slug']) ?>" class="ah-menu__sublink"><?= e($cs['client']) ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			</li>
			<li><a href="index.php#tools" class="ah-menu__link"><em>05</em>Tools &amp; Skills</a></li>
			<li class="has-sub<?= $activeNav === 'journal' ? ' is-current' : '' ?>">
				<a href="journal.php" class="ah-menu__link<?= $activeNav === 'journal' ? ' is-active' : '' ?>"><em>06</em>Journal</a>
				<button type="button" class="ah-menu__toggle" aria-expanded="false" aria-controls="ah-sub-journal" aria-label="Show SEO articles"><i></i><i></i></button>
				<div class="ah-menu__sub" id="ah-sub-journal" data-lenis-prevent>
					<p class="ah-menu__subhead">SEO Notes <sup><?= count($ARTICLES) ?></sup></p>
					<ul>
						<?php foreach ($ARTICLES as $art): ?>
						<li><a href="article.php?slug=<?= e($art['slug']) ?>" class="ah-menu__sublink"><?= e($art['title']) ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			</li>
			<li class="<?= $activeNav === 'contact' ? 'is-current' : '' ?>"><a href="contact.php" class="ah-menu__link<?= $activeNav === 'contact' ? ' is-active' : '' ?>"><em>07</em>Contact</a></li>
		</ul>
		<p class="ah-menu__foot"><a href="mailto:<?= e($SITE['email']) ?>"><?= e($SITE['email']) ?></a>  ·  <?= e($SITE['city']) ?>, <?= e($SITE['country']) ?></p>
	</div>
</div>

<div id="main_content">
