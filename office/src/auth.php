<?php
declare(strict_types=1);
/* Login of app.tivantastudio.com: this only reads its session table, read-only. */
ini_set('display_errors', '0');
function home_(): string { return getenv('TIVANTA_HOME') ?: (preg_match('~^(/home/[^/]+)/~', __DIR__, $m) ? $m[1] : throw new RuntimeException('no home')); }
function me(): ?array {
    $t = $_COOKIE['tv'] ?? '';
    $f = home_() . '/tivanta_data/app.db';
    if (!is_string($t) || $t === '' || !is_file($f)) return null;
    $p = new PDO('sqlite:' . $f, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::SQLITE_ATTR_OPEN_FLAGS => PDO::SQLITE_OPEN_READONLY]);
    $p->exec('PRAGMA busy_timeout=5000');
    $q = $p->prepare('SELECT u.id,u.role FROM sess s JOIN users u ON u.id=s.uid WHERE s.hash=? AND s.exp>? AND u.active=1');
    $q->execute([hash('sha256', $t), time()]);
    return $q->fetch() ?: null;
}
