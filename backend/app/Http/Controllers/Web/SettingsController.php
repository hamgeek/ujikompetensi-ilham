<?php

namespace App\Http\Controllers\Web;

use App\Enums\PeranUser;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function profile(Request $request): Response
    {
        return Inertia::render('Settings/ProfilePage', [
            'status' => $request->session()->get('status'),
        ]);
    }

    public function updateProfile(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->fill($request->validated());

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return to_route('profile.edit')->with('status', 'Profil berhasil diperbarui.');
    }

    public function destroyProfile(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->peran === PeranUser::Admin) {
            return back()->withErrors([
                'password' => 'Akun Admin tidak diperbolehkan menghapus dirinya sendiri.',
            ]);
        }

        Auth::logout();

        $user->tokens()->delete();
        DB::table('sessions')->where('user_id', $user->id)->delete();
        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }

    public function security(): Response
    {
        return Inertia::render('Settings/SecurityPage');
    }

    public function updatePassword(PasswordUpdateRequest $request): RedirectResponse
    {
        $request->user()->update([
            'password' => $request->validated('password'),
        ]);

        return back()->with('status', 'Password berhasil diperbarui.');
    }

    public function appearance(): Response
    {
        return Inertia::render('Settings/AppearancePage');
    }
}
