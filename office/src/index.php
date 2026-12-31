<?php
declare(strict_types=1);
require __DIR__ . '/auth.php';
header('Cache-Control: private, no-store');
header('Content-Type: text/html; charset=utf-8');
if (me()) { readfile(__DIR__ . '/page.html'); exit; }
http_response_code(401);
$en = ($_GET['l'] ?? '') === 'en';
$t = $en ? ['Log in first', 'The wardrobe designer uses the same login as your Tivanta Studio app. Log in there, then come back here.', 'Log in', 'I have logged in, open the designer'] : ['पहले login करें', 'वार्डरोब designer वही login लेता है जो आपके Tivanta Studio ऐप का है। Login करके यहाँ वापस आइए।', 'Login करें', 'Login हो गया, designer खोलें'];
?><!DOCTYPE html>
<html lang="<?= $en ? 'en' : 'hi' ?>"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wardrobe designer: login</title>
<style>:root{color-scheme:light dark}body{margin:0;font:18px/1.6 "Noto Sans Devanagari",Mangal,sans-serif;padding:20px;max-width:32em;margin-inline:auto}h1{margin-top:8vh}a{display:inline-block;background:#8B5A2B;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;margin:0 8px 8px 0}a.b{background:none;color:inherit;border:1px solid #999}nav{text-align:right}</style></head>
<body><nav><?= $en ? '<a class="b" href="?l=hi" lang="hi">हिंदी</a>' : '<a class="b" href="?l=en" lang="en">English</a>' ?></nav><h1><?= $t[0] ?></h1><p><?= $t[1] ?></p><p><a href="/"><?= $t[2] ?></a><a class="b" href="./?l=<?= $en ? 'en' : 'hi' ?>"><?= $t[3] ?></a></p></body></html>
