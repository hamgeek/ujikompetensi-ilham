<?php

namespace App\Http\Requests\Api\PerangkatDaerah;

use App\Enums\JenisPerangkatDaerah;
use App\Models\PerangkatDaerah;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePerangkatDaerahRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $param = $this->route('perangkatDaerah');
        $ignoreId = $param instanceof PerangkatDaerah ? $param->id : $param;

        return [
            'kode' => [
                'required',
                'string',
                'max:20',
                Rule::unique('perangkat_daerah', 'kode')->ignore($ignoreId),
            ],
            'nama' => ['required', 'string', 'max:150'],
            'jenis' => ['required', Rule::enum(JenisPerangkatDaerah::class)],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'kode.required' => 'Kode perangkat daerah wajib diisi.',
            'kode.unique' => 'Kode perangkat daerah sudah digunakan.',
            'kode.max' => 'Kode perangkat daerah maksimal 20 karakter.',
            'nama.required' => 'Nama perangkat daerah wajib diisi.',
            'nama.max' => 'Nama perangkat daerah maksimal 150 karakter.',
            'jenis.required' => 'Jenis perangkat daerah wajib dipilih.',
            'jenis.enum' => 'Jenis perangkat daerah harus salah satu dari dinas, badan, atau kecamatan.',
        ];
    }
}
