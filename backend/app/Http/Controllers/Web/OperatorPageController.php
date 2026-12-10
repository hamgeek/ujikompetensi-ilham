<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Permintaan;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OperatorPageController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Operator/DashboardPage');
    }

    public function permintaanIndex(): Response
    {
        return Inertia::render('Operator/PermintaanPage');
    }

    public function permintaanCreate(): Response
    {
        Gate::authorize('create', Permintaan::class);

        return Inertia::render('Operator/PermintaanFormPage', [
            'mode' => 'create',
        ]);
    }

    public function permintaanShow(Permintaan $permintaan): Response
    {
        Gate::authorize('view', $permintaan);

        return Inertia::render('Operator/PermintaanDetailPage', [
            'permintaanId' => $permintaan->id,
        ]);
    }

    public function permintaanEdit(Permintaan $permintaan): Response
    {
        Gate::authorize('update', $permintaan);

        return Inertia::render('Operator/PermintaanFormPage', [
            'mode' => 'edit',
            'permintaanId' => $permintaan->id,
        ]);
    }
}
