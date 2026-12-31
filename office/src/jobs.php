<?php
declare(strict_types=1);
/* All jobs of the owner, so phone and laptop show the same work. In ~/tivanta_wardrobe/jobs.db, outside every web folder.
   A save must name the version it started from: work from another device is never overwritten silently. Removing only hides a job. */
require __DIR__ . '/auth.php';
const DATA_MAX = 300000;
const COUNT_MAX = 5000;
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function out(array $d, int $c = 200): never { http_response_code($c); header('Content-Type: application/json; charset=utf-8'); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); exit; }
set_exception_handler(function ($e) { error_log('wardrobe jobs: ' . get_class($e) . ' line ' . $e->getLine()); out(['error' => 'server'], 500); });
$u = me();
if (!$u) out(['error' => 'login'], 401);
if ($u['role'] !== 'owner') out(['error' => 'perm'], 403);
$d = home_() . '/tivanta_wardrobe'; if (!is_dir($d) && !@mkdir($d, 0700, true) && !is_dir($d)) throw new RuntimeException('dir');
umask(0077);
$p = new PDO('sqlite:' . $d . '/jobs.db', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$p->exec('PRAGMA busy_timeout=8000');
$p->exec('CREATE TABLE IF NOT EXISTS job(code TEXT PRIMARY KEY, name TEXT NOT NULL, ty TEXT NOT NULL, data TEXT NOT NULL, v INTEGER NOT NULL, t INTEGER NOT NULL, del INTEGER NOT NULL DEFAULT 0)');
$q = function (string $s, array $a = []) use ($p): PDOStatement { $x = $p->prepare($s); $x->execute($a); return $x; };
$list = fn() => $q('SELECT code,name,ty,v,t,del FROM job ORDER BY t DESC, code DESC')->fetchAll();
$code = fn($c) => is_string($c) && preg_match('/^[A-Z0-9]{1,10}$/', $c) ? $c : out(['error' => 'job'], 400);
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!isset($_GET['code'])) out(['jobs' => $list()]);
    $r = $q('SELECT code,name,data,v,t FROM job WHERE code=?', [$code($_GET['code'])])->fetch();
    $r ? out($r) : out(['error' => 'gone'], 404);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_TIVANTA'] ?? '') !== '1') out(['error' => 'bad'], 403);
$in = (string)file_get_contents('php://input', false, null, 0, DATA_MAX * 2 + 1);
if (strlen($in) > DATA_MAX * 2) out(['error' => 'big'], 413);
$r = json_decode($in, true); $r = is_array($r) ? $r : [];
$c = $code($r['code'] ?? null); $a = $r['a'] ?? '';
if ($a === 'del' || $a === 'back') { $q('UPDATE job SET del=? WHERE code=?', [$a === 'del' ? time() : 0, $c]); out(['jobs' => $list()]); }
if ($a !== 'save') out(['error' => 'bad'], 400);
$s = $r['data'] ?? ''; $v = $r['v'] ?? 0;
if (!is_string($s) || !is_int($v) || strlen($s) > DATA_MAX) out(['error' => 'big'], 413);
$w = json_decode($s, true);
if (!is_array($w) || !array_is_list($w) || !$w || count($w) > 40) out(['error' => 'design'], 400);
foreach ($w as $x) if (!is_array($x) || !is_array($x['secs'] ?? null) || !$x['secs']) out(['error' => 'design'], 400);
$n = is_string($r['name'] ?? null) ? mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $r['name'])), 0, 120) : '';
$ty = implode(',', array_map(fn($x) => is_string($x['ty'] ?? null) && preg_match('/^[A-Z]$/', $x['ty']) ? $x['ty'] : '', $w));
$p->exec('BEGIN IMMEDIATE');
$o = $q('SELECT data,v,t FROM job WHERE code=?', [$c])->fetch(); $err = '';
if (!$o) { if ($q('SELECT COUNT(*) FROM job')->fetchColumn() >= COUNT_MAX) $err = 'full'; else $q('INSERT INTO job(code,name,ty,data,v,t) VALUES(?,?,?,?,1,?)', [$c, $n, $ty, $s, time()]); $nv = 1; }
elseif ($o['data'] === $s) $nv = $o['v'];
elseif ($o['v'] !== $v) $err = 'clash';
else { $nv = $v + 1; $q('UPDATE job SET name=?,ty=?,data=?,v=?,t=?,del=0 WHERE code=?', [$n, $ty, $s, $nv, time(), $c]); }
$p->exec('COMMIT');
if ($err === 'clash') out(['error' => 'clash', 'v' => $o['v'], 't' => $o['t'], 'jobs' => $list()], 409);
if ($err) out(['error' => $err], 400);
out(['v' => $nv, 'jobs' => $list()]);
