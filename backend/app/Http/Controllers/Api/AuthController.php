<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $username = trim($request->validated('username'));
        $password = $request->validated('password');
        $rawDevice = trim((string) $request->input('device_name', ''));
        $deviceName = $rawDevice !== '' ? $rawDevice : 'api-client';

        $user = User::with('perangkatDaerah')
            ->where('username', $username)
            ->first();

        if (! $user || ! $user->is_active || ! Hash::check($password, $user->password)) {
            return $this->fail('Username atau password tidak sesuai, atau akun sedang nonaktif.', 401);
        }

        $token = $user->createToken($deviceName)->plainTextToken;

        return $this->ok([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => new UserResource($user),
        ], 'Login berhasil');
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return $this->ok(null, 'Logout berhasil');
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->loadMissing('perangkatDaerah');

        return $this->ok(new UserResource($user), 'Data pengguna berhasil diambil');
    }
}
