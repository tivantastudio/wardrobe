<?php
declare(strict_types=1);
/* Workers' own login (a code from the owner) and the designs the owner has shown them.
   Everything is in ~/tivanta_wardrobe, outside every web folder. Workers never get into the accounts app. */
require_once __DIR__ . '/auth.php';
const CREW_MAX = 30;
const JOBS_MAX = 200;
const CREW_DAYS = 90;
/* Runs $f on the stored data while holding a lock; saves when $f returns true. */
function crew_(callable $f): mixed {
    $d = home_() . '/tivanta_wardrobe'; if (!is_dir($d)) mkdir($d, 0700); chmod($d, 0700);
    $o = umask(0077); $h = fopen($d . '/crew.json', 'c+'); umask($o);
    if (!$h || !flock($h, LOCK_EX)) throw new RuntimeException('crew');
    $s = (string)stream_get_contents($h); $j = $s === '' ? [] : json_decode($s, true);
    if (!is_array($j)) throw new RuntimeException('crew data');
    $j += ['staff' => [], 'sess' => [], 'jobs' => [], 'miss' => []]; $was = $j; $r = $f($j);
    if ($j !== $was) { $n = json_encode($j, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); rewind($h); if (fwrite($h, $n) !== strlen($n) || !ftruncate($h, strlen($n))) throw new RuntimeException('crew write'); fflush($h); }
    fclose($h); return $r;
}
function worker(): ?array {
    $t = $_COOKIE['wd'] ?? ''; if (!is_string($t) || !preg_match('/^[a-f0-9]{64}$/', $t)) return null;
    return crew_(function (array &$j) use ($t) { $s = $j['sess'][hash('sha256', $t)] ?? null; if (!$s || $s['exp'] < time()) return null; foreach ($j['staff'] as $w) if ($w['id'] === $s['id']) return $w; return null; });
}
function wd_cookie(string $v, int $exp): void { setcookie('wd', $v, ['expires' => $exp, 'path' => '/wardrobe/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']); }
/* ok, bad or wait */
function crew_login(string $c): string {
    $c = preg_replace('/\D/', '', strtr($c, array_combine(['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'], range(0, 9)))); $ip = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
    return crew_(function (array &$j) use ($c, $ip) {
        $now = time(); $j['miss'] = array_values(array_filter($j['miss'], fn($m) => $m[1] > $now - 900));
        if (count($j['miss']) >= 200 || count(array_filter($j['miss'], fn($m) => $m[0] === $ip)) >= 10) return 'wait';
        foreach ($j['staff'] as $w) if (strlen($c) === 13 && $w['id'] === substr($c, 0, 3) && password_verify(substr($c, 3), $w['pass'])) {
            $t = bin2hex(random_bytes(32)); $j['sess'] = array_filter($j['sess'], fn($s) => $s['exp'] > $now); $j['sess'][hash('sha256', $t)] = ['id' => $w['id'], 'exp' => $now + CREW_DAYS * 86400];
            wd_cookie($t, $now + CREW_DAYS * 86400); return 'ok';
        }
        $j['miss'][] = [$ip, $now]; return 'bad';
    });
}
if (defined('CREW_LIB')) return;

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function out(array $d, int $c = 200): never { http_response_code($c); header('Content-Type: application/json; charset=utf-8'); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
set_exception_handler(function ($e) { error_log('wardrobe crew: ' . get_class($e) . ' line ' . $e->getLine()); out(['error' => 'server'], 500); });
$u = me(); $own = $u && $u['role'] === 'owner';
$jobs = fn(array $j) => array_values(array_map(fn($x) => ['h' => $x['h'], 't' => $x['t']], $j['jobs']));
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($own) out(crew_(fn(array &$j) => ['jobs' => $jobs($j), 'staff' => array_map(fn($w) => ['id' => $w['id'], 'name' => $w['name']], $j['staff'])]));
    if (worker()) out(['jobs' => crew_(fn(array &$j) => $jobs($j))]);
    out(['error' => 'login'], 401);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_TIVANTA'] ?? '') !== '1') out(['error' => 'bad'], 403);
$r = json_decode((string)file_get_contents('php://input', false, null, 0, 20000), true); $r = is_array($r) ? $r : []; $a = $r['a'] ?? '';
if ($a === 'out') { $t = $_COOKIE['wd'] ?? ''; if (is_string($t)) crew_(function (array &$j) use ($t) { unset($j['sess'][hash('sha256', $t)]); }); wd_cookie('', 1); out(['ok' => 1]); }
if (!$own) out(['error' => $u || worker() ? 'perm' : 'login'], $u || worker() ? 403 : 401);
$ans = function (array $x = []) use ($jobs): never { out($x + crew_(fn(array &$j) => ['jobs' => $jobs($j), 'staff' => array_map(fn($w) => ['id' => $w['id'], 'name' => $w['name']], $j['staff'])])); };
if ($a === 'add') {
    $n = is_string($r['name'] ?? null) ? trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $r['name'])) : ''; if ($n === '' || mb_strlen($n) > 40) out(['error' => 'name'], 400);
    $code = crew_(function (array &$j) use ($n) {
        if (count($j['staff']) >= CREW_MAX) return ''; $ids = array_column($j['staff'], 'id'); do $id = (string)random_int(100, 999); while (in_array($id, $ids, true));
        $s = str_pad((string)random_int(0, 9999999999), 10, '0', STR_PAD_LEFT); $j['staff'][] = ['id' => $id, 'name' => $n, 'pass' => password_hash($s, PASSWORD_DEFAULT)]; return $id . ' ' . substr($s, 0, 5) . ' ' . substr($s, 5);
    });
    if ($code === '') out(['error' => 'full'], 400); $ans(['code' => $code, 'name' => $n]);
}
if ($a === 'del') { $id = (string)($r['id'] ?? ''); crew_(function (array &$j) use ($id) { $j['staff'] = array_values(array_filter($j['staff'], fn($w) => $w['id'] !== $id)); $j['sess'] = array_filter($j['sess'], fn($s) => $s['id'] !== $id); }); $ans(); }
/* A design is only its code, sizes and inside: no client name, no money. */
$h = is_string($r['h'] ?? null) ? $r['h'] : ''; if (!preg_match('/^v[23]-j([A-Za-z0-9]{1,10})-n(\d{1,2})-[A-Za-z0-9-]{10,4000}$/', $h, $m)) out(['error' => 'design'], 400);
$k = $m[1] . '-' . $m[2];
if ($a === 'show') { $full = crew_(function (array &$j) use ($k, $h) { unset($j['jobs'][$k]); if (count($j['jobs']) >= JOBS_MAX) return true; $j['jobs'] = [$k => ['h' => $h, 't' => time()]] + $j['jobs']; return false; }); if ($full) out(['error' => 'full'], 400); $ans(); }
if ($a === 'hide') { crew_(function (array &$j) use ($k) { unset($j['jobs'][$k]); }); $ans(); }
out(['error' => 'bad'], 400);
