<?php

namespace App\Http\Middleware;

use BackedEnum;
use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $peran = $user?->peran;

        $role = $peran instanceof BackedEnum ? $peran->value : $peran;

        if (! $role || ! in_array($role, $roles, true)) {
            throw new AuthorizationException('Anda tidak memiliki hak akses untuk endpoint ini.');
        }

        return $next($request);
    }
}
