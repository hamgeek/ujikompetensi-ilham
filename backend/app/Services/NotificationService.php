<?php

namespace App\Services;

use App\Enums\PeranUser;
use App\Enums\StatusPermintaan;
use App\Models\KomentarPermintaan;
use App\Models\Permintaan;
use App\Models\User;
use App\Notifications\KomentarPermintaanCreatedNotification;
use App\Notifications\PermintaanCreatedNotification;
use App\Notifications\PermintaanProgresAddedNotification;
use App\Notifications\PermintaanStatusChangedNotification;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Facades\Notification;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class NotificationService
{
    public function paginateForUser(User $user, array $params = []): LengthAwarePaginator
    {
        $perPage = min(max((int) ($params['per_page'] ?? 15), 1), 50);
        $page = max((int) ($params['page'] ?? 1), 1);

        $queryRequest = Request::create('/', 'GET', $params);

        return QueryBuilder::for($user->notifications(), $queryRequest)
            ->allowedFilters(
                AllowedFilter::callback('unread_only', function (Builder $query, mixed $value) {
                    if (filter_var($value, FILTER_VALIDATE_BOOLEAN)) {
                        $query->whereNull('read_at');
                    }
                }),
            )
            ->allowedSorts('created_at', 'read_at')
            ->defaultSort('-created_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);
    }

    public function unreadCountForUser(User $user): int
    {
        return $user->unreadNotifications()->count();
    }

    public function markAsRead(User $user, string $notificationId): DatabaseNotification
    {
        $notification = DatabaseNotification::find($notificationId);

        if (! $notification) {
            throw (new ModelNotFoundException)->setModel(DatabaseNotification::class, [$notificationId]);
        }

        if ($notification->notifiable_type !== User::class || (string) $notification->notifiable_id !== $user->id) {
            throw new AuthorizationException('Anda tidak berhak mengakses notifikasi milik pengguna lain.');
        }

        if ($notification->read_at === null) {
            $notification->markAsRead();
        }

        return $notification->refresh();
    }

    public function markAllAsRead(User $user): int
    {
        return $user->unreadNotifications()->update([
            'read_at' => now(),
        ]);
    }

    public function notifyPermintaanCreated(Permintaan $permintaan, User $pemohon): void
    {
        $permintaan->loadMissing('perangkatDaerah');
        $admins = $this->activeAdminsExcluding($pemohon->id);

        if ($admins->isNotEmpty()) {
            Notification::send($admins, new PermintaanCreatedNotification($permintaan, $pemohon));
        }
    }

    public function notifyStatusChanged(Permintaan $permintaan, User $actor): void
    {
        $permintaan->loadMissing(['pemohon', 'developer', 'verifier']);
        $recipients = collect();

        if ($this->isActiveRecipient($permintaan->pemohon) && $permintaan->pemohon->id !== $actor->id) {
            $recipients->push($permintaan->pemohon);
        }

        if (
            $permintaan->status === StatusPermintaan::Disetujui
            && $this->isActiveRecipient($permintaan->developer)
            && $permintaan->developer->id !== $actor->id
        ) {
            $recipients->push($permintaan->developer);
        }

        if (in_array($permintaan->status, [StatusPermintaan::Dikerjakan, StatusPermintaan::Selesai], true)) {
            $admins = $this->isActiveRecipient($permintaan->verifier)
                ? collect([$permintaan->verifier])
                : $this->activeAdminsExcluding($actor->id);

            $recipients = $recipients->merge($admins);
        }

        $targets = $recipients->filter(fn ($u) => $u->id !== $actor->id)->unique('id')->values();

        if ($targets->isNotEmpty()) {
            Notification::send($targets, new PermintaanStatusChangedNotification($permintaan, $actor));
        }
    }

    public function notifyProgresAdded(Permintaan $permintaan, User $developer): void
    {
        $permintaan->loadMissing(['pemohon', 'verifier']);
        $recipients = collect();

        if ($this->isActiveRecipient($permintaan->pemohon) && $permintaan->pemohon->id !== $developer->id) {
            $recipients->push($permintaan->pemohon);
        }

        $admins = $this->isActiveRecipient($permintaan->verifier)
            ? collect([$permintaan->verifier])
            : $this->activeAdminsExcluding($developer->id);

        $targets = $recipients->merge($admins)->filter(fn ($u) => $u->id !== $developer->id)->unique('id')->values();

        if ($targets->isNotEmpty()) {
            Notification::send($targets, new PermintaanProgresAddedNotification($permintaan, $developer));
        }
    }

    public function notifyKomentarCreated(Permintaan $permintaan, KomentarPermintaan $komentar, User $sender): void
    {
        $permintaan->loadMissing(['pemohon', 'developer', 'verifier']);
        $recipients = collect();

        if ($this->isActiveRecipient($permintaan->pemohon)) {
            $recipients->push($permintaan->pemohon);
        }

        if ($this->isActiveRecipient($permintaan->developer)) {
            $recipients->push($permintaan->developer);
        }

        if ($this->isActiveRecipient($permintaan->verifier)) {
            $recipients->push($permintaan->verifier);
        } else {
            $recipients = $recipients->merge($this->activeAdminsExcluding($sender->id));
        }

        $targets = $recipients->filter(fn ($u) => $u->id !== $sender->id)->unique('id')->values();

        if ($targets->isNotEmpty()) {
            Notification::send($targets, new KomentarPermintaanCreatedNotification($permintaan, $komentar, $sender));
        }
    }

    private function isActiveRecipient(?User $user): bool
    {
        return $user !== null && $user->is_active && ! $user->trashed();
    }

    private function activeAdminsExcluding(string $excludeUserId): Collection
    {
        return User::where('peran', PeranUser::Admin)
            ->where('is_active', true)
            ->whereKeyNot($excludeUserId)
            ->get();
    }
}
