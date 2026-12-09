<?php

namespace App\Http\Requests\Api\User;

use App\Enums\PeranUser;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $param = $this->route('user');
        $ignoreId = $param instanceof User ? $param->id : $param;

        return [
            'name' => ['required', 'string', 'max:150'],
            'username' => [
                'required',
                'string',
                'max:50',
                'regex:/^[a-zA-Z0-9._]+$/',
                Rule::unique('users', 'username')->ignore($ignoreId),
            ],
            'email' => [
                'nullable',
                'email',
                'max:150',
                Rule::unique('users', 'email')->ignore($ignoreId),
            ],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
            'peran' => ['required', Rule::enum(PeranUser::class)],
            'perangkat_daerah_id' => [
                'required_if:peran,operator',
                'nullable',
                'uuid',
                Rule::exists('perangkat_daerah', 'id')->whereNull('deleted_at'),
            ],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'username.required' => 'Username wajib diisi.',
            'username.unique' => 'Username sudah digunakan.',
            'username.regex' => 'Username hanya boleh berisi huruf, angka, titik, dan garis bawah.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah digunakan.',
            'password.min' => 'Password minimal 8 karakter.',
            'peran.required' => 'Peran pengguna wajib dipilih.',
            'peran.enum' => 'Peran pengguna harus admin, developer, atau operator.',
            'perangkat_daerah_id.required_if' => 'Perangkat daerah wajib dipilih untuk pengguna dengan peran operator.',
            'perangkat_daerah_id.exists' => 'Perangkat daerah tidak ditemukan.',
        ];
    }
}
