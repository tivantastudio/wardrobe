<?php
declare(strict_types=1);
require __DIR__ . '/auth.php';
header('Cache-Control: private, no-store');
header('Content-Type: text/html; charset=utf-8');
if (me()) { readfile(__DIR__ . '/page.html'); exit; }
http_response_code(401);
?><!DOCTYPE html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wardrobe designer: login</title>
<style>:root{color-scheme:light dark}body{margin:0;font:18px/1.6 "Noto Sans Devanagari",Mangal,sans-serif;padding:12vh 20px;max-width:32em;margin-inline:auto}a{display:inline-block;background:#8B5A2B;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;margin:0 8px 8px 0}a.b{background:none;color:inherit;border:1px solid #999}</style></head>
<body><h1>पहले login करें</h1><p>वार्डरोब designer वही login लेता है जो आपके Tivanta Studio ऐप का है। Login करके यहाँ वापस आइए।</p><p><a href="/">Login करें</a><a class="b" href="./">Login हो गया, designer खोलें</a></p></body></html>
