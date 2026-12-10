<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->notificationService->paginateForUser(
            $request->user(),
            $request->only(['filter', 'sort', 'page', 'per_page'])
        );

        return $this->paginated($paginator, NotificationResource::class, 'Daftar notifikasi berhasil diambil');
    }

    public function unreadCount(Request $request): JsonResponse
    {
        return $this->ok([
            'unread_count' => $this->notificationService->unreadCountForUser($request->user()),
        ], 'Jumlah notifikasi belum dibaca berhasil diambil');
    }

    public function markAsRead(Request $request, string $notification): JsonResponse
    {
        $updated = $this->notificationService->markAsRead($request->user(), $notification);

        return $this->ok([
            'id' => $updated->id,
            'read_at' => $updated->read_at?->timezone('Asia/Jakarta')->toIso8601String(),
        ], 'Notifikasi ditandai sudah dibaca');
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $count = $this->notificationService->markAllAsRead($request->user());

        return $this->ok([
            'updated_count' => $count,
        ], 'Seluruh notifikasi ditandai sudah dibaca');
    }
}
