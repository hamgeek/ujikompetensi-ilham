<?php

namespace App\Policies;

use App\Enums\PeranUser;
use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function view(User $user, User $target): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function create(User $user): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function update(User $user, User $target): bool
    {
        return $user->peran === PeranUser::Admin;
    }

    public function delete(User $user, User $target): bool
    {
        return $user->peran === PeranUser::Admin;
    }
}
