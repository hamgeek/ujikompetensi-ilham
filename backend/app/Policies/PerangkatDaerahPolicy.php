<?php

namespace App\Policies;

use App\Enums\PeranUser;
use App\Models\PerangkatDaerah;
use App\Models\User;

class PerangkatDaerahPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function view(User $user, PerangkatDaerah $perangkatDaerah): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function create(User $user): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function update(User $user, PerangkatDaerah $perangkatDaerah): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function delete(User $user, PerangkatDaerah $perangkatDaerah): bool
    {
        return $user->peran === PeranUser::Admin;
    }
}
