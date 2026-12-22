<?php
session_start();
require_once __DIR__ . '/config.php';

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

$activeNav       = 'contact';
$pageSlug        = 'contact.php';
$pageTitle       = 'Contact & Free SEO Audit | ' . $SITE['full_name'];
$pageDescription = 'Get in touch with ' . $SITE['full_name'] . ' for Technical SEO audits, On-Page optimization, Local SEO, freelance projects, or full-time SEO Specialist opportunities.';
$showPreloader   = false;

$successMsg = '';
$errorMsg   = '';
$oldEmail   = trim((string) ($_GET['email'] ?? $_POST['email'] ?? ''));
$oldService = trim((string) ($_GET['service'] ?? $_POST['service'] ?? 'Technical SEO Audit'));
$oldName    = trim((string) ($_POST['name'] ?? ''));
$oldWebsite = trim((string) ($_POST['website'] ?? ''));
$oldMessage = trim((string) ($_POST['message'] ?? ''));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['csrf_token'] ?? '';
    $hp    = $_POST['company_fax'] ?? '';

    if ($hp !== '') {
        $successMsg = 'Thank you! Your message has been received.';
    } elseif (!hash_equals($_SESSION['csrf_token'], $token)) {
        $errorMsg = 'Security token expired. Please refresh the page and submit again.';
    } elseif ($oldName === '' || !filter_var($oldEmail, FILTER_VALIDATE_EMAIL) || $oldMessage === '') {
        $errorMsg = 'Please fill in your name, a valid email address, and a short message.';
    } else {
        $record = [
            'id'         => uniqid('inq_', true),
            'name'       => $oldName,
            'email'      => $oldEmail,
            'website'    => $oldWebsite,
            'service'    => $oldService,
            'message'    => $oldMessage,
            'created_at' => date('c'),
            'ip'         => $_SERVER['REMOTE_ADDR'] ?? '',
        ];

        $dataDir = __DIR__ . '/data';
        if (!is_dir($dataDir)) {
            @mkdir($dataDir, 0755, true);
        }
        $file = $dataDir . '/inquiries.json';
        $all = file_exists($file) ? (json_decode((string) file_get_contents($file), true) ?: []) : [];
        $all[] = $record;
        @file_put_contents($file, json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        // Optional PHP mail() notification (works on live hosting with SMTP configured)
        $subject = 'New SEO Inquiry from ' . $oldName;
        $body    = "Name: {$oldName}\nEmail: {$oldEmail}\nWebsite: {$oldWebsite}\nService: {$oldService}\n\nMessage:\n{$oldMessage}\n";
        $headers = "From: noreply@" . ($_SERVER['HTTP_HOST'] ?? 'localhost') . "\r\nReply-To: {$oldEmail}\r\n";
        @mail($SITE['email'], $subject, $body, $headers);

        $successMsg = 'Thanks, ' . e($oldName) . '! Your inquiry has been saved. I usually reply within 24 hours.';
        $oldName = $oldEmail = $oldWebsite = $oldMessage = '';
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

$schemaJson = json_encode([
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $SITE['base_url'] . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Contact', 'item' => $SITE['base_url'] . '/contact.php'],
    ],
], JSON_UNESCAPED_SLASHES);

require_once __DIR__ . '/includes/header.php';
?>
<main class="pf-page ah-scope">
	<div class="pf-page__glow" aria-hidden="true"></div>
	<div class="ah-grain" aria-hidden="true"></div>

	<div class="pf-wrap">
		<nav class="pf-breadcrumb" aria-label="Breadcrumb">
			<a href="index.php">Home</a> <span>/</span> <span>Contact</span>
		</nav>
		<h1 class="pf-hero-title">Let’s rank your <em>website.</em></h1>
		<p class="pf-lead">Share your URL or hiring requirement. Whether you need a free quick SEO audit, monthly optimization, or a dedicated SEO Specialist with <?= e($SITE['experience']) ?> experience — drop a note below.</p>

		<div class="pf-contact-layout">
			<aside class="pf-card">
				<span class="pf-card__num">Direct Contact</span>
				<h2 class="pf-card__title"><?= e($SITE['full_name']) ?></h2>
				<p class="pf-card__text"><?= e($SITE['role']) ?> · <?= e($SITE['experience']) ?> Experience<br><?= e($SITE['city']) ?>, <?= e($SITE['country']) ?></p>

				<ul class="pf-list">
					<li><strong>Email:</strong>&nbsp;<a href="mailto:<?= e($SITE['email']) ?>" style="color:var(--ah-gold);"><?= e($SITE['email']) ?></a></li>
					<li><strong>Phone:</strong>&nbsp;<a href="tel:<?= e($SITE['phone_raw']) ?>" style="color:var(--ah-gold);"><?= e($SITE['phone_label']) ?></a></li>
					<li><strong>Availability:</strong>&nbsp;<?= e($SITE['availability']) ?></li>
					<li><strong>Response time:</strong>&nbsp;Within 24 hours</li>
				</ul>

				<a href="<?= e($SITE['whatsapp']) ?>" target="_blank" rel="noopener" class="ah-btn ah-btn--ghost" data-magnetic>
					<span class="ah-btn__label"><span>Chat on WhatsApp</span><span>Chat on WhatsApp</span></span>
				</a>
			</aside>

			<section class="pf-card">
				<span class="pf-card__num">Send a Message</span>
				<?php if ($successMsg): ?>
					<div class="pf-alert pf-alert--ok" role="status"><?= $successMsg ?></div>
				<?php endif; ?>
				<?php if ($errorMsg): ?>
					<div class="pf-alert pf-alert--err" role="alert"><?= e($errorMsg) ?></div>
				<?php endif; ?>

				<form method="post" action="contact.php" novalidate>
					<input type="hidden" name="csrf_token" value="<?= e($_SESSION['csrf_token']) ?>">
					<div class="pf-hp" aria-hidden="true">
						<label>Leave blank <input type="text" name="company_fax" tabindex="-1" autocomplete="off"></label>
					</div>

					<div class="pf-row-2">
						<div class="pf-field">
							<label for="pf-name">Your Name *</label>
							<input id="pf-name" type="text" name="name" required placeholder="e.g. Rohan Patel" value="<?= e($oldName) ?>">
						</div>
						<div class="pf-field">
							<label for="pf-email">Email Address *</label>
							<input id="pf-email" type="email" name="email" required placeholder="you@company.com" value="<?= e($oldEmail) ?>">
						</div>
					</div>

					<div class="pf-row-2">
						<div class="pf-field">
							<label for="pf-website">Website URL</label>
							<input id="pf-website" type="url" name="website" placeholder="https://example.com" value="<?= e($oldWebsite) ?>">
						</div>
						<div class="pf-field">
							<label for="pf-service">What do you need?</label>
							<select id="pf-service" name="service">
								<?php foreach (['Technical SEO Audit', 'On-Page SEO', 'Local SEO & GBP', 'Keyword Research', 'Full-Time / Freelance SEO Role', 'Other'] as $opt): ?>
								<option value="<?= e($opt) ?>"<?= $oldService === $opt ? ' selected' : '' ?>><?= e($opt) ?></option>
								<?php endforeach; ?>
							</select>
						</div>
					</div>

					<div class="pf-field">
						<label for="pf-message">Message / Goals *</label>
						<textarea id="pf-message" name="message" rows="5" required placeholder="Tell me about your website, target city/keywords, or role..."><?= e($oldMessage) ?></textarea>
					</div>

					<button type="submit" class="ah-btn ah-btn--primary" data-magnetic>
						<span class="ah-btn__label"><span>Send inquiry</span><span>Send inquiry</span></span>
						<span class="ah-btn__icon"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
					</button>
				</form>
			</section>
		</div>
	</div>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
