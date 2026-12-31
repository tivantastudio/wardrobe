<?php
declare(strict_types=1);
const CREW_LIB = 1;
require __DIR__ . '/crew.php';
header('Cache-Control: private, no-store');
header('Content-Type: text/html; charset=utf-8');
$en = ($_GET['l'] ?? '') === 'en'; $msg = '';
if (me()) { readfile(__DIR__ . '/page.html'); exit; }
if ($_SERVER['REQUEST_METHOD'] === 'POST' && in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin', 'none'], true)) {
    $c = $_POST['c'] ?? ''; $r = is_string($c) && strlen($c) < 100 ? crew_login($c) : 'bad';
    if ($r === 'ok') { header('Location: ./' . (isset($_GET['l']) ? '?l=' . ($en ? 'en' : 'hi') : ''), true, 303); exit; }
    $msg = $r === 'wait' ? ($en ? 'Too many wrong tries. Try again in 15 minutes.' : 'बहुत बार गलत code डाला गया। 15 मिनट बाद कोशिश करें।') : ($en ? 'This code is not right. Check it, or ask the owner for a new one.' : 'यह code सही नहीं है। दोबारा देखकर डालें, या मालिक से नया code लें।');
} elseif (worker()) { readfile(__DIR__ . '/work.html'); exit; }
http_response_code(401);
$w = $en ? ['Workers: enter your code', 'The owner gives you this code.', 'Open'] : ['कारीगर: अपना code डालें', 'यह code आपको मालिक देंगे।', 'खोलें'];
$t = $en ? ['Log in first', 'The wardrobe designer uses the same login as your Tivanta Studio app. Log in there, then come back here.', 'Log in', 'I have logged in, open the designer'] : ['पहले login करें', 'वार्डरोब designer वही login लेता है जो आपके Tivanta Studio ऐप का है। Login करके यहाँ वापस आइए।', 'Login करें', 'Login हो गया, designer खोलें'];
?><!DOCTYPE html>
<html lang="<?= $en ? 'en' : 'hi' ?>"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wardrobe designer: login</title>
<style>:root{color-scheme:light dark}body{margin:0;font:18px/1.6 "Noto Sans Devanagari",Mangal,sans-serif;padding:20px;max-width:32em;margin-inline:auto}h1{margin-top:8vh}a{display:inline-block;background:#8B5A2B;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;margin:0 8px 8px 0}a.b{background:none;color:inherit;border:1px solid #999}nav{text-align:right}h2{margin:36px 0 4px;font-size:1.2em}label{display:block}input{font:inherit;font-size:1.2em;width:100%;box-sizing:border-box;padding:10px;border:1px solid #999;border-radius:10px;margin:8px 0}button{font:inherit;font-weight:600;background:#38473A;color:#fff;border:0;padding:12px 28px;border-radius:10px}.er{color:light-dark(#A33A1B,#FF9C7A);font-weight:600}</style></head>
<body><nav><?= $en ? '<a class="b" href="?l=hi" lang="hi">हिंदी</a>' : '<a class="b" href="?l=en" lang="en">English</a>' ?></nav><h1><?= $t[0] ?></h1><p><?= $t[1] ?></p><p><a href="/"><?= $t[2] ?></a><a class="b" href="./?l=<?= $en ? 'en' : 'hi' ?>"><?= $t[3] ?></a></p>
<form method="post"><h2><?= $w[0] ?></h2><label for="c"><?= $w[1] ?></label><?= $msg !== '' ? '<p class="er" role="alert">' . $msg . '</p>' : '' ?><input id="c" name="c" inputmode="numeric" autocomplete="off" required placeholder="000 00000 00000"><button><?= $w[2] ?></button></form></body></html>
