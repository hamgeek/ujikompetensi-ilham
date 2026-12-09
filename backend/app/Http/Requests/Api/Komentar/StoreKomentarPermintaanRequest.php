<?php

namespace App\Http\Requests\Api\Komentar;

use Illuminate\Foundation\Http\FormRequest;

class StoreKomentarPermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pesan' => ['required', 'string', 'min:2', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'pesan.required' => 'Pesan komentar wajib diisi.',
            'pesan.min' => 'Pesan komentar minimal 2 karakter.',
            'pesan.max' => 'Pesan komentar maksimal 2000 karakter.',
        ];
    }
}
