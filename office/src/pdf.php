<?php
declare(strict_types=1);
/* PDFs of a job. Only the owner sees them. Files are in ~/tivanta_wardrobe/pdf, outside every web folder. */
require __DIR__ . '/auth.php';
const FILE_MAX = 25 * 1048576;
const ALL_MAX = 5 * 1073741824; /* never fills the hosting: the website and the accounts app need room too */
const COUNT_MAX = 3000;
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function out(array $d, int $c = 200): never { http_response_code($c); header('Content-Type: application/json; charset=utf-8'); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
set_exception_handler(function ($e) { error_log('wardrobe pdf: ' . get_class($e) . ' line ' . $e->getLine()); out(['error' => 'server'], 500); });
function dir_(): string { $d = home_() . '/tivanta_wardrobe/pdf'; if (!is_dir($d) && !mkdir($d, 0700, true) && !is_dir($d)) throw new RuntimeException('dir'); return $d; }
/* Runs $f on the list while holding a lock; saves when it changed. */
function list_(callable $f): mixed {
    $o = umask(0077); $h = fopen(dir_() . '/list.json', 'c+'); umask($o);
    if (!$h || !flock($h, LOCK_EX)) throw new RuntimeException('lock');
    $s = (string)stream_get_contents($h); $j = $s === '' ? [] : json_decode($s, true);
    if (!is_array($j)) throw new RuntimeException('list');
    $was = $j; $r = $f($j);
    if ($j !== $was) { $n = json_encode($j, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); rewind($h); if (fwrite($h, $n) !== strlen($n) || !ftruncate($h, strlen($n))) throw new RuntimeException('write'); fflush($h); }
    fclose($h); return $r;
}
$all = fn(array $x = []) => $x + list_(fn(array &$j) => ['files' => array_map(fn($f) => ['id' => $f['id'], 'job' => $f['job'], 'name' => $f['name'], 'size' => $f['size'], 't' => $f['t']], $j), 'max' => ALL_MAX]);
$u = me();
if (!$u) out(['error' => 'login'], 401);
if ($u['role'] !== 'owner') out(['error' => 'perm'], 403);
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!isset($_GET['id'])) out($all());
    $id = $_GET['id']; $f = is_string($id) ? list_(function (array &$j) use ($id) { foreach ($j as $f) if ($f['id'] === $id) return $f; return null; }) : null;
    $p = $f ? dir_() . '/' . $f['id'] . '.pdf' : '';
    if (!$f || !is_file($p)) out(['error' => 'gone'], 404);
    header('Content-Type: application/pdf'); header('Content-Length: ' . filesize($p));
    header("Content-Disposition: attachment; filename=\"" . $f['job'] . ".pdf\"; filename*=UTF-8''" . rawurlencode($f['name']));
    while (ob_get_level()) ob_end_clean();
    readfile($p); exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_TIVANTA'] ?? '') !== '1') out(['error' => 'bad'], 403);
$a = $_GET['a'] ?? '';
if ($a === 'del') {
    $id = is_string($_GET['id'] ?? null) ? $_GET['id'] : '';
    list_(function (array &$j) use ($id) { foreach ($j as $k => $f) if ($f['id'] === $id) { $p = dir_() . '/' . $f['id'] . '.pdf'; if (is_file($p) && !unlink($p)) throw new RuntimeException('unlink'); unset($j[$k]); } $j = array_values($j); });
    out($all());
}
if ($a !== 'add') out(['error' => 'bad'], 400);
$job = $_GET['job'] ?? ''; if (!is_string($job) || !preg_match('/^[A-Z0-9]{1,10}$/', $job)) out(['error' => 'job'], 400);
$name = is_string($_GET['name'] ?? null) ? $_GET['name'] : ''; if (!mb_check_encoding($name, 'UTF-8')) $name = '';
$name = mb_substr(trim(preg_replace('~[\x00-\x1F\x7F/\\\\]+~', ' ', $name)), 0, 120); if ($name === '') $name = $job . '.pdf';
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > FILE_MAX) out(['error' => 'big'], 413);
set_time_limit(300);
$tmp = tempnam(dir_(), 'up'); register_shutdown_function(function () use ($tmp) { if (is_file($tmp)) unlink($tmp); });
$in = fopen('php://input', 'rb'); $o = fopen($tmp, 'wb'); $n = stream_copy_to_stream($in, $o, FILE_MAX + 1); $ok = fclose($o);
if ($n === false || !$ok) throw new RuntimeException('copy');
if ($n > FILE_MAX) out(['error' => 'big'], 413);
if ($n === 0 || $n !== (int)($_SERVER['CONTENT_LENGTH'] ?? $n)) out(['error' => 'cut'], 400);
if (!str_contains((string)file_get_contents($tmp, false, null, 0, 1024), '%PDF-')) out(['error' => 'pdf'], 400);
$sum = hash_file('sha256', $tmp);
$r = list_(function (array &$j) use ($job, $name, $n, $sum, $tmp) {
    foreach ($j as $f) if ($f['job'] === $job && $f['sum'] === $sum) return 'same';
    if (count($j) >= COUNT_MAX || array_sum(array_column($j, 'size')) + $n > ALL_MAX) return 'full';
    $id = bin2hex(random_bytes(12)); chmod($tmp, 0600); if (!rename($tmp, dir_() . '/' . $id . '.pdf')) throw new RuntimeException('move');
    array_unshift($j, ['id' => $id, 'job' => $job, 'name' => $name, 'size' => $n, 't' => time(), 'sum' => $sum]); return 'ok';
});
if ($r === 'full') out(['error' => 'full'], 400);
out($all(['same' => $r === 'same']));
