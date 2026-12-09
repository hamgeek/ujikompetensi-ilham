<?php

namespace App\Http\Requests\Api\Permintaan;

use App\Enums\JenisPermintaan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:200'],
            'jenis' => ['required', Rule::enum(JenisPermintaan::class)],
            'deskripsi' => ['required', 'string', 'min:10'],
            'target_tanggal' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        ];
    }

    public function messages(): array
    {
        return [
            'judul.required' => 'Judul permintaan wajib diisi.',
            'judul.max' => 'Judul permintaan maksimal 200 karakter.',
            'jenis.required' => 'Jenis permintaan wajib dipilih.',
            'jenis.enum' => 'Jenis permintaan harus aplikasi_baru, pengembangan_fitur, atau perbaikan_bug.',
            'deskripsi.required' => 'Deskripsi kebutuhan wajib diisi.',
            'deskripsi.min' => 'Deskripsi kebutuhan minimal 10 karakter.',
            'target_tanggal.required' => 'Target waktu penyelesaian wajib diisi.',
            'target_tanggal.date_format' => 'Format target tanggal harus YYYY-MM-DD.',
            'target_tanggal.after_or_equal' => 'Target tanggal tidak boleh sebelum hari ini.',
        ];
    }
}
