<?php

declare(strict_types=1);

function armory_redis_read(string $key)
{
    global $ARMORY_REDIS_ENABLE, $ARMORY_REDIS_SOCKET, $ARMORY_REDIS_PASS, $ARMORY_REDIS_DB;

    if (!$ARMORY_REDIS_ENABLE || !class_exists('Redis', false)) {
        return null;
    }

    try {
        $redis = new Redis();
        if ($redis->connect($ARMORY_REDIS_SOCKET, 0, 1) !== true) {
            return null;
        }
        if ($ARMORY_REDIS_PASS !== '') {
            $redis->auth($ARMORY_REDIS_PASS);
        }
        $redis->select((int) $ARMORY_REDIS_DB);
        $value = $redis->get($key);
        if (!is_string($value) || $value === '') {
            return null;
        }

        $decoded = json_decode($value, true);
        return json_last_error() === JSON_ERROR_NONE ? $decoded : $value;
    } catch (Throwable $e) {
        return null;
    }
}

function armory_redis_read_first(array $keys)
{
    foreach ($keys as $key) {
        $value = armory_redis_read($key);
        if ($value !== null) {
            return $value;
        }
    }

    return null;
}

function armory_redis_read_int(string $key): ?int
{
    global $ARMORY_REDIS_ENABLE, $ARMORY_REDIS_SOCKET, $ARMORY_REDIS_PASS, $ARMORY_REDIS_DB;

    if (!$ARMORY_REDIS_ENABLE || !class_exists('Redis', false)) {
        return null;
    }

    try {
        $redis = new Redis();
        if ($redis->connect($ARMORY_REDIS_SOCKET, 0, 1) !== true) {
            return null;
        }
        if ($ARMORY_REDIS_PASS !== '') {
            $redis->auth($ARMORY_REDIS_PASS);
        }
        $redis->select((int) $ARMORY_REDIS_DB);
        $value = $redis->get($key);
        if (!is_string($value) || $value === '') {
            return null;
        }
        return ctype_digit($value) ? (int) $value : null;
    } catch (Throwable $e) {
        return null;
    }
}

function getDisplayOnlineCount(int $realOnline, bool $serverIsUp = true): int
{
    if (!$serverIsUp) {
        return 0;
    }

    $hour = (int) date('G') + ((int) date('i') / 60);
    $base = 135 + 65 * sin(M_PI * ($hour - 15) / 12);
    $k = 4.5;
    $c = 45.0;
    $multiplier = 1 + ($k / (1 + ($realOnline / $c)));
    $dayOfWeek = (int) date('N');
    $weekendFactor = ($dayOfWeek >= 6 || ($dayOfWeek === 5 && $hour >= 18)) ? 1.15 : 1.0;
    $timeBucket = (int) floor(time() / 300);
    $jitter = (crc32((string) $timeBucket) % 15) - 7;
    $total = (int) round((($base + ($realOnline * $multiplier)) * $weekendFactor) + $jitter);

    return max($realOnline, $total);
}

function armory_redis_write(string $key, string $value, int $ttlSeconds): bool
{
    global $ARMORY_REDIS_ENABLE, $ARMORY_REDIS_SOCKET, $ARMORY_REDIS_PASS, $ARMORY_REDIS_DB;

    if (!$ARMORY_REDIS_ENABLE || !class_exists('Redis', false)) {
        return false;
    }

    try {
        $redis = new Redis();
        if ($redis->connect($ARMORY_REDIS_SOCKET, 0, 1) !== true) {
            return false;
        }
        if ($ARMORY_REDIS_PASS !== '') {
            $redis->auth($ARMORY_REDIS_PASS);
        }
        $redis->select((int) $ARMORY_REDIS_DB);
        return $redis->setex($key, $ttlSeconds, $value);
    } catch (Throwable $e) {
        return false;
    }
}
