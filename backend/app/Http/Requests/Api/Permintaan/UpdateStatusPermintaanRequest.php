<?php

namespace App\Http\Requests\Api\Permintaan;

use App\Enums\PeranUser;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStatusPermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(StatusPermintaan::class)],
            'catatan' => ['required_if:status,ditolak,selesai', 'nullable', 'string', 'max:2000'],
            'prioritas' => [
                'required_if:status,disetujui',
                'nullable',
                Rule::enum(PrioritasPermintaan::class),
            ],
            'developer_id' => [
                'required_if:status,disetujui',
                'nullable',
                'uuid',
                Rule::exists('users', 'id')
                    ->where('peran', PeranUser::Developer->value)
                    ->where('is_active', true)
                    ->whereNull('deleted_at'),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'status.required' => 'Status tujuan wajib dipilih.',
            'status.enum' => 'Status tujuan tidak valid.',
            'catatan.required_if' => 'Catatan wajib diisi saat menolak atau menyelesaikan permintaan.',
            'prioritas.required_if' => 'Tingkat prioritas wajib ditetapkan saat menyetujui permintaan.',
            'prioritas.enum' => 'Prioritas harus rendah, sedang, atau tinggi.',
            'developer_id.required_if' => 'Developer penanggung jawab wajib dipilih saat menyetujui permintaan.',
            'developer_id.exists' => 'Developer tidak ditemukan atau sedang nonaktif.',
        ];
    }
}
