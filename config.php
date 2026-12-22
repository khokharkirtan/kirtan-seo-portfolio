<?php
/**
 * =========================================================================
 *  SEO Portfolio Configuration — Edit ALL your personal details right here!
 * =========================================================================
 *  Change your name, brand, email, phone, social links, experience,
 *  case studies, skills, and articles in this single file.
 */

$SITE = [
    // Identity (Update these to your own details)
    'brand'        => 'Kirtan',                 // Header wordmark & giant footer name
    'full_name'    => 'Kirtan',                 // Full name for Schema & bio
    'role'         => 'SEO Specialist',
    'experience'   => '1.5+ Years',
    'since_year'   => '2025',
    'availability' => 'Open to SEO roles & freelance projects',
    'city'         => 'Ahmedabad',
    'country'      => 'India',
    'timezone'     => 'Asia/Kolkata',
    'tz_label'     => 'Ahmedabad · GMT+5:30',
    'address'      => "SG Highway, Prahlad Nagar\nAhmedabad, Gujarat 380015\nIndia",

    // Contact Details
    'email'        => 'hello@kirtanseo.in',
    'phone_raw'    => '+919876543210',
    'phone_label'  => '+91 98765 43210',
    'whatsapp'     => 'https://wa.me/919876543210',

    // Base URL (Update when uploading to live domain, e.g. 'https://yourdomain.com')
    'base_url'     => (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http')
                    . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')
                    . rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/'),

    // Hero Portrait Image (Custom local editorial portrait)
    'portrait_url' => 'assets/img/hero-portrait-kirtan.jpg',
    'portrait_alt' => 'Kirtan — SEO Specialist with 1.5 years of experience',

    // Social Links
    'socials' => [
        'linkedin'  => 'https://www.linkedin.com/',
        'instagram' => 'https://www.instagram.com/',
        'twitter'   => 'https://x.com/',
        'github'    => 'https://github.com/',
    ],

    // Default SEO Meta Tags
    'meta_title'       => 'Kirtan — SEO Specialist (1.5+ Years Experience) | Technical, On-Page & Local SEO',
    'meta_description' => 'Portfolio of Kirtan, an SEO Specialist with 1.5+ years of hands-on experience in Technical SEO, On-Page Optimization, Keyword Research, Local SEO, and Organic Traffic Growth.',
    'meta_keywords'    => 'SEO Specialist Portfolio, SEO Executive India, 1.5 Years SEO Experience, Technical SEO, On-Page SEO, Off-Page SEO, Local SEO, Keyword Research, Google Search Console, GA4',
    'og_image'         => 'assets/img/case-technical-seo.jpg',
    'year'             => '2026',
];

/**
 * Helper to generate clean relative URLs inside the project.
 */
function url(string $path = ''): string {
    $path = ltrim($path, '/');
    return $path === '' ? './' : $path;
}

/**
 * Helper to safely escape HTML output.
 */
function e(?string $str): string {
    return htmlspecialchars((string) $str, ENT_QUOTES, 'UTF-8');
}

/**
 * Hero story slides (Right floating glass card)
 */
$HERO_SLIDES = [
    [
        'count' => '18',
        'sup'   => '+',
        'text'  => 'Websites audited, optimized & tracked end-to-end.',
    ],
    [
        'count' => '140',
        'sup'   => '%',
        'text'  => 'Average organic traffic lift across active campaigns.',
    ],
    [
        'count' => '250',
        'sup'   => '+',
        'text'  => 'High-intent keywords pushed onto Google Page 1.',
    ],
];

/**
 * Core SEO Services (5 accordion rows on homepage + /services.php)
 */
$SERVICES = [
    [
        'num'      => '01',
        'slug'     => 'keyword-research-strategy',
        'title'    => 'Keyword Research',
        'tags'     => ['Intent', 'Clusters', 'Competitors'],
        'desc'     => 'I uncover high-intent, low-competition search terms your buyers actually type — organized into topic clusters, funnel stages, and a clear monthly content roadmap.',
        'deliver'  => ['Seed & competitor analysis', 'Search intent mapping', 'Topic cluster sheet', 'Keyword gap report', '90-day content plan'],
        'timeline' => '1–2 weeks',
        'img'      => 'assets/img/case-technical-seo.jpg',
        'alt'      => 'SEO keyword research and strategy session',
    ],
    [
        'num'      => '02',
        'slug'     => 'on-page-seo',
        'title'    => 'On-Page SEO',
        'tags'     => ['Meta Tags', 'Headings', 'Internal Links'],
        'desc'     => 'Every landing page and blog post is structured for both Google crawlers and real readers — sharp title tags, semantic H1–H3 hierarchy, internal linking, and snippet optimization.',
        'deliver'  => ['Title & meta rewrites', 'H1–H3 structure audit', 'Internal link matrix', 'Image alt & compression', 'FAQ & Schema markup'],
        'timeline' => '1–3 weeks',
        'img'      => 'assets/img/case-ecommerce-seo.jpg',
        'alt'      => 'On-page SEO layout and content structure optimization',
    ],
    [
        'num'      => '03',
        'slug'     => 'technical-seo',
        'title'    => 'Technical SEO',
        'tags'     => ['Crawlability', 'CWV', 'Schema'],
        'desc'     => 'Clean technical foundations help Google index your best pages faster. I diagnose crawl errors, redirect chains, canonical issues, XML sitemaps, robots.txt, and Core Web Vitals.',
        'deliver'  => ['Full Screaming Frog audit', 'GSC indexing fixes', 'XML sitemap & robots.txt', 'Core Web Vitals fixes', 'JSON-LD structured data'],
        'timeline' => '2–4 weeks',
        'img'      => 'assets/img/case-technical-seo.jpg',
        'alt'      => 'Technical SEO code audit on dark developer monitors',
    ],
    [
        'num'      => '04',
        'slug'     => 'local-seo-gbp',
        'title'    => 'Local SEO & GBP',
        'tags'     => ['Maps', 'Citations', 'Reviews'],
        'desc'     => 'Rank in Google’s Local Map Pack and capture nearby calls. I optimize Google Business Profiles, NAP consistency across local directories, service-area pages, and review velocity.',
        'deliver'  => ['GBP full optimization', 'Local citation building', 'NAP consistency cleanup', 'Service-area landing pages', 'Review response playbook'],
        'timeline' => 'Ongoing / Monthly',
        'img'      => 'assets/img/case-local-seo.jpg',
        'alt'      => 'Local SEO map pin and regional search optimization',
    ],
    [
        'num'      => '05',
        'slug'     => 'off-page-seo-reporting',
        'title'    => 'Off-Page & Reporting',
        'tags'     => ['Backlinks', 'GA4', 'Looker Studio'],
        'desc'     => 'White-hat link building paired with transparent monthly reporting. Every backlink is relevant, and every report connects rankings directly to organic clicks, leads, and revenue.',
        'deliver'  => ['Guest post & outreach', 'Competitor backlink audit', 'Toxic link disavow review', 'GA4 conversion tracking', 'Monthly Looker Studio report'],
        'timeline' => 'Ongoing / Monthly',
        'img'      => 'assets/img/case-realestate-seo.jpg',
        'alt'      => 'SEO analytics dashboard showing organic traffic growth',
    ],
];

/**
 * 5-Step SEO Process (Horizontal scroll cards)
 */
$PROCESS_STEPS = [
    [
        'num'   => '01',
        'title' => 'Audit',
        'text'  => 'Deep crawl of your website, Search Console errors, speed bottlenecks, and current ranking footprint.',
        'meta'  => 'Week 1',
        'sub'   => 'Screaming Frog · GSC',
        'svg'   => '<circle pathLength="1" cx="11" cy="11" r="6.5" /><path pathLength="1" d="M16 16l4.5 4.5" />',
    ],
    [
        'num'   => '02',
        'title' => 'Research',
        'text'  => 'Keyword intent mapping, competitor content gaps, and high-value local or commercial opportunities.',
        'meta'  => 'Week 2',
        'sub'   => 'Ahrefs · Semrush',
        'svg'   => '<circle pathLength="1" cx="12" cy="12" r="8.5" /><circle pathLength="1" cx="12" cy="12" r="4.5" /><path pathLength="1" d="M12 3v3M12 18v3M3 12h3M18 12h3" />',
    ],
    [
        'num'   => '03',
        'title' => 'Optimize',
        'text'  => 'On-page meta tags, semantic headings, internal linking, image optimization, and rich JSON-LD schema.',
        'meta'  => 'Weeks 3–4',
        'sub'   => 'On-Page · Technical',
        'svg'   => '<path pathLength="1" d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z" /><path pathLength="1" d="M14 6.5l3.5 3.5" />',
    ],
    [
        'num'   => '04',
        'title' => 'Build Authority',
        'text'  => 'Consistent content briefs, helpful blog clusters, local citations, and clean white-hat backlink outreach.',
        'meta'  => 'Monthly',
        'sub'   => 'Content · Backlinks',
        'svg'   => '<path pathLength="1" d="M8 7l-5 5 5 5" /><path pathLength="1" d="M16 7l5 5-5 5" /><path pathLength="1" d="M14 4l-4 16" />',
    ],
    [
        'num'   => '05',
        'title' => 'Measure & Scale',
        'text'  => 'Clear monthly GA4 + Search Console reports tracking clicks, keyword climbs, calls, and lead ROI.',
        'meta'  => 'Ongoing',
        'sub'   => 'GA4 · Looker Studio',
        'svg'   => '<path pathLength="1" d="M12 2.5c3.5 2.5 5 6.5 4.5 11L14.5 16h-5l-2-2.5C7 9 8.5 5 12 2.5z" /><circle pathLength="1" cx="12" cy="9.5" r="1.8" /><path pathLength="1" d="M9.5 16L7 21M14.5 16l2.5 5" />',
    ],
];

/**
 * Selected SEO Case Studies (4 Stacked Hero Cards + 8 Reel Projects)
 */
$CASE_STUDIES = [
    [
        'slug'     => 'kaveri-dental-local-seo',
        'client'   => 'Kaveri Dental Clinic',
        'headline' => 'Local patients finding them <em>first.</em>',
        'tags'     => ['Local SEO', 'GBP', 'On-Page'],
        'year'     => '2026',
        'img'      => 'assets/img/case-local-seo.jpg',
        'alt'      => 'Mobile local search ranking case study for Kaveri Dental Clinic',
        'metrics'  => [
            ['count' => '186', 'decimals' => '', 'suffix' => '%', 'label' => 'More GBP calls'],
            ['count' => '3',   'decimals' => '', 'suffix' => '×', 'label' => 'Organic bookings'],
        ],
        'challenge' => 'A multi-chair dental clinic in Ahmedabad was buried on Page 2 for high-intent local searches like "dentist near me" and "root canal specialist", relying heavily on paid ads.',
        'strategy'  => [
            'Completed full Google Business Profile optimization with service categories, Q&As, and weekly geo-tagged posts.',
            'Built 8 dedicated treatment landing pages with FAQPage + Dentist JSON-LD schema.',
            'Fixed duplicate NAP listings across 35+ Indian local directories and implemented a WhatsApp review request flow.',
        ],
        'outcome'   => 'Within 5 months, the clinic entered the Top 3 Google Map Pack for 14 commercial keywords, growing monthly direction requests by 186% and tripling organic appointment inquiries.',
        'duration'  => '5 Months',
        'role'      => 'SEO Executive — Strategy, GBP & On-Page',
        'tools'     => ['Google Business Profile', 'GSC', 'Ahrefs', 'Screaming Frog', 'GA4'],
    ],
    [
        'slug'     => 'swastik-metals-technical-seo',
        'client'   => 'Swastik Metals & Profiles',
        'headline' => 'From invisible site to <em>B2B leads.</em>',
        'tags'     => ['Technical SEO', 'B2B', 'Content'],
        'year'     => '2026',
        'img'      => 'assets/img/case-technical-seo.jpg',
        'alt'      => 'Industrial B2B architectural SEO case study for Swastik Metals',
        'metrics'  => [
            ['count' => '142', 'decimals' => '', 'suffix' => '%', 'label' => 'Organic traffic'],
            ['count' => '98',  'decimals' => '', 'suffix' => '',  'label' => 'Performance score'],
        ],
        'challenge' => 'An aluminium manufacturer had a slow, non-indexed website with 60+ thin pages, missing canonical tags, and zero keyword targeting for B2B wholesale inquiries.',
        'strategy'  => [
            'Audited and resolved 120+ crawl errors, redirect chains, and soft-404 URLs in Google Search Console.',
            'Rebuilt product category pages with proper H1–H3 hierarchy, spec tables, and Product/Organization schema.',
            'Compressed images to WebP, trimmed render-blocking scripts, and improved LCP from 4.8s to 1.9s.',
        ],
        'outcome'   => 'Organic impressions rose 220% in 6 months, non-branded B2B traffic increased 142%, and the company started receiving consistent quote requests via organic search every week.',
        'duration'  => '6 Months',
        'role'      => 'SEO Specialist — Technical Audit & Content',
        'tools'     => ['Screaming Frog', 'PageSpeed Insights', 'GSC', 'Semrush', 'Looker Studio'],
    ],
    [
        'slug'     => 'vastu-homes-organic-growth',
        'client'   => 'Vastu Homes Realty',
        'headline' => 'Capturing buyers before <em>they call.</em>',
        'tags'     => ['Real Estate', 'On-Page', 'Blogs'],
        'year'     => '2025',
        'img'      => 'assets/img/case-realestate-seo.jpg',
        'alt'      => 'Real estate SEO growth case study for Vastu Homes Realty',
        'metrics'  => [
            ['count' => '68', 'decimals' => '', 'suffix' => '+', 'label' => 'Page 1 keywords'],
            ['count' => '11', 'decimals' => '', 'suffix' => 'K', 'label' => 'Monthly clicks'],
        ],
        'challenge' => 'Property portals dominated Page 1 for broad queries. The boutique developer needed a way to rank for neighborhood-specific searches and lower cost per lead.',
        'strategy'  => [
            'Mapped 140+ long-tail location keywords (3 BHK, ready-to-move, gated community, investment guides).',
            'Created hyper-local neighborhood guides linked strategically to active project landing pages.',
            'Implemented BreadcrumbList, FAQ, and Residence schema markup to win richer SERP visibility.',
        ],
        'outcome'   => 'Grew monthly organic clicks from 2.4K to 11K+ over 7 months with 68+ keywords ranking on Page 1 — contributing steady site-visit bookings without extra ad spend.',
        'duration'  => '7 Months',
        'role'      => 'SEO Executive — Keyword Clustering & Content',
        'tools'     => ['Ahrefs', 'Google Keyword Planner', 'GSC', 'WordPress', 'Rank Math'],
    ],
    [
        'slug'     => 'veda-skin-ecommerce-seo',
        'client'   => 'Veda Skin Studio',
        'headline' => 'Ranking products that <em>actually sell.</em>',
        'tags'     => ['E-Commerce', 'Schema', 'Links'],
        'year'     => '2025',
        'img'      => 'assets/img/case-ecommerce-seo.jpg',
        'alt'      => 'E-commerce skincare SEO growth case study for Veda Skin Studio',
        'metrics'  => [
            ['count' => '165', 'decimals' => '', 'suffix' => '%', 'label' => 'Organic revenue'],
            ['count' => '42',  'decimals' => '', 'suffix' => '%', 'label' => 'Lower bounce rate'],
        ],
        'challenge' => 'A D2C skincare store had duplicate product descriptions, thin collection pages, and unindexed filter URLs eating up crawl budget.',
        'strategy'  => [
            'Canonicalized faceted filter URLs and cleaned up the XML sitemap to prioritize revenue-generating collections.',
            'Rewrote 45 product titles, meta descriptions, and benefit-led copy aligned with buyer search intent.',
            'Added Product, AggregateRating, and Offer schema plus 18 topical backlinks from beauty & wellness blogs.',
        ],
        'outcome'   => 'Organic revenue jumped 165% over two quarters, rich review stars boosted average CTR from 1.9% to 4.2%, and bounce rate dropped by 42%.',
        'duration'  => '6 Months',
        'role'      => 'SEO Specialist — E-Commerce & Link Outreach',
        'tools'     => ['Shopify', 'GSC', 'GA4', 'Ahrefs', 'Surfer SEO'],
    ],
];

/**
 * Additional 8 Mini Projects (Horizontal Draggable Reel)
 */
$REEL_PROJECTS = [
    ['title' => 'Sonora Audio',    'cat' => 'E-Commerce · Schema',     'img' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'Tempo Fit',       'cat' => 'Tech · Keyword Map',      'img' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'Roast & Co.',     'cat' => 'Café · Local SEO',        'img' => 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'Threadline',      'cat' => 'Fashion · Shopify SEO',   'img' => 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'Casa Nido',       'cat' => 'Interiors · On-Page',     'img' => 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'FinEdge SaaS',    'cat' => 'SaaS · Content Clusters', 'img' => 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'Voltaic Solar',   'cat' => 'Energy · Technical Audit','img' => 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=640&h=800&q=70'],
    ['title' => 'Apex Legal',      'cat' => 'Legal · Map Pack SEO',    'img' => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=640&h=800&q=70'],
];

/**
 * Interactive Flip-Card Deck (Section 06: SEO Skills, Tools & Certifications)
 * Reuses the exact `.ah-team` deck animation — tailored for a solo 1.5-year SEO Specialist!
 */
$TOOL_CARDS = [
    [
        'num'  => '01',
        'name' => 'Search Console',
        'role' => 'Indexing · Queries · CWV',
        'bio'  => 'My daily command center. I monitor query impressions, CTR drops, indexing errors, sitemaps, and Core Web Vitals signals.',
        'fact' => 'Daily Driver · Certified workflow',
        'img'  => 'assets/img/case-technical-seo.jpg',
        'tags' => ['GSC', 'CWV', 'Map'],
    ],
    [
        'num'  => '02',
        'name' => 'GA4 & Looker',
        'role' => 'Analytics · Conversions',
        'bio'  => 'Rankings mean nothing without conversions. I set up organic event tracking and clean Looker Studio dashboards for clients.',
        'fact' => 'Google Analytics Certified',
        'img'  => 'assets/img/case-local-seo.jpg',
        'tags' => ['GA4', 'GTM', 'KPI'],
    ],
    [
        'num'  => '03',
        'name' => 'Ahrefs & Semrush',
        'role' => 'Keywords · Backlinks',
        'bio'  => 'Used for deep competitor gap analysis, keyword clustering, SERP difficulty checks, and high-authority link prospecting.',
        'fact' => '1.5+ yrs hands-on research',
        'img'  => 'assets/img/case-ecommerce-seo.jpg',
        'tags' => ['KW', 'Gap', 'DR'],
    ],
    [
        'num'  => '04',
        'name' => 'Screaming Frog',
        'role' => 'Technical Crawling',
        'bio'  => 'I crawl entire sites to catch broken links, redirect chains, missing alt tags, duplicate H1s, and canonical mismatches.',
        'fact' => '18+ full site audits completed',
        'img'  => 'assets/img/case-realestate-seo.jpg',
        'tags' => ['404', '301', 'XML'],
    ],
    [
        'num'  => '05',
        'name' => 'WordPress & PHP',
        'role' => 'CMS · Yoast · Rank Math',
        'bio'  => 'Comfortable editing PHP templates, meta tags, custom JSON-LD schema, Rank Math/Yoast, and Shopify on-page templates directly.',
        'fact' => 'Zero waiting on dev teams',
        'img'  => 'assets/img/case-technical-seo.jpg',
        'tags' => ['PHP', 'WP', 'JSON'],
    ],
    [
        'num'  => '06',
        'name' => 'AI & Local SEO',
        'role' => 'GBP · Citations · AEO',
        'bio'  => 'Optimizing content for both traditional Google SERPs and AI Overviews / Answer Engines alongside Local Map Pack domination.',
        'fact' => 'Future-ready SEO strategy',
        'img'  => 'assets/img/case-local-seo.jpg',
        'tags' => ['GBP', 'AEO', 'GEO'],
    ],
];

/**
 * Journal / SEO Notes Articles (Section 07 + /article.php)
 */
$ARTICLES = [
    [
        'slug'    => 'technical-seo-checklist-before-launch',
        'cat'     => 'technical',
        'cat_lbl' => 'Technical',
        'date'    => 'Dec 10, 2026',
        'read'    => '6 min read',
        'author'  => 'Kirtan',
        'img'     => 'assets/img/case-technical-seo.jpg',
        'avatar'  => 'assets/img/hero-portrait-kirtan.jpg',
        'title'   => 'The 15-point technical SEO checklist I run on every PHP & WordPress site',
        'excerpt' => 'Before Google ever evaluates your content, it has to crawl and understand your pages. Here is the exact checklist I follow.',
        'content' => [
            'Most websites lose rankings before a single word of content is judged — because of hidden technical blockers like accidental noindex tags, broken canonicals, or slow Largest Contentful Paint (LCP).',
            'Over the past 1.5 years of auditing 18+ sites, I built a tight 15-point checklist that catches 90% of issues in under an hour.',
            '1. Crawlability & Indexing: Confirm robots.txt allows key assets, XML sitemap only lists 200-status canonical URLs, and verify zero stray noindex headers on money pages.',
            '2. Semantic Structure: One clear H1 per page aligned to primary intent, logical H2–H3 subheadings, and descriptive anchor text on internal links.',
            '3. Metadata & Social: Unique title tags (50–60 chars), compelling meta descriptions (140–155 chars), Open Graph tags, and absolute canonical URLs.',
            '4. Performance & Core Web Vitals: Compress hero images to WebP, lazy-load below-the-fold media, defer non-critical JavaScript, and keep CLS under 0.1.',
            '5. Structured Data: Validate Person, LocalBusiness, FAQPage, or Product JSON-LD inside Google Rich Results Test before launch.',
        ],
    ],
    [
        'slug'    => 'keyword-clustering-for-beginners',
        'cat'     => 'strategy',
        'cat_lbl' => 'Strategy',
        'date'    => 'Nov 24, 2026',
        'read'    => '5 min read',
        'author'  => 'Kirtan',
        'img'     => 'assets/img/case-ecommerce-seo.jpg',
        'avatar'  => 'assets/img/hero-portrait-kirtan.jpg',
        'title'   => 'How I group keywords into topic clusters that rank without cannibalizing',
        'excerpt' => 'One keyword per page is outdated. Grouping by search intent builds topical authority faster and keeps your URLs clean.',
        'content' => [
            'Early in my SEO career, I saw websites publish five different blog posts targeting nearly identical phrases — only to watch all five stuck on Page 3.',
            'Google prefers one comprehensive, intent-matched page over five thin duplicates. That is why keyword clustering changed my workflow completely.',
            'Start by exporting competitor keywords from Ahrefs or Semrush. Then check the live SERP for any two keywords: if Google shows 4 or more of the same top-10 URLs, they belong on the same page.',
            'Assign one primary keyword to the title tag and H1, fold closely related variations into H2s and natural body copy, and link supporting articles back to your main pillar page.',
        ],
    ],
    [
        'slug'    => 'local-seo-google-business-profile-guide',
        'cat'     => 'local',
        'cat_lbl' => 'Local SEO',
        'date'    => 'Nov 02, 2026',
        'read'    => '7 min read',
        'author'  => 'Kirtan',
        'img'     => 'assets/img/case-local-seo.jpg',
        'avatar'  => 'assets/img/hero-portrait-kirtan.jpg',
        'title'   => 'Local SEO playbook: cracking Google’s Top 3 Map Pack in 2026',
        'excerpt' => 'Primary category selection, real photos, NAP consistency, and review velocity — what actually moves local calls today.',
        'content' => [
            'For clinics, agencies, and local service businesses, the Google Map Pack often drives more phone calls than traditional blue-link rankings.',
            'The three pillars are still Relevance, Distance, and Prominence. While you cannot move your office address, you can control relevance and prominence.',
            'Audit your primary and secondary GBP categories against the top 3 local competitors, fill out every service item with real descriptions, and upload fresh photos weekly.',
            'Most importantly, make leaving a Google review effortless for happy customers — and respond naturally to every single review using the service name and city where helpful.',
        ],
    ],
    [
        'slug'    => 'ranking-in-ai-overviews-and-search',
        'cat'     => 'strategy',
        'cat_lbl' => 'Strategy',
        'date'    => 'Oct 15, 2026',
        'read'    => '6 min read',
        'author'  => 'Kirtan',
        'img'     => 'assets/img/case-realestate-seo.jpg',
        'avatar'  => 'assets/img/hero-portrait-kirtan.jpg',
        'title'   => 'Optimizing for AI Overviews: what changes (and what stays the same)',
        'excerpt' => 'Good SEO is still the foundation for AI search. Clear answers, structured data, and first-hand experience win citations.',
        'content' => [
            'With AI Overviews appearing on more informational queries, writers ask whether classic SEO still works. The short answer is yes — with sharper clarity.',
            'AI search systems pull from pages that are easy to parse, factually specific, and backed by clear entity trust.',
            'Put a concise 2–3 sentence direct answer right under question-based H2 headings, include original data or real mini case examples from your work, and keep JSON-LD schema clean and accurate.',
        ],
    ],
    [
        'slug'    => 'on-page-seo-mistakes-that-hurt-ctr',
        'cat'     => 'onpage',
        'cat_lbl' => 'On-Page',
        'date'    => 'Sep 28, 2026',
        'read'    => '4 min read',
        'author'  => 'Kirtan',
        'img'     => 'assets/img/case-technical-seo.jpg',
        'avatar'  => 'assets/img/hero-portrait-kirtan.jpg',
        'title'   => '5 simple title tag fixes that lifted organic CTR without extra backlinks',
        'excerpt' => 'Already ranking on positions 4 to 10? Rewriting your titles and metas is the fastest traffic win in SEO.',
        'content' => [
            'You do not always need new blog posts to grow traffic. Open Google Search Console, filter for pages sitting between position 4 and 10 with high impressions and low CTR.',
            'Match the searcher’s exact angle: add specificity (numbers, year, location, or outcome), front-load the primary keyword, and cut vague filler words.',
            'Pair your rewritten title with a benefit-led meta description and track CTR changes over the next 28 days inside Search Console.',
        ],
    ],
];
