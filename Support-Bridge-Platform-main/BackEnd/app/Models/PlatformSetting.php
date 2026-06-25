<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class PlatformSetting extends Model
{
    public const ADMIN_PERMISSIONS_PREFIX = 'admin_permissions.';

    protected $fillable = [
        'key',
        'value',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'array',
        ];
    }

    public function scopeForKey(Builder $query, string $key): Builder
    {
        return $query->where('key', $key);
    }

    public function scopeForPrefix(Builder $query, string $prefix): Builder
    {
        return $query->where('key', 'like', $prefix.'%');
    }

    public static function adminPermissionsKey(string $scope): string
    {
        return self::ADMIN_PERMISSIONS_PREFIX.$scope;
    }

    public static function getValue(string $key, mixed $default = null): mixed
    {
        return self::query()->forKey($key)->value('value') ?? $default;
    }

    public static function putValue(string $key, mixed $value): self
    {
        return self::query()->updateOrCreate([
            'key' => $key,
        ], [
            'value' => $value,
        ]);
    }
}
