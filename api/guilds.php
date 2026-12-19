<?php
/**
 * Buscador de Hermandades — Endpoint JSON (Fase 1).
 * GET /api/guilds.php
 *
 * Devuelve las hermandades con el filtrado y la ordenación resueltos en
 * servidor. El cliente envía los filtros por query string:
 *   q, faction (alliance|horde), focus (csv), schedule, role, class,
 *   officers_online (1), sort (officers|members|online|recent)
 *
 * REEMPLAZO POR BD (Fase 2): sustituir require data/mock_guilds.php por PDO:
 *   $pdo = new PDO('mysql:host=...;dbname=...;charset=utf8mb4', $user, $pass, [
 *       PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
 *       PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
 *   ]);
 *   $stmt = $pdo->prepare('SELECT * FROM guilds WHERE recruiting = 1');
 * Mantener la MISMA estructura de respuesta para no tocar el JS.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, max-age=0');

// La web anfitriona es estática: este endpoint solo lee, así que bastan GET y HEAD.
if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD'], true)) {
    http_response_code(405);
    header('Allow: GET, HEAD');
    echo json_encode(['ok' => false, 'error' => 'Método no permitido']);
    exit;
}

/** @var array<int, array<string, mixed>> $guilds */
$guilds = require __DIR__ . '/../data/mock_guilds.php';

// ===== 1. Normalización de filtros =====
$q = trim((string)($_GET['q'] ?? ''));
$faction = $_GET['faction'] ?? '';
$focus = array_filter(array_map('trim', explode(',', (string)($_GET['focus'] ?? ''))));
$schedule = $_GET['schedule'] ?? '';
$role = $_GET['role'] ?? '';
$class = $_GET['class'] ?? '';
$officersOnline = ($_GET['officers_online'] ?? '') === '1';
$sort = $_GET['sort'] ?? 'officers';

$VALID_FACTIONS = ['alliance', 'horde'];
$VALID_SCHEDULES = ['manana', 'tarde', 'noche', 'finde'];
$VALID_ROLES = ['tank', 'heal', 'dps'];
$VALID_SORTS = ['officers', 'members', 'online', 'recent'];
$VALID_CLASSES = [
    'guerrero', 'paladin', 'cazador', 'picaro', 'sacerdote',
    'caballero-de-la-muerte', 'chaman', 'mago', 'brujo', 'druida',
];
$VALID_FOCUS = ['pve', 'pvp', 'social', 'leveling', 'heroicas'];

if (!in_array($faction, $VALID_FACTIONS, true)) {
    $faction = '';
}
if (!in_array($schedule, $VALID_SCHEDULES, true)) {
    $schedule = '';
}
if (!in_array($role, $VALID_ROLES, true)) {
    $role = '';
}
if (!in_array($sort, $VALID_SORTS, true)) {
    $sort = 'officers';
}
$focus = array_values(array_intersect($focus, $VALID_FOCUS));
if (!in_array($class, $VALID_CLASSES, true)) {
    $class = '';
}

// ===== 2. Filtrado en servidor =====
$results = [];
foreach ($guilds as $guild) {
    if (!($guild['recruiting'] ?? false)) {
        continue;
    }

    if ($q !== '') {
        // Sin mb_strtolower (extensión mbstring no siempre disponible): caso ascii +
        // comparación insensible a acentos mediante transliteración iconv si existe.
        $normalize = static function (string $text): string {
            $lower = function_exists('mb_strtolower')
                ? mb_strtolower($text, 'UTF-8')
                : strtolower($text);
            $transliterated = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $lower);
            return $transliterated !== false && $transliterated !== '' ? strtolower($transliterated) : $lower;
        };
        $haystack = $normalize(
            ($guild['name'] ?? '') . ' ' . ($guild['description'] ?? '') . ' ' . ($guild['progress'] ?? '')
        );
        if (strpos($haystack, $normalize($q)) === false) {
            continue;
        }
    }

    if ($faction !== '' && ($guild['faction'] ?? '') !== $faction) {
        continue;
    }

    if ($focus !== [] && !array_intersect($focus, $guild['focus'] ?? [])) {
        continue;
    }

    if ($schedule !== '' && ($guild['schedule'] ?? '') !== $schedule) {
        continue;
    }

    if ($role !== '' && !array_key_exists($role, $guild['vacancies'] ?? [])) {
        continue;
    }

    if ($class !== '' && !array_key_exists($class, $guild['recruit_classes'] ?? [])) {
        continue;
    }

    $officers = $guild['officers'] ?? [];
    $onlineOfficers = array_values(array_filter(
        $officers,
        static fn(array $o): bool => (bool)($o['online'] ?? false)
    ));

    if ($officersOnline && $onlineOfficers === []) {
        continue;
    }

    $guild['officers_online_count'] = count($onlineOfficers);
    $results[] = $guild;
}

// ===== 3. Ordenación en servidor =====
usort($results, static function (array $a, array $b) use ($sort): int {
    return match ($sort) {
        'members' => ($b['members'] ?? 0) <=> ($a['members'] ?? 0),
        'online' => ($b['online'] ?? 0) <=> ($a['online'] ?? 0),
        'recent' => strcmp((string)($b['updated_at'] ?? ''), (string)($a['updated_at'] ?? '')),
        default => (($b['officers_online_count'] ?? 0) <=> ($a['officers_online_count'] ?? 0))
            ?: (($b['online'] ?? 0) <=> ($a['online'] ?? 0)),
    };
});

// ===== 4. Respuesta =====
echo json_encode([
    'ok' => true,
    'total' => count($results),
    'generated_at' => date('Y-m-d H:i:s'),
    'guilds' => $results,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
