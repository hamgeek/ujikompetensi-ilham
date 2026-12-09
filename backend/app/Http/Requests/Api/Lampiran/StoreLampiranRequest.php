<?php

namespace App\Http\Requests\Api\Lampiran;

use Illuminate\Foundation\Http\FormRequest;

class StoreLampiranRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Berkas lampiran wajib diunggah.',
            'file.file' => 'Lampiran harus berupa berkas yang valid.',
            'file.mimes' => 'Lampiran hanya boleh berformat PDF, JPG, JPEG, atau PNG.',
            'file.max' => 'Ukuran lampiran maksimal 2 MB.',
        ];
    }
}
