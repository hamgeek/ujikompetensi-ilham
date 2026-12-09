<?php

namespace App\Policies;

use App\Enums\PeranUser;
use App\Models\Permintaan;
use App\Models\User;

class PermintaanPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Permintaan $permintaan): bool
    {
        if ($user->peran === PeranUser::Admin) {
            return true;
        }

        if ($user->peran === PeranUser::Developer) {
            return $permintaan->developer_id === $user->id;
        }

        return $user->perangkat_daerah_id !== null
            && $permintaan->perangkat_daerah_id === $user->perangkat_daerah_id;
    }

    public function create(User $user): bool
    {
        return $user->peran === PeranUser::Operator && $user->perangkat_daerah_id !== null;
    }

    public function update(User $user, Permintaan $permintaan): bool
    {
        return $user->peran === PeranUser::Operator
            && $user->perangkat_daerah_id !== null
            && $permintaan->perangkat_daerah_id === $user->perangkat_daerah_id;
    }

    public function delete(User $user, Permintaan $permintaan): bool
    {
        return $this->update($user, $permintaan);
    }

    public function transitionStatus(User $user, Permintaan $permintaan): bool
    {
        if ($user->peran === PeranUser::Admin) {
            return true;
        }

        if ($user->peran === PeranUser::Developer) {
            return $permintaan->developer_id === $user->id;
        }

        return false;
    }

    public function storeProgres(User $user, Permintaan $permintaan): bool
    {
        return $user->peran === PeranUser::Developer
            && $permintaan->developer_id === $user->id;
    }
}
