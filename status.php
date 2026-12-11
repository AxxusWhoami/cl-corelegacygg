<?php

declare(strict_types=1);

function sendStatusHeaders(): void
{
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Client-Info, Apikey');
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
}

function sendUnavailable(): void
{
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'unavailable'], JSON_UNESCAPED_UNICODE);
    exit;
}

function connectArmoryRedis()
{
    if (!class_exists('Redis', false)) {
        return null;
    }

    $redis = new Redis();
    $connected = file_exists('/var/run/redis/redis-armory.sock')
        ? $redis->connect('/var/run/redis/redis-armory.sock', 0, 1)
        : $redis->connect('127.0.0.1', 6360, 1);

    if ($connected !== true || $redis->select(0) !== true || $redis->ping() === false) {
        return null;
    }

    return $redis;
}

function rateLimitExceeded($redis, string $ip): bool
{
    $script = <<<'LUA'
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local current = redis.call('INCR', key)
if current == 1 then
    redis.call('EXPIRE', key, window)
end
if current > limit then
    return 0
end
return 1
LUA;

    try {
        $result = $redis->eval($script, ['corelegacy:ratelimit:status:' . $ip, 30, 60], 1);
        return $result !== false && (int) $result === 0;
    } catch (Throwable $e) {
        return false;
    }
}

function normalizeInt($value, int $minimum = 0, int $maximum = 4102444800): ?int
{
    if (is_int($value)) {
        $number = $value;
    } elseif (is_string($value) && preg_match('/^\d+$/D', trim($value)) === 1) {
        $number = (int) trim($value);
    } else {
        return null;
    }

    return $number >= $minimum && $number <= $maximum ? $number : null;
}

function normalizeFloat($value, float $minimum, float $maximum): ?float
{
    if (!is_numeric($value)) {
        return null;
    }

    $number = (float) $value;
    return is_finite($number) && $number >= $minimum && $number <= $maximum ? $number : null;
}

function normalizeStatus($value): ?bool
{
    if ($value === '1' || $value === 1) {
        return true;
    }
    if ($value === '0' || $value === 0) {
        return false;
    }

    return null;
}

function isoTimestamp(?int $timestamp): ?string
{
    return $timestamp === null ? null : gmdate('c', $timestamp);
}

function humanUptime(?int $seconds): ?string
{
    if ($seconds === null) {
        return null;
    }

    $days = intdiv($seconds, 86400);
    $hours = intdiv($seconds % 86400, 3600);
    $minutes = intdiv($seconds % 3600, 60);
    $parts = [];

    if ($days > 0) {
        $parts[] = $days . 'd';
    }
    if ($hours > 0) {
        $parts[] = $hours . 'h';
    }
    if ($minutes > 0 || $parts === []) {
        $parts[] = $minutes . 'm';
    }

    return implode(' ', $parts);
}

sendStatusHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $redis = connectArmoryRedis();
} catch (Throwable $e) {
    $redis = null;
}

if ($redis === null) {
    sendUnavailable();
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (rateLimitExceeded($redis, $ip)) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'rate_limited'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $values = [
        'status' => $redis->get('corelegacy:status'),
        'logon_status' => $redis->get('corelegacy:logon_status'),
        'players_online' => $redis->get('corelegacy:players_online'),
        'maxplayers' => $redis->get('corelegacy:maxplayers'),
        'uptime' => $redis->get('corelegacy:uptime'),
        'uptime_14d' => $redis->get('corelegacy:uptime_14d'),
        'online_history' => $redis->get('corelegacy:online_history'),
    ];
} catch (Throwable $e) {
    sendUnavailable();
}

$serverOnline = normalizeStatus($values['status']);
$logonOnline = normalizeStatus($values['logon_status']);
$playersOnline = normalizeInt($values['players_online'], 0, 10000000);
$maxPlayers = normalizeInt($values['maxplayers'], 0, 10000000);
$uptimeSeconds = normalizeInt($values['uptime'], 0, 4102444800);

$availability = null;
if (is_string($values['uptime_14d']) && trim($values['uptime_14d']) !== '') {
    $availabilitySource = json_decode($values['uptime_14d'], true);
    if (is_array($availabilitySource)) {
        $pct = normalizeFloat($availabilitySource['pct'] ?? null, 0, 100);
        $onlineSamples = normalizeInt($availabilitySource['online_samples'] ?? null, 0, 1000000000);
        $totalSamples = normalizeInt($availabilitySource['total_samples'] ?? null, 0, 1000000000);
        $updatedAt = normalizeInt($availabilitySource['updated_at'] ?? null);

        if ($pct !== null && $onlineSamples !== null && $totalSamples !== null && $updatedAt !== null && $onlineSamples <= $totalSamples) {
            $availability = [
                'pct' => $pct,
                'online_samples' => $onlineSamples,
                'total_samples' => $totalSamples,
                'updated_at' => $updatedAt,
                'updated_at_iso' => isoTimestamp($updatedAt),
            ];
        }
    }
}

$latencyMs = null;
$lastUpdate = null;
if (is_string($values['online_history']) && trim($values['online_history']) !== '') {
    $history = json_decode($values['online_history'], true);
    if (is_array($history) && $history !== []) {
        $lastSample = $history[array_key_last($history)];
        if (is_array($lastSample) && count($lastSample) >= 6) {
            $sampleTimestamp = normalizeInt($lastSample[0] ?? null);
            if ($sampleTimestamp !== null && $sampleTimestamp <= time()) {
                $lastUpdate = $sampleTimestamp;
            }
            $latencyMs = normalizeInt($lastSample[5] ?? null, 0, 100000);
        }
    }
}

$secondsSinceUpdate = $lastUpdate === null ? null : max(0, time() - $lastUpdate);
$fresh = $secondsSinceUpdate !== null && $secondsSinceUpdate <= 900;

http_response_code(200);
echo json_encode([
    'ok' => true,
    'data' => [
        'server_online' => $serverOnline,
        'logon_online' => $logonOnline,
        'players_online' => $playersOnline,
        'max_players' => $maxPlayers,
        'latency_ms' => $latencyMs,
        'uptime_seconds' => $uptimeSeconds,
        'uptime_human' => humanUptime($uptimeSeconds),
        'availability_14d' => $availability,
        'last_update' => $lastUpdate,
        'last_update_iso' => isoTimestamp($lastUpdate),
        'seconds_since_update' => $secondsSinceUpdate,
        'fresh' => $fresh,
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
