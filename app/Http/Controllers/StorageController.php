<?php

namespace App\Http\Controllers;

use App\Models\AppData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Menyimpan data frontend (yang di browser memakai localStorage) ke database SQLite.
 */
class StorageController extends Controller
{
    /** Semua data (berguna untuk backup / debugging). */
    public function index(): JsonResponse
    {
        return response()->json(AppData::asState());
    }

    /** Simpan satu kunci. value = null berarti kunci dihapus. */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'key' => ['required', 'string', 'max:191', 'regex:/^rakku[.:][A-Za-z0-9._:\-]+$/'],
            'value' => ['present', 'nullable', 'string'],
        ]);

        if ($data['value'] === null) {
            AppData::query()->whereKey($data['key'])->delete();
        } else {
            AppData::query()->updateOrCreate(['key' => $data['key']], ['value' => $data['value']]);
        }

        return response()->json(['ok' => true]);
    }
}
