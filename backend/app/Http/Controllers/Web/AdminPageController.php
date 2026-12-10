<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Permintaan;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AdminPageController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Admin/DashboardPage');
    }

    public function permintaanIndex(): Response
    {
        return Inertia::render('Admin/PermintaanPage');
    }

    public function permintaanShow(Permintaan $permintaan): Response
    {
        Gate::authorize('view', $permintaan);

        return Inertia::render('Admin/PermintaanDetailPage', [
            'permintaanId' => $permintaan->id,
        ]);
    }

    public function perangkatDaerahIndex(): Response
    {
        return Inertia::render('Admin/PerangkatDaerahPage');
    }

    public function usersIndex(): Response
    {
        return Inertia::render('Admin/UsersPage');
    }
}
