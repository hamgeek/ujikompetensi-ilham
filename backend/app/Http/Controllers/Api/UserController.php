<?php

namespace App\Http\Controllers\Api;

use App\Enums\PeranUser;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\User\StoreUserRequest;
use App\Http\Requests\Api\User\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', User::class);

        $perPage = min(max((int) $request->input('per_page', 10), 1), 50);
        $page = max((int) $request->input('page', 1), 1);

        $paginator = QueryBuilder::for(User::with('perangkatDaerah'), $request)
            ->allowedFilters(
                AllowedFilter::exact('peran'),
                AllowedFilter::exact('perangkat_daerah_id'),
                AllowedFilter::callback('is_active', function (Builder $query, mixed $value) {
                    $parsed = filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
                    if ($parsed !== null) {
                        $query->where('is_active', $parsed);
                    }
                }),
                AllowedFilter::callback('search', function (Builder $query, mixed $value) {
                    $term = is_array($value) ? trim(implode(',', $value)) : trim((string) $value);
                    if ($term === '') {
                        return;
                    }

                    $query->where(function (Builder $sub) use ($term) {
                        $sub->where('name', 'like', "%{$term}%")
                            ->orWhere('username', 'like', "%{$term}%")
                            ->orWhere('email', 'like', "%{$term}%");
                    });
                }),
            )
            ->allowedSorts('name', 'username', 'peran', 'is_active', 'created_at')
            ->defaultSort('name')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        return $this->paginated($paginator, UserResource::class, 'Data pengguna berhasil diambil');
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        Gate::authorize('create', User::class);

        $data = $request->validated();
        $email = isset($data['email']) && trim((string) $data['email']) !== ''
            ? strtolower(trim($data['email']))
            : null;

        $user = User::create([
            'name' => $data['name'],
            'username' => trim($data['username']),
            'email' => $email,
            'password' => $data['password'],
            'peran' => $data['peran'],
            'perangkat_daerah_id' => $data['perangkat_daerah_id'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);

        return $this->created(new UserResource($user->load('perangkatDaerah')), 'Pengguna berhasil ditambahkan');
    }

    public function show(User $user): JsonResponse
    {
        Gate::authorize('view', $user);

        return $this->ok(new UserResource($user->load('perangkatDaerah')), 'Detail pengguna berhasil diambil');
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        Gate::authorize('update', $user);

        $data = $request->validated();

        if ($user->id === $request->user()->id) {
            if (array_key_exists('is_active', $data) && ! (bool) $data['is_active']) {
                return $this->fail('Admin tidak diperbolehkan menonaktifkan akun dirinya sendiri.', 409);
            }

            if ($data['peran'] !== PeranUser::Admin->value) {
                return $this->fail('Admin tidak diperbolehkan mengubah peran akun dirinya sendiri.', 409);
            }
        }

        $updated = DB::transaction(function () use ($user, $data) {
            $email = isset($data['email']) && trim((string) $data['email']) !== ''
                ? strtolower(trim($data['email']))
                : null;

            $payload = [
                'name' => $data['name'],
                'username' => trim($data['username']),
                'email' => $email,
                'peran' => $data['peran'],
                'perangkat_daerah_id' => $data['perangkat_daerah_id'] ?? null,
            ];

            if (! empty($data['password'])) {
                $payload['password'] = $data['password'];
            }

            $deactivated = false;
            if (array_key_exists('is_active', $data)) {
                $payload['is_active'] = (bool) $data['is_active'];
                $deactivated = ! $payload['is_active'];
            }

            $user->update($payload);

            if ($deactivated) {
                $user->tokens()->delete();
                DB::table('sessions')->where('user_id', $user->id)->delete();
            }

            return $user->refresh()->load('perangkatDaerah');
        });

        return $this->ok(new UserResource($updated), 'Data pengguna berhasil diperbarui');
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        Gate::authorize('delete', $user);

        if ($user->id === $request->user()->id) {
            return $this->fail('Admin tidak diperbolehkan menghapus akun dirinya sendiri.', 409);
        }

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            DB::table('sessions')->where('user_id', $user->id)->delete();
            $user->delete();
        });

        return $this->ok(null, 'Pengguna berhasil dihapus');
    }
}
