<?php

namespace App\Policies;

use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\User;

class LampiranPolicy
{
    public function view(User $user, Lampiran $lampiran): bool
    {
        $lampiran->loadMissing('permintaan');

        if (! $lampiran->permintaan) {
            return false;
        }

        return (new PermintaanPolicy)->view($user, $lampiran->permintaan);
    }

    public function create(User $user, Permintaan $permintaan): bool
    {
        return (new PermintaanPolicy)->update($user, $permintaan);
    }

    public function delete(User $user, Lampiran $lampiran): bool
    {
        $lampiran->loadMissing('permintaan');

        if (! $lampiran->permintaan) {
            return false;
        }

        return (new PermintaanPolicy)->update($user, $lampiran->permintaan);
    }
}
