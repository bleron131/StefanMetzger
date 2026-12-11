<?php
/**
 * Kontaktformular · Malergeschäft Stefan Metzger
 *
 * Nimmt Anfragen aus dem Formular entgegen, prüft sie und leitet sie per E-Mail weiter.
 * - Kein Google reCAPTCHA, keine Drittanbieter, keine Cookies
 * - Spamschutz: verstecktes Feld (Honeypot), Mindest-Ausfüllzeit, Begrenzung pro IP
 *   (IP wird nur als Hash und höchstens 1 Stunde gespeichert)
 * - Schutz gegen E-Mail-Header-Injection, Längenprüfung, nur POST, nur eigene Domain
 *
 * EINRICHTUNG: Die zwei Adressen unten ausfüllen (PLATZHALTER ersetzen).
 */
declare(strict_types=1);

// ======================= KONFIGURATION =======================
const RECIPIENT = 'PLATZHALTER@example.invalid';     // Empfänger der Anfragen, z. B. info@maler-metzger.ch
const SENDER    = 'website@maler-metzger.ch';        // Absender; muss zur Domain des Hostings gehören
const MAX_PER_HOUR = 5;                              // Anfragen pro IP und Stunde
const MIN_SECONDS  = 3;                              // schneller ausgefüllt = vermutlich Bot
// =============================================================

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, string $message, int $status = 200): never
{
    global $wantsJson;
    http_response_code($status);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
        exit;
    }
    // Ohne JavaScript: einfache Bestätigungsseite im Stil der Website
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
    $title = $ok ? 'Vielen Dank!' : 'Das hat nicht geklappt.';
    $text = htmlspecialchars($message, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    echo '<!doctype html><html lang="de-CH"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
        . '<title>' . $title . ' · Malergeschäft Stefan Metzger</title><link rel="stylesheet" href="css/style.css"></head>'
        . '<body><main class="page frame"><p class="eyebrow">Kontakt</p><h1>' . $title . '</h1>'
        . '<p class="lead">' . $text . '</p><a class="cta" href="./#kontakt">Zurück zur Website <span aria-hidden="true">→</span></a>'
        . '</main></body></html>';
    exit;
}

function clean(string $value, int $max, bool $multiline = false): string
{
    $value = trim($value);
    // Steuerzeichen entfernen (bei mehrzeiligem Text Zeilenumbrüche behalten)
    $value = (string) preg_replace($multiline ? '/[^\P{C}\n\t]/u' : '/\p{C}/u', '', str_replace("\r\n", "\n", $value));
    return mb_substr($value, 0, $max, 'UTF-8');
}

// --- Nur POST ---
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Ungültige Anfrage.', 405);
}

// --- Nur Anfragen von der eigenen Website (Schutz gegen fremde Formulare) ---
$host = strtolower((string) parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST));
foreach (['HTTP_ORIGIN', 'HTTP_REFERER'] as $h) {
    if (!empty($_SERVER[$h])) {
        $from = strtolower((string) parse_url($_SERVER[$h], PHP_URL_HOST));
        if ($from !== $host) {
            respond(false, 'Ungültige Herkunft der Anfrage.', 403);
        }
        break;
    }
}

// --- Gesamtgrösse begrenzen ---
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
    respond(false, 'Die Anfrage ist zu gross.', 413);
}

$success = 'Vielen Dank! Ihre Anfrage ist angekommen. Ich melde mich so bald wie möglich bei Ihnen.';

// --- Spamschutz 1: Honeypot (für Menschen unsichtbar) ---
if (($_POST['website'] ?? '') !== '') {
    respond(true, $success); // Bots erhalten eine scheinbare Bestätigung
}

// --- Spamschutz 2: zu schnell ausgefüllt (nur wenn JavaScript die Zeit gemessen hat) ---
$elapsed = (int) ($_POST['elapsed'] ?? 0);
if ($elapsed > 0 && $elapsed < MIN_SECONDS * 1000) {
    respond(true, $success);
}

// --- Eingaben prüfen ---
$name    = clean((string) ($_POST['name'] ?? ''), 120);
$email   = clean((string) ($_POST['email'] ?? ''), 200);
$phone   = clean((string) ($_POST['phone'] ?? ''), 50);
$message = clean((string) ($_POST['message'] ?? ''), 5000, true);

$errors = [];
if ($name === '') $errors[] = 'Name fehlt.';
if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) $errors[] = 'E-Mail-Adresse ist ungültig.';
if ($phone !== '' && !preg_match('/^[0-9+()\/.\s-]{3,50}$/', $phone)) $errors[] = 'Telefonnummer ist ungültig.';
if ($message === '') $errors[] = 'Nachricht fehlt.';
if (preg_match_all('~https?://~i', $message) > 3) $errors[] = 'Bitte höchstens drei Links in der Nachricht.';
if ($errors) {
    respond(false, 'Bitte prüfen Sie Ihre Eingaben: ' . implode(' ', $errors), 422);
}

// --- Spamschutz 3: höchstens MAX_PER_HOUR Anfragen pro IP und Stunde ---
$dir = sys_get_temp_dir() . '/metzger-anfragen';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$keyFile = $dir . '/.key';
if (!is_file($keyFile)) @file_put_contents($keyFile, bin2hex(random_bytes(32)), LOCK_EX);
$secret = (string) @file_get_contents($keyFile);
$ipHash = hash_hmac('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? ''), $secret);
$file = $dir . '/' . $ipHash;
$now = time();
$hits = array_filter(array_map('intval', @file($file, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > $now - 3600);
if (count($hits) >= MAX_PER_HOUR) {
    respond(false, 'Es wurden zu viele Anfragen gesendet. Bitte versuchen Sie es später erneut oder rufen Sie an: 079 446 42 83.', 429);
}
$hits[] = $now;
@file_put_contents($file, implode("\n", $hits), LOCK_EX);
// alte Einträge (älter als 1 Stunde) aufräumen
foreach (glob($dir . '/*') ?: [] as $old) {
    if (basename($old) !== '.key' && filemtime($old) < $now - 3600) @unlink($old);
}

// --- Noch nicht eingerichtet? Dann nichts versenden ---
if (str_contains(RECIPIENT, 'PLATZHALTER')) {
    respond(false, 'Das Formular ist noch nicht eingerichtet. Bitte rufen Sie an: 079 446 42 83.', 503);
}

// --- E-Mail zusammenstellen (nur Klartext, Header mit festen Werten) ---
$subject = mb_encode_mimeheader('Offertanfrage über die Website', 'UTF-8', 'Q');
$body = "Neue Anfrage über maler-metzger.ch\n"
      . "-----------------------------------\n"
      . "Name:    {$name}\n"
      . "E-Mail:  {$email}\n"
      . 'Telefon: ' . ($phone !== '' ? $phone : '–') . "\n"
      . 'Datum:   ' . date('d.m.Y H:i') . "\n\n"
      . "Nachricht:\n{$message}\n";
$headers = [
    'From' => 'Website Maler Metzger <' . SENDER . '>',
    'Reply-To' => $email,                 // durch FILTER_VALIDATE_EMAIL geprüft, keine Zeilenumbrüche möglich
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => '8bit',
    'X-Mailer' => 'maler-metzger.ch',
];

$sent = mail(RECIPIENT, $subject, $body, $headers, '-f' . SENDER);
if (!$sent) {
    respond(false, 'Der Versand hat leider nicht geklappt. Bitte versuchen Sie es erneut oder rufen Sie an: 079 446 42 83.', 500);
}
respond(true, $success);
