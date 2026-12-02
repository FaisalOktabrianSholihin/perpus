<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Satu kunci data aplikasi (mis. "rakku.buku.baru") beserta nilainya (string JSON).
 *
 * @property string $key
 * @property string $value
 */
class AppData extends Model
{
    protected $table = 'app_data';

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = ['key', 'value'];

    /**
     * Semua data dalam bentuk [kunci => nilai], untuk diisikan ke localStorage frontend.
     *
     * @return array<string, string>
     */
    public static function asState(): array
    {
        return static::query()->pluck('value', 'key')->all();
    }
}
