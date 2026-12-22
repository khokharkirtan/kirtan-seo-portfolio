<?php
require_once __DIR__ . '/config.php';

$activeNav       = 'home';
$pageSlug        = '';
$pageTitle       = $SITE['meta_title'];
$pageDescription = $SITE['meta_description'];

// Extra JSON-LD FAQ + Service schema for rich search snippets
$schemaJson = json_encode([
    '@type' => 'ProfessionalService',
    'name'  => $SITE['full_name'] . ' — SEO Specialist',
    'url'   => $SITE['base_url'] . '/',
    'image' => $SITE['og_image'],
    'priceRange' => '$$',
    'areaServed' => ['India', 'Worldwide'],
    'address' => [
        '@type' => 'PostalAddress',
        'addressLocality' => $SITE['city'],
        'addressCountry'  => 'IN',
    ],
    'hasOfferCatalog' => [
        '@type' => 'OfferCatalog',
        'name'  => 'SEO Services',
        'itemListElement' => array_map(function($s) {
            return [
                '@type' => 'Offer',
                'itemOffered' => [
                    '@type' => 'Service',
                    'name'  => $s['title'],
                    'description' => $s['desc'],
                ],
            ];
        }, $SERVICES),
    ],
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

require_once __DIR__ . '/includes/header.php';
?>

<!-- =====================================================================
     HERO SECTION (Exact Aurem Hero Design)
     ===================================================================== -->
<div class="ah-hero-wrap ah-scope">
	<canvas class="ah-gl" aria-hidden="true"></canvas>
	<div class="ah-grain" aria-hidden="true"></div>

	<main class="ah-hero">
		<div class="ah-bigtype" aria-hidden="true">
			<div class="ah-bigtype__track">
				<span>SEO <b>✦</b> Technical <b>✦</b> On-Page <b>✦</b> Local <b>✦</b> &nbsp;</span>
				<span>SEO <b>✦</b> Technical <b>✦</b> On-Page <b>✦</b> Local <b>✦</b> &nbsp;</span>
			</div>
		</div>

		<figure class="ah-portrait">
			<div class="ah-portrait__glow" aria-hidden="true"></div>
			<div class="ah-portrait__ring" aria-hidden="true"></div>
			<div class="ah-portrait__frame">
				<img alt="<?= e($SITE['portrait_alt']) ?>" src="<?= e($SITE['portrait_url']) ?>" data-src="<?= e($SITE['portrait_url']) ?>" loading="eager" fetchpriority="high" />
			</div>
			<div class="ah-badge" aria-hidden="true">
				<svg viewBox="0 0 120 120">
					<defs><path id="ah-hero-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
					<text><textPath href="#ah-hero-circle">SEO SPECIALIST • <?= e($SITE['experience']) ?> EXP • INDIA •</textPath></text>
				</svg>
				<span class="ah-badge__core"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
			</div>
		</figure>

		<section class="ah-hero__content">
			<p class="ah-eyebrow"><span class="ah-dot"></span><?= e($SITE['availability']) ?></p>

			<h1 class="ah-headline" aria-label="I rank websites that refuse to be ignored.">
				<span class="ah-line" aria-hidden="true"><span class="ah-word">I</span> <span class="ah-word">rank</span> <span class="ah-word">websites</span></span>
				<span class="ah-line" aria-hidden="true"><span class="ah-word">that</span> <span class="ah-word ah-serif">refuse</span> <span class="ah-word">to</span></span>
				<span class="ah-line" aria-hidden="true"><span class="ah-word">be</span> <span class="ah-word ah-serif ah-accent">invisible.<svg class="ah-swoosh" viewBox="0 0 300 24" preserveAspectRatio="none"><path pathLength="1" d="M4 15 C 80 4, 170 3, 296 11" /><path pathLength="1" d="M46 20 C 130 12, 210 12, 276 17" /></svg></span></span>
			</h1>

			<p class="ah-lead">Hi, I’m <?= e($SITE['full_name']) ?> — an SEO Specialist with <?= e($SITE['experience']) ?> of hands-on experience in Technical SEO, On-Page Optimization, Local SEO, and keyword strategies that turn search clicks into real leads.</p>

			<div class="ah-actions">
				<a href="contact.php" class="ah-btn ah-btn--primary" data-magnetic>
					<span class="ah-btn__label"><span>Request SEO audit</span><span>Request SEO audit</span></span>
					<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
				</a>
				<a href="work.php" class="ah-btn ah-btn--ghost" data-magnetic>
					<span class="ah-btn__play"><svg viewBox="0 0 24 24"><path d="M9 7.5v9l7-4.5z" /></svg></span>
					<span class="ah-btn__label"><span>See case studies</span><span>See case studies</span></span>
				</a>
			</div>

			<div class="ah-meta">
				<div class="ah-avatars" aria-hidden="true">
					<span style="--c:#ff5a2a">KD</span>
					<span style="--c:#c8102e">SM</span>
					<span style="--c:#ffb07a">VS</span>
					<span class="ah-plus">+</span>
				</div>
				<p><strong>4.9/5</strong> across 18+ audited sites<br><span>with <?= e($SITE['experience']) ?> practical SEO experience</span></p>
			</div>
		</section>

		<aside class="ah-side">
			<div class="ah-card ah-story" role="group" aria-label="SEO highlights">
				<div class="ah-card__in">
					<div class="ah-story__bars" aria-hidden="true"><span><i></i></span><span><i></i></span><span><i></i></span></div>
					<div class="ah-story__visual" aria-hidden="true"><span class="ah-orb"></span><span class="ah-orb ah-orb--2"></span></div>
					<div class="ah-story__slides">
						<?php foreach ($HERO_SLIDES as $idx => $slide): ?>
						<div class="ah-story__slide<?= $idx === 0 ? ' is-active' : '' ?>">
							<p class="ah-story__num"><span data-count="<?= e($slide['count']) ?>"><?= e($slide['count']) ?></span><sup><?= e($slide['sup']) ?></sup></p>
							<p class="ah-story__text"><?= e($slide['text']) ?></p>
						</div>
						<?php endforeach; ?>
					</div>
				</div>
			</div>

			<div class="ah-card ah-partners">
				<div class="ah-card__in">
					<p class="ah-partners__title">Core SEO stack <span>→</span></p>
					<div class="ah-marquee">
						<div class="ah-marquee__track"><span class="l1">Search Console</span><span class="l2">AHREFS</span><span class="l3">semrush.</span><span class="l4">GA4°</span><span class="l1">Search Console</span><span class="l2">AHREFS</span><span class="l3">semrush.</span><span class="l4">GA4°</span></div>
					</div>
					<div class="ah-marquee ah-marquee--rev">
						<div class="ah-marquee__track"><span class="l3">ScreamingFrog</span><span class="l4">LOOKER</span><span class="l1">RankMath</span><span class="l2">SCHEMA</span><span class="l3">ScreamingFrog</span><span class="l4">LOOKER</span><span class="l1">RankMath</span><span class="l2">SCHEMA</span></div>
					</div>
				</div>
			</div>
		</aside>
	</main>
</div>

<!-- =====================================================================
     SECTION 01: ABOUT ME (Exact Aurem About Design)
     ===================================================================== -->
<section class="ah-about ah-scope" id="about" aria-labelledby="ah-about-title">
	<div class="ah-about__bg" aria-hidden="true">
		<span class="ah-about__glow"></span>
		<span class="ah-about__glow ah-about__glow--2"></span>
	</div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="ah-about__inner">
		<header class="ah-about__head">
			<p class="ah-label"><span class="ah-label__num">(01)</span> About me</p>
			<span class="ah-rule" aria-hidden="true"></span>
			<p class="ah-label">Since <?= e($SITE['since_year']) ?> — <?= e($SITE['city']) ?> / Remote</p>
		</header>

		<h2 class="ah-statement" id="ah-about-title">I’m a <em>data-driven SEO</em> specialist <span class="ah-pill ah-pill--orb" aria-hidden="true"><i></i></span> with <?= e($SITE['experience']) ?> of hands-on work — turning slow, buried pages into organic assets that <em>rank</em> <span class="ah-pill ah-pill--star" aria-hidden="true">✦</span> and convert consistently.</h2>

		<div class="ah-about__grid">
			<div class="ah-about__visual">
				<div class="ah-about__arch">
					<canvas class="ah-about-gl" aria-hidden="true"></canvas>
					<div class="ah-about__arch-label">
						<span>Exp.</span>
						<strong data-year="1.5">1.5y</strong>
					</div>
				</div>

				<div class="ah-card ah-about__float">
					<div class="ah-card__in">
						<p class="ah-about__float-kicker"><span class="ah-dot"></span>Currently optimizing</p>
						<div class="ah-ticker" aria-live="off">
							<ul class="ah-ticker__list">
								<li><strong>Kaveri Dental</strong> Local Map Pack</li>
								<li><strong>Swastik Metals</strong> Technical Audit</li>
								<li><strong>Vastu Homes</strong> Topic Clusters</li>
								<li><strong>Veda Skin</strong> Product Schema</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="ah-badge ah-about__badge" aria-hidden="true">
					<svg viewBox="0 0 120 120">
						<defs><path id="ah-about-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
						<text><textPath href="#ah-about-circle">WHITE-HAT SEO • RESULTS FIRST • <?= e($SITE['since_year']) ?> •</textPath></text>
					</svg>
					<span class="ah-badge__core ah-badge__core--star">✦</span>
				</div>
			</div>

			<div class="ah-about__content">
				<p class="ah-about__lead">No guesswork, no spammy backlinks, no fluff reports. You work directly with me — from the initial crawl audit and keyword mapping to on-page execution, GBP optimization, and monthly GA4 reporting.</p>

				<ul class="ah-values">
					<li class="ah-value">
						<span class="ah-value__num">01</span>
						<div class="ah-value__body">
							<h3 class="ah-value__title">Intent before traffic</h3>
							<p class="ah-value__text">Chasing empty volume wastes time. I target high-intent queries that bring real inquiries, calls, and sales.</p>
						</div>
						<span class="ah-value__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</li>
					<li class="ah-value">
						<span class="ah-value__num">02</span>
						<div class="ah-value__body">
							<h3 class="ah-value__title">Clean technical basics</h3>
							<p class="ah-value__text">Fast loading, proper canonicals, crisp schema markup, and clean URL structures on PHP, WordPress &amp; Shopify.</p>
						</div>
						<span class="ah-value__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</li>
					<li class="ah-value">
						<span class="ah-value__num">03</span>
						<div class="ah-value__body">
							<h3 class="ah-value__title">Measured by real growth</h3>
							<p class="ah-value__text">Every month shows what improved in Search Console, which pages gained clicks, and what we tackle next.</p>
						</div>
						<span class="ah-value__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</li>
				</ul>

				<div class="ah-stats">
					<div class="ah-stat">
						<p class="ah-stat__num"><span data-count="15" data-decimals="1">1.5</span><sup>yrs</sup></p>
						<p class="ah-stat__label">SEO experience</p>
					</div>
					<div class="ah-stat">
						<p class="ah-stat__num"><span data-count="18">18</span><sup>+</sup></p>
						<p class="ah-stat__label">Sites optimized</p>
					</div>
					<div class="ah-stat">
						<p class="ah-stat__num"><span data-count="250">250</span><sup>+</sup></p>
						<p class="ah-stat__label">Page 1 keywords</p>
					</div>
				</div>

				<div class="ah-about__cta">
					<a href="contact.php" class="ah-btn ah-btn--primary" data-magnetic>
						<span class="ah-btn__label"><span>Let’s work together</span><span>Let’s work together</span></span>
						<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</a>
					<a href="work.php" class="ah-link">View case studies <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
				</div>
			</div>
		</div>
	</div>

	<div class="ah-band" aria-label="SEO Capabilities">
		<div class="ah-band__row">
			<div class="ah-band__track"><span>Keyword Research</span><b>✦</b><span>On-Page SEO</span><b>✦</b><span>Technical Audits</span><b>✦</b><span>Local SEO &amp; GBP</span><b>✦</b><span>Link Building</span><b>✦</b><span>Schema Markup</span><b>✦</b><span aria-hidden="true">Keyword Research</span><b>✦</b><span aria-hidden="true">On-Page SEO</span><b>✦</b><span aria-hidden="true">Technical Audits</span><b>✦</b><span aria-hidden="true">Local SEO &amp; GBP</span><b>✦</b><span aria-hidden="true">Link Building</span><b>✦</b><span aria-hidden="true">Schema Markup</span><b>✦</b></div>
		</div>
		<div class="ah-band__row ah-band__row--alt" aria-hidden="true">
			<div class="ah-band__track"><span>Rankings that last</span><b>✦</b><span>Clicks that convert</span><b>✦</b><span>Code that crawls</span><b>✦</b><span>Growth that compounds</span><b>✦</b><span>Rankings that last</span><b>✦</b><span>Clicks that convert</span><b>✦</b><span>Code that crawls</span><b>✦</b><span>Growth that compounds</span><b>✦</b></div>
		</div>
	</div>
</section>

<!-- =====================================================================
     SECTION 02 & 03: SEO SERVICES & PROCESS (Exact Aurem Services Design)
     ===================================================================== -->
<section class="ah-services ah-scope" id="services" aria-labelledby="ah-services-title">
	<div class="ah-services__bg" aria-hidden="true">
		<span class="ah-services__glow"></span>
		<span class="ah-services__glow ah-services__glow--2"></span>
	</div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="ah-services__inner">
		<header class="ah-about__head ah-services__head">
			<p class="ah-label"><span class="ah-label__num">(02)</span> SEO Services</p>
			<span class="ah-rule" aria-hidden="true"></span>
			<p class="ah-label">Five core pillars — end-to-end</p>
		</header>

		<div class="ah-services__intro">
			<h2 class="ah-services__title" id="ah-services-title">Everything your site needs to <em>rank higher</em> — done cleanly.</h2>
			<div class="ah-services__aside">
				<p>Choose a one-time audit, a focused technical cleanup, or monthly organic growth support. Clear deliverables, honest timelines, zero jargon.</p>
				<a href="contact.php" class="ah-btn ah-btn--ghost" data-magnetic>
					<span class="ah-btn__play"><svg viewBox="0 0 24 24"><path d="M12 5v11M7 11l5 5 5-5M6 19h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg></span>
					<span class="ah-btn__label"><span>Get free site audit</span><span>Get free site audit</span></span>
				</a>
				<a href="services.php" class="ah-link">Explore all services <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
			</div>
		</div>

		<ol class="ah-svc__list">
			<?php foreach ($SERVICES as $i => $svc): $pid = 'ah-svc-p' . ($i + 1); ?>
			<li class="ah-svc__row" data-img="<?= e($svc['img']) ?>">
				<button class="ah-svc__head" type="button" aria-expanded="false" aria-controls="<?= e($pid) ?>">
					<span class="ah-svc__num"><?= e($svc['num']) ?></span>
					<span class="ah-svc__title"><span class="ah-svc__title-i"><?= e($svc['title']) ?></span></span>
					<span class="ah-svc__tags">
						<?php foreach ($svc['tags'] as $tag): ?>
						<span><?= e($tag) ?></span>
						<?php endforeach; ?>
					</span>
					<span class="ah-svc__toggle" aria-hidden="true"><i></i><i></i></span>
				</button>
				<div class="ah-svc__panel" id="<?= e($pid) ?>" role="region" aria-label="<?= e($svc['title']) ?>">
					<div class="ah-svc__panel-in">
						<p class="ah-svc__desc"><?= e($svc['desc']) ?></p>
						<ul class="ah-svc__deliver">
							<?php foreach ($svc['deliver'] as $d): ?>
							<li><?= e($d) ?></li>
							<?php endforeach; ?>
						</ul>
						<div class="ah-svc__meta"><span>Timeline</span><strong><?= e($svc['timeline']) ?></strong></div>
						<figure class="ah-svc__thumb ah-duo"><img decoding="async" loading="lazy" alt="<?= e($svc['alt']) ?>" src="<?= e($svc['img']) ?>" /></figure>
					</div>
				</div>
			</li>
			<?php endforeach; ?>
		</ol>
	</div>

	<canvas class="ah-svc-gl" aria-hidden="true"></canvas>

	<div class="ah-process" aria-labelledby="ah-process-title">
		<div class="ah-process__track">
			<div class="ah-process__intro">
				<p class="ah-label"><span class="ah-label__num">(03)</span> Process</p>
				<h3 class="ah-process__title" id="ah-process-title">How I <em>rank</em> sites</h3>
				<p class="ah-process__text">A repeatable 5-step SEO workflow from initial crawl audit to steady monthly traffic and lead growth.</p>
				<p class="ah-process__hint" aria-hidden="true"><span></span>Scroll to explore</p>
			</div>

			<?php foreach ($PROCESS_STEPS as $step): ?>
			<article class="ah-card ah-step">
				<div class="ah-card__in">
					<span class="ah-step__big" aria-hidden="true"><?= e($step['num']) ?></span>
					<span class="ah-step__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><?= $step['svg'] ?></svg></span>
					<h4 class="ah-step__title"><?= e($step['title']) ?></h4>
					<p class="ah-step__text"><?= e($step['text']) ?></p>
					<p class="ah-step__meta"><span><?= e($step['meta']) ?></span><?= e($step['sub']) ?></p>
				</div>
			</article>
			<?php endforeach; ?>
		</div>

		<div class="ah-process__bar" aria-hidden="true">
			<span class="ah-process__count"><b>01</b> / 05</span>
			<span class="ah-process__line"><i></i></span>
		</div>
	</div>

	<div class="ah-svc-cta">
		<div class="ah-svc-cta__inner">
			<div>
				<p class="ah-label">Want to grow organic traffic?</p>
				<p class="ah-svc-cta__title">
					<span class="ah-svc-cta__line"><span>Let’s put you on</span></span>
					<span class="ah-svc-cta__line"><span><em>page one.</em></span></span>
				</p>
				<a href="mailto:<?= e($SITE['email']) ?>" class="ah-link"><?= e($SITE['email']) ?> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
			</div>
			<a href="contact.php" class="ah-round-btn" data-magnetic aria-label="START SEO AUDIT">
				<svg class="ah-round-btn__ring" viewBox="0 0 200 200" aria-hidden="true">
					<defs><path id="ah-cta-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
					<text><textPath href="#ah-cta-ring">START SEO AUDIT • START SEO AUDIT •</textPath></text>
				</svg>
				<span class="ah-round-btn__core"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
			</a>
		</div>
	</div>
</section>

<!-- =====================================================================
     SECTION 04: SELECTED SEO CASE STUDIES (Exact Aurem Work Design)
     ===================================================================== -->
<section class="ah-work ah-scope" id="work" aria-labelledby="ah-work-title">
	<div class="ah-work__bg" aria-hidden="true"><span class="ah-work__glow"></span></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="ah-work__inner">
		<header class="ah-about__head ah-work__head">
			<p class="ah-label"><span class="ah-label__num">(04)</span> Case studies</p>
			<span class="ah-rule" aria-hidden="true"></span>
			<p class="ah-label">2025 — 2026</p>
		</header>

		<div class="ah-work__intro">
			<h2 class="ah-work__title" id="ah-work-title">Results that <em>speak</em> for themselves.<sup class="ah-work__count">(12)</sup></h2>
			<p class="ah-work__lead">A selection of SEO campaigns I’ve worked on across local service, B2B industrial, real estate, and e-commerce. Hover a card to view in full colour.</p>
		</div>
	</div>

	<div class="ah-stack">
		<?php foreach ($CASE_STUDIES as $idx => $cs): ?>
		<article class="ah-proj" style="--i:<?= $idx ?>">
			<div class="ah-proj__card" data-cursor-label="View case">
				<a href="case-study.php?slug=<?= e($cs['slug']) ?>" class="ah-proj__link" aria-label="<?= e($cs['client']) ?> — <?= e(strip_tags($cs['headline'])) ?>"></a>
				<div class="ah-proj__media">
					<div class="ah-proj__layer ah-duo"><img decoding="async" loading="lazy" alt="<?= e($cs['alt']) ?>" src="<?= e($cs['img']) ?>" /></div>
					<div class="ah-proj__layer ah-proj__color" aria-hidden="true"><img decoding="async" loading="lazy" alt="" src="<?= e($cs['img']) ?>" /></div>
				</div>
				<div class="ah-proj__shade" aria-hidden="true"></div>
				<div class="ah-proj__top">
					<span class="ah-proj__idx"><?= str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT) ?> <i>/ 0<?= count($CASE_STUDIES) ?></i></span>
					<span class="ah-proj__tags">
						<?php foreach ($cs['tags'] as $tag): ?>
						<span><?= e($tag) ?></span>
						<?php endforeach; ?>
					</span>
					<span class="ah-proj__year"><?= e($cs['year']) ?></span>
				</div>
				<div class="ah-proj__bottom">
					<div class="ah-proj__heading">
						<p class="ah-proj__client"><?= e($cs['client']) ?></p>
						<h3 class="ah-proj__title"><?= $cs['headline'] ?></h3>
					</div>
					<ul class="ah-proj__results">
						<?php foreach ($cs['metrics'] as $m): ?>
						<li>
							<strong><span data-count="<?= e($m['count']) ?>"<?= $m['decimals'] !== '' ? ' data-decimals="' . e($m['decimals']) . '"' : '' ?>><?= e($m['count']) ?></span><?= e($m['suffix']) ?></strong>
							<span><?= e($m['label']) ?></span>
						</li>
						<?php endforeach; ?>
					</ul>
				</div>
			</div>
		</article>
		<?php endforeach; ?>
	</div>

	<div class="ah-reel">
		<div class="ah-reel__head">
			<p class="ah-label"><span class="ah-label__num">+<?= count($REEL_PROJECTS) ?></span> More audits &amp; projects</p>
			<p class="ah-reel__hint" aria-hidden="true"><span>←</span> Drag to explore <span>→</span></p>
		</div>
		<div class="ah-reel__viewport" data-cursor-label="Drag">
			<div class="ah-reel__track">
				<?php foreach ($REEL_PROJECTS as $rp): ?>
				<a href="work.php" class="ah-reel__item">
					<figure class="ah-duo"><img decoding="async" loading="lazy" alt="<?= e($rp['title']) ?> SEO project" src="<?= e($rp['img']) ?>" /></figure>
					<p><strong><?= e($rp['title']) ?></strong><span><?= e($rp['cat']) ?></span></p>
				</a>
				<?php endforeach; ?>
			</div>
		</div>
	</div>

	<div class="ah-work__all">
		<a href="work.php" class="ah-btn ah-btn--primary" data-magnetic>
			<span class="ah-btn__label"><span>View all case studies</span><span>View all case studies</span></span>
			<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
		</a>
	</div>
</section>

<!-- =====================================================================
     SECTION 05: CLIENTS / INDUSTRIES WALL (Exact Aurem Clients Design)
     ===================================================================== -->
<section class="ah-clients ah-scope" id="clients" aria-labelledby="ah-clients-title">
	<div class="ah-grain" aria-hidden="true"></div>
	<div class="ah-clients__inner">
		<header class="ah-about__head ah-clients__head">
			<p class="ah-label"><span class="ah-label__num">(05)</span> Niches &amp; Industries</p>
			<span class="ah-rule" aria-hidden="true"></span>
			<p class="ah-label">Local businesses to B2B &amp; D2C</p>
		</header>

		<div class="ah-clients__intro">
			<h2 class="ah-clients__title" id="ah-clients-title">Industries I’ve helped <em>grow</em> organically.</h2>
			<ul class="ah-clients__stats">
				<li><strong><span data-count="18">18</span>+</strong><span>Sites audited</span></li>
				<li><strong><span data-count="140">140</span>%</strong><span>Avg. traffic lift</span></li>
			</ul>
		</div>

		<ul class="ah-client-wall" role="list">
			<li class="ah-client ah-client--northwind">
				<svg viewBox="0 0 230 48" role="img" aria-label="Healthcare"><circle class="d" pathLength="1" cx="24" cy="24" r="20" /><g class="ah-lg-spin"><path class="d acc" pathLength="1" d="M24 5 L29.5 24 L18.5 24 Z" /><path class="d" pathLength="1" d="M18.5 24 L24 43 L29.5 24" /></g><text class="t t-display" x="58" y="33" font-size="25">Healthcare</text></svg>
				<p class="ah-client__meta"><span>Local SEO</span><span>Map Pack →</span></p>
			</li>
			<li class="ah-client ah-client--lumen">
				<svg viewBox="0 0 230 48" role="img" aria-label="REAL ESTATE"><circle class="d acc" pathLength="1" cx="24" cy="24" r="7" /><path class="d ah-lg-rays" pathLength="1" d="M24 3v8M38.8 9.2l-5.6 5.6M45 24h-8M38.8 38.8l-5.6-5.6M24 45v-8M9.2 38.8l5.6-5.6M3 24h8M9.2 9.2l5.6 5.6" /><text class="t t-sans" x="58" y="32" font-size="19" letter-spacing="4">REALTY</text></svg>
				<p class="ah-client__meta"><span>Lead Gen</span><span>Clusters →</span></p>
			</li>
			<li class="ah-client ah-client--halcyon">
				<svg viewBox="0 0 230 48" role="img" aria-label="D2C Retail"><path class="d ah-lg-wings" pathLength="1" d="M4 26 Q14 10 24 24 Q34 10 44 26" /><path class="d acc" pathLength="1" d="M6 38 Q15 32 24 38 T42 38" /><text class="t t-serif-i" x="58" y="34" font-size="30">D2C Store</text></svg>
				<p class="ah-client__meta"><span>Shopify</span><span>Schema →</span></p>
			</li>
			<li class="ah-client ah-client--orbit">
				<svg viewBox="0 0 230 48" role="img" aria-label="SaaS Tech"><circle class="d" pathLength="1" cx="24" cy="24" r="8" /><ellipse class="d" pathLength="1" cx="24" cy="24" rx="21" ry="8" transform="rotate(-20 24 24)" /><circle class="f" r="3"><animateMotion dur="5s" repeatCount="indefinite" path="M4.27 31.18 A21 8 -20 1 1 43.73 16.82 A21 8 -20 1 1 4.27 31.18" /></circle><text class="t t-display t-heavy" x="58" y="33" font-size="25" letter-spacing="1">SaaS°</text></svg>
				<p class="ah-client__meta"><span>B2B Tech</span><span>Content →</span></p>
			</li>
			<li class="ah-client ah-client--mirage">
				<svg viewBox="0 0 230 48" role="img" aria-label="Travel"><circle class="d acc ah-lg-sun" pathLength="1" cx="33" cy="13" r="6" /><path class="d" pathLength="1" d="M3 38 Q14 22 25 31 Q33 37 45 27" /><path class="d" pathLength="1" d="M3 44 H45" /><text class="t t-serif" x="58" y="34" font-size="30">Travel</text></svg>
				<p class="ah-client__meta"><span>Blogs</span><span>Traffic →</span></p>
			</li>
			<li class="ah-client ah-client--kova">
				<svg viewBox="0 0 230 48" role="img" aria-label="Fitness"><path class="d ah-lg-hex" pathLength="1" d="M24 3 L42.2 13.5 V34.5 L24 45 L5.8 34.5 V13.5 Z" /><path class="d acc" pathLength="1" d="M18 14 V34 M30 14 L18 25 L30 34" /><text class="t t-display t-heavy" x="58" y="34" font-size="25" letter-spacing="2">FITNESS</text></svg>
				<p class="ah-client__meta"><span>Local</span><span>GBP →</span></p>
			</li>
			<li class="ah-client ah-client--vertex">
				<svg viewBox="0 0 230 48" role="img" aria-label="Metals & Mfg"><path class="d" pathLength="1" d="M7 40 L24 8 L41 40 Z" /><circle class="f ah-lg-dot" cx="24" cy="8" r="4" /><circle class="f ah-lg-dot" cx="41" cy="40" r="4" /><circle class="f ah-lg-dot" cx="7" cy="40" r="4" /><text class="t t-display" x="58" y="33" font-size="24">B2B<tspan class="t-acc">&amp;</tspan>Mfg</text></svg>
				<p class="ah-client__meta"><span>Industrial</span><span>Audit →</span></p>
			</li>
			<li class="ah-client ah-client--solace">
				<svg viewBox="0 0 230 48" role="img" aria-label="Skincare"><path class="d ah-lg-moon" pathLength="1" d="M28 5 A19 19 0 1 0 43 35 A15 15 0 1 1 28 5 Z" /><path class="d acc ah-lg-star" pathLength="1" d="M40 6 V14 M36 10 H44" /><text class="t t-sans t-semi" x="58" y="32" font-size="20" letter-spacing="5">BEAUTY</text></svg>
				<p class="ah-client__meta"><span>E-Comm</span><span>On-Page →</span></p>
			</li>
			<li class="ah-client ah-client--sonora">
				<svg viewBox="0 0 230 48" role="img" aria-label="Audio & Gadgets"><g class="ah-lg-bars"><path class="d" pathLength="1" d="M7 19 V29" /><path class="d" pathLength="1" d="M15.5 12 V36" /><path class="d acc" pathLength="1" d="M24 5 V43" /><path class="d" pathLength="1" d="M32.5 13 V35" /><path class="d" pathLength="1" d="M41 20 V28" /></g><text class="t t-display" x="58" y="33" font-size="25">Audio</text></svg>
				<p class="ah-client__meta"><span>Reviews</span><span>CTR →</span></p>
			</li>
			<li class="ah-client ah-client--tempo">
				<svg viewBox="0 0 230 48" role="img" aria-label="Education"><circle class="d" pathLength="1" cx="24" cy="24" r="19" /><path class="d" pathLength="1" d="M24 24 L32 29" /><path class="d acc ah-lg-hand" pathLength="1" d="M24 24 V10" /><circle class="f" cx="24" cy="24" r="2.6" /><text class="t t-serif-i" x="58" y="34" font-size="30">EdTech</text></svg>
				<p class="ah-client__meta"><span>Pillar</span><span>Links →</span></p>
			</li>
			<li class="ah-client ah-client--voltaic">
				<svg viewBox="0 0 230 48" role="img" aria-label="Solar Energy"><path class="d acc ah-lg-bolt" pathLength="1" d="M28 3 L9 27 H23 L19 45 L39 19 H25 Z" /><text class="t t-display t-heavy" x="58" y="33" font-size="25">Solar</text></svg>
				<p class="ah-client__meta"><span>Technical</span><span>CWV →</span></p>
			</li>

			<li class="ah-client ah-client--cta">
				<a href="contact.php" class="ah-client__cta" data-cursor-label="Say hi">
					<span class="ah-client__cta-plus" aria-hidden="true"><i></i><i></i></span>
					<span class="ah-client__cta-text">Your site <em>next?</em></span>
				</a>
			</li>
		</ul>
	</div>
</section>

<!-- =====================================================================
     SECTION 06: SEO TOOLS & SKILLS DECK (Exact Aurem Team Flip-Card Deck)
     ===================================================================== -->
<section class="ah-team ah-scope" id="tools" aria-labelledby="ah-tools-title">
	<div class="ah-team__bg" aria-hidden="true"><span class="ah-team__glow"></span></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="ah-team__inner">
		<header class="ah-about__head ah-team__head">
			<p class="ah-label"><span class="ah-label__num">(06)</span> Tools &amp; Skills</p>
			<span class="ah-rule" aria-hidden="true"></span>
			<p class="ah-label">Daily SEO stack · Hands-on</p>
		</header>
		<div class="ah-team__intro">
			<h2 class="ah-team__title" id="ah-tools-title">The stack behind the <em>rankings.</em></h2>
			<p class="ah-team__lead">Practical tools I use every single week to audit, optimize, and report growth. Tap any card to flip and see how I use it.</p>
		</div>
	</div>

	<div class="ah-deck" style="--n:7">
		<p class="ah-deck__hint" aria-hidden="true"><span></span>Scroll to deal the deck</p>
		<ul class="ah-deck__cards" role="list">
			<?php foreach ($TOOL_CARDS as $card): ?>
			<li class="ah-member" data-cursor-label="Flip">
				<div class="ah-member__deal">
					<div class="ah-member__inner">
						<div class="ah-member__face ah-member__front">
							<figure class="ah-member__photo ah-duo"><img decoding="async" loading="lazy" alt="<?= e($card['name']) ?> — <?= e($card['role']) ?>" src="<?= e($card['img']) ?>" /></figure>
							<span class="ah-member__num"><?= e($card['num']) ?></span>
							<div class="ah-member__info">
								<h3 class="ah-member__name"><?= e($card['name']) ?></h3>
								<p class="ah-member__role"><?= e($card['role']) ?></p>
							</div>
						</div>
						<div class="ah-member__face ah-member__back">
							<span class="ah-member__num"><?= e($card['num']) ?></span>
							<h3 class="ah-member__name"><?= e($card['name']) ?></h3>
							<p class="ah-member__role"><?= e($card['role']) ?></p>
							<p class="ah-member__bio"><?= e($card['bio']) ?></p>
							<p class="ah-member__fact"><span>Highlight</span><?= e($card['fact']) ?></p>
							<p class="ah-member__social">
								<?php foreach ($card['tags'] as $t): ?>
								<a href="services.php" aria-label="<?= e($t) ?>"><?= e($t) ?></a>
								<?php endforeach; ?>
							</p>
						</div>
					</div>
				</div>
				<button class="ah-member__flip" type="button" aria-pressed="false" aria-label="More about <?= e($card['name']) ?>"><i></i><i></i></button>
			</li>
			<?php endforeach; ?>

			<li class="ah-member ah-member--join" data-cursor-label="Audit">
				<div class="ah-member__deal">
					<div class="ah-member__inner">
						<a href="contact.php" class="ah-member__face ah-member__front ah-member__join">
							<span class="ah-orb" aria-hidden="true"></span>
							<span class="ah-member__num">07</span>
							<span class="ah-member__join-big">Hire<em>?</em></span>
							<span class="ah-member__join-pill"><span class="ah-dot"></span>Available now</span>
							<span class="ah-member__join-link">Book free audit →</span>
						</a>
					</div>
				</div>
			</li>
		</ul>
	</div>
</section>

<!-- =====================================================================
     SECTION 07: SEO JOURNAL / NOTES (Exact Aurem Journal Design)
     ===================================================================== -->
<section class="ah-journal ah-scope" id="journal" aria-labelledby="ah-journal-title">
	<div class="ah-grain" aria-hidden="true"></div>
	<div class="ah-journal__inner">
		<header class="ah-about__head ah-journal__head">
			<p class="ah-label"><span class="ah-label__num">(07)</span> SEO Notes</p>
			<span class="ah-rule" aria-hidden="true"></span>
			<p class="ah-label">Checklists, guides &amp; experiments</p>
		</header>

		<div class="ah-journal__intro">
			<h2 class="ah-journal__title" id="ah-journal-title">Notes from the <em>SERPs.</em></h2>
			<div class="ah-journal__filters" role="group" aria-label="Filter SEO articles">
				<?php
				$catCounts = ['all' => count($ARTICLES)];
				$catLabels = ['all' => 'All'];
				foreach ($ARTICLES as $a) {
					$catCounts[$a['cat']] = ($catCounts[$a['cat']] ?? 0) + 1;
					$catLabels[$a['cat']] = $a['cat_lbl'];
				}
				foreach ($catCounts as $slug => $cnt):
				?>
				<button type="button" class="ah-chip<?= $slug === 'all' ? ' is-active' : '' ?>" data-filter="<?= e($slug) ?>" aria-pressed="<?= $slug === 'all' ? 'true' : 'false' ?>"><?= e($catLabels[$slug]) ?> <sup><?= $cnt ?></sup></button>
				<?php endforeach; ?>
				<a href="journal.php" class="ah-link ah-journal__all">All articles <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
			</div>
		</div>

		<?php $first = $ARTICLES[0]; ?>
		<div class="ah-journal__grid">
			<div class="ah-stage" aria-hidden="true">
				<a href="article.php?slug=<?= e($first['slug']) ?>" class="ah-stage__media" tabindex="-1" data-cursor-label="Read">
					<div class="ah-stage__slices" style="background-image:url('<?= e($first['img']) ?>')"></div>
					<span class="ah-stage__cat"><?= e($first['cat_lbl']) ?></span>
				</a>
				<div class="ah-stage__body">
					<p class="ah-stage__meta"><span class="ah-stage__date"><?= e($first['date']) ?></span><span class="ah-stage__read"><?= e($first['read']) ?></span></p>
					<h3 class="ah-stage__title"><span class="ah-stage__title-i"><?= e($first['title']) ?></span></h3>
					<p class="ah-stage__excerpt"><?= e($first['excerpt']) ?></p>
					<div class="ah-stage__foot">
						<p class="ah-stage__author"><img decoding="async" alt="<?= e($first['author']) ?>" src="<?= e($first['avatar']) ?>" /><span><?= e($first['author']) ?></span></p>
						<a href="article.php?slug=<?= e($first['slug']) ?>" class="ah-link" tabindex="-1">Read article <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
					</div>
				</div>
			</div>

			<ol class="ah-posts">
				<?php foreach ($ARTICLES as $idx => $art): ?>
				<li class="ah-post" data-cat="<?= e($art['cat']) ?>"
					data-img="<?= e($art['img']) ?>"
					data-date="<?= e($art['date']) ?>"
					data-read="<?= e($art['read']) ?>"
					data-author="<?= e($art['author']) ?>"
					data-avatar="<?= e($art['avatar']) ?>"
					data-excerpt="<?= e($art['excerpt']) ?>">
					<a href="article.php?slug=<?= e($art['slug']) ?>" class="ah-post__link">
						<span class="ah-post__num"><?= str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT) ?></span>
						<span class="ah-post__main">
							<span class="ah-post__cat"><?= e($art['cat_lbl']) ?></span>
							<span class="ah-post__title"><?= e($art['title']) ?></span>
							<span class="ah-post__meta"><?= e($art['date']) ?> · <?= e($art['read']) ?></span>
						</span>
						<span class="ah-post__arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</a>
					<span class="ah-post__bar" aria-hidden="true"><i></i></span>
				</li>
				<?php endforeach; ?>
			</ol>
		</div>

		<form class="ah-news" action="contact.php" method="get" novalidate>
			<div class="ah-news__copy">
				<p class="ah-label"><span class="ah-label__num">✦</span> Free Quick Audit</p>
				<p class="ah-news__title">Drop your email. <em>Get 3 quick SEO wins.</em></p>
			</div>
			<div class="ah-news__field">
				<label class="ah-news__label" for="ah-audit-email">Your email</label>
				<input id="ah-audit-email" class="ah-news__input" type="email" name="email" placeholder="you@company.com" autocomplete="email" required />
				<span class="ah-news__line" aria-hidden="true"></span>
				<button type="submit" class="ah-btn ah-btn--primary ah-news__btn">
					<span class="ah-btn__label"><span>Get audit</span><span>Get audit</span></span>
					<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
				</button>
				<p class="ah-news__msg" role="status" aria-live="polite"></p>
			</div>
		</form>
	</div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
