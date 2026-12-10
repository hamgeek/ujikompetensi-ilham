<?php

namespace App\Http\Requests\Api\Permintaan;

use App\Enums\JenisPermintaan;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexPermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'filter' => ['sometimes', 'array'],
            'filter.status' => ['sometimes', 'nullable', Rule::enum(StatusPermintaan::class)],
            'filter.prioritas' => ['sometimes', 'nullable', Rule::enum(PrioritasPermintaan::class)],
            'filter.jenis' => ['sometimes', 'nullable', Rule::enum(JenisPermintaan::class)],
            'filter.perangkat_daerah_id' => ['sometimes', 'nullable', 'uuid'],
            'filter.search' => ['sometimes', 'nullable', 'string', 'max:200'],
            'sort' => ['sometimes', 'nullable', 'string', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ];
    }
}
