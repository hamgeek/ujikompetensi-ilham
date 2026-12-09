<?php

namespace App\Http\Requests\Api\Permintaan;

use Illuminate\Foundation\Http\FormRequest;

class StoreProgresPermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'catatan' => ['required', 'string', 'min:5', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'catatan.required' => 'Catatan progres wajib diisi.',
            'catatan.min' => 'Catatan progres minimal 5 karakter.',
            'catatan.max' => 'Catatan progres maksimal 2000 karakter.',
        ];
    }
}
