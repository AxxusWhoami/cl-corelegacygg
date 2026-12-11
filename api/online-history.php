<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Client-Info, Apikey');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Método no permitido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

require __DIR__ . '/../params.php';
require __DIR__ . '/ratelimit.php';
require __DIR__ . '/armory-redis.php';
check_rate_limit($DDOS_REDIS_ENABLE, $DDOS_REDIS_SOCKET, $DDOS_REDIS_PASS, $DDOS_REDIS_DB, $DDOS_REDIS_PREFIX, 60, 30);

$history = armory_redis_read($ARMORY_REDIS_PREFIX . 'online_history');

if (!is_array($history) || $history === []) {
    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'data' => null,
        'message' => 'Historial de jugadores no disponible temporalmente.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Cada elemento: [timestamp_unix, realmid, players_online, uptime_segundos, maxplayers, latency_ms]
// Ordenado de más antiguo a más reciente; el último es el dato más actual.
$latest = null;
foreach ($history as $entry) {
    if (is_array($entry) && count($entry) >= 6 && is_numeric($entry[0] ?? null)) {
        $latest = $entry;
    }
}

if ($latest === null) {
    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'data' => null,
        'message' => 'Historial de jugadores no disponible temporalmente.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(200);
echo json_encode([
    'ok' => true,
    'data' => [
        'realm_id'      => (int) $latest[1],
        'players_online' => (int) $latest[2],
        'uptime'        => (int) $latest[3],
        'max_players'   => (int) $latest[4],
        'latency_ms'    => (int) $latest[5],
        'updated_at'    => date('Y-m-d H:i:s', (int) $latest[0]),
    ],
], JSON_UNESCAPED_UNICODE);
