<?php
// API de votación de características en desarrollo (página /underdevelopment).
// GET  /api/votes.php                   → recuentos de votos (+ votos propios si se envía token SSO)
// POST /api/votes.php {"feature": slug} → emite un voto (requiere sesión SSO; 1 voto por cuenta y característica)
// PHP 7.4 · almacenamiento en data/votes.json con flock · sin dependencias externas.

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Client-Info, Apikey');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

const FEATURES = [
    'paseo-classic',
    'battle-pets',
    'roguelike',
    'luz-roja-luz-verde',
    'batiburrillo-solo',
    'simon-emotes',
    'memoria-runica',
    'tres-en-raya',
];

const VOTES_FILE = __DIR__ . '/../data/votes.json';

require __DIR__ . '/../params.php';
require __DIR__ . '/ratelimit.php';
check_rate_limit($DDOS_REDIS_ENABLE, $DDOS_REDIS_SOCKET, $DDOS_REDIS_PASS, $DDOS_REDIS_DB, $DDOS_REDIS_PREFIX, 60, 20);

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function empty_state(): array
{
    return ['counts' => array_fill_keys(FEATURES, 0), 'voters' => []];
}

function load_votes(): array
{
    if (!is_file(VOTES_FILE)) {
        return empty_state();
    }
    $raw = file_get_contents(VOTES_FILE);
    $data = json_decode((string) $raw, true);
    if (!is_array($data) || !isset($data['counts'], $data['voters'])) {
        return empty_state();
    }
    return $data;
}

function bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/^Bearer\s+([0-9a-f]{64})$/i', trim($header), $m)) {
        return null;
    }
    return $m[1];
}

// Misma validación que assets/sso.js: POST a accounts.corelegacy.gg/api.php con el token.
function validate_session(string $token): ?string
{
    $ch = curl_init('https://accounts.corelegacy.gg/api.php?function=validate-session');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_HTTPHEADER     => ['Authorization: Bearer ' . $token, 'Content-Type: application/json'],
        CURLOPT_POSTFIELDS     => '{}',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 8,
    ]);
    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    if ($status !== 200 || !is_string($body)) {
        return null;
    }
    $json = json_decode($body, true);
    $username = $json['data']['username'] ?? null;
    if (!is_string($username) || $username === '') {
        return null;
    }
    return strtolower($username);
}

function save_vote(string $username, string $feature): array
{
    if (!is_dir(dirname(VOTES_FILE))) {
        @mkdir(dirname(VOTES_FILE), 0775, true);
    }
    $fh = fopen(VOTES_FILE, 'c+');
    if ($fh === false) {
        return ['ok' => false, 'storage' => true];
    }
    flock($fh, LOCK_EX);
    $data = json_decode((string) stream_get_contents($fh), true);
    if (!is_array($data) || !isset($data['counts'], $data['voters'])) {
        $data = empty_state();
    }
    if (isset($data['voters'][$username][$feature])) {
        flock($fh, LOCK_UN);
        fclose($fh);
        return ['ok' => false, 'duplicate' => true];
    }
    $data['voters'][$username][$feature] = true;
    $data['counts'][$feature] = ($data['counts'][$feature] ?? 0) + 1;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($data, JSON_UNESCAPED_UNICODE));
    flock($fh, LOCK_UN);
    fclose($fh);
    return ['ok' => true, 'counts' => $data['counts']];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $token = bearer_token();
    $voted = null;
    if ($token !== null) {
        $username = validate_session($token);
        if ($username !== null) {
            $data = load_votes();
            $voted = array_values(array_filter(
                FEATURES,
                static fn (string $slug): bool => isset($data['voters'][$username][$slug])
            ));
        }
    }
    $payload = ['ok' => true, 'counts' => load_votes()['counts']];
    if ($voted !== null) {
        $payload['voted'] = $voted;
    }
    respond(200, $payload);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = bearer_token();
    if ($token === null) {
        respond(401, ['ok' => false, 'message' => 'Necesitas iniciar sesión para votar.']);
    }
    $username = validate_session($token);
    if ($username === null) {
        respond(401, ['ok' => false, 'message' => 'La sesión no es válida o ha expirado. Inicia sesión de nuevo.']);
    }
    $body = json_decode(file_get_contents('php://input') ?: '', true);
    $feature = is_array($body) ? ($body['feature'] ?? null) : null;
    if (!is_string($feature) || !in_array($feature, FEATURES, true)) {
        respond(400, ['ok' => false, 'message' => 'Característica no válida.']);
    }
    $result = save_vote($username, $feature);
    if ($result['ok'] === false && !empty($result['storage'])) {
        respond(500, ['ok' => false, 'message' => 'No se pudo registrar el voto. Inténtalo de nuevo.']);
    }
    if ($result['ok'] === false) {
        $data = load_votes();
        $voted = array_values(array_filter(
            FEATURES,
            static fn (string $slug): bool => isset($data['voters'][$username][$slug])
        ));
        respond(200, ['ok' => true, 'counts' => $data['counts'], 'voted' => $voted, 'already' => true]);
    }
    respond(200, ['ok' => true, 'counts' => $result['counts']]);
}

respond(405, ['ok' => false, 'message' => 'Método no permitido.']);
