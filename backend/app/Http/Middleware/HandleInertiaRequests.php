<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user instanceof User) {
            $user->loadMissing('perangkatDaerah');
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'peran' => $user->peran->value,
                    'is_active' => $user->is_active,
                    'perangkat_daerah_id' => $user->perangkat_daerah_id,
                    'perangkat_daerah' => $user->perangkatDaerah ? [
                        'id' => $user->perangkatDaerah->id,
                        'kode' => $user->perangkatDaerah->kode,
                        'nama' => $user->perangkatDaerah->nama,
                        'jenis' => $user->perangkatDaerah->jenis->value,
                    ] : null,
                ] : null,
            ],
            'notifications' => [
                'unread_count' => $user instanceof User ? $user->unreadNotifications()->count() : 0,
            ],
            'flash' => [
                'status' => $request->session()->get('status'),
            ],
        ];
    }
}
