<?php

namespace App\Http\Controllers\Web;

use App\Enums\PeranUser;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function home(Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user) {
            return redirect()->route('login');
        }

        return $this->redirectByRole($user);
    }

    public function loginView(Request $request): Response|RedirectResponse
    {
        if ($request->user()) {
            return $this->redirectByRole($request->user());
        }

        return Inertia::render('Auth/LoginPage', [
            'status' => $request->session()->get('status'),
        ]);
    }

    public function dashboard(Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user) {
            return redirect()->route('login');
        }

        return $this->redirectByRole($user);
    }

    public function notifications(): Response
    {
        return Inertia::render('Shared/NotificationsPage');
    }

    private function redirectByRole(User $user): RedirectResponse
    {
        if ($user->peran === PeranUser::Admin) {
            return redirect()->route('admin.dashboard');
        }

        if ($user->peran === PeranUser::Developer) {
            return redirect()->route('developer.dashboard');
        }

        return redirect()->route('operator.dashboard');
    }
}
