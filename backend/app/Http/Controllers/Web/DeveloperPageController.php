<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Permintaan;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DeveloperPageController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Developer/DashboardPage');
    }

    public function tugasIndex(): Response
    {
        return Inertia::render('Developer/TugasPage');
    }

    public function tugasShow(Permintaan $permintaan): Response
    {
        Gate::authorize('view', $permintaan);

        return Inertia::render('Developer/TugasDetailPage', [
            'permintaanId' => $permintaan->id,
        ]);
    }
}
