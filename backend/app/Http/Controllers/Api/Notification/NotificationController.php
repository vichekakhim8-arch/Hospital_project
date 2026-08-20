<?php

namespace App\Http\Controllers\Api\Notification;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $notifications = Notification::where('user_id', $request->user()->id)
            ->when($request->unread_only, fn ($q) => $q->unread())
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        $unreadCount = Notification::where('user_id', $request->user()->id)->unread()->count();

        return $this->success([
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ], 'Notifications retrieved successfully');
    }

    public function markRead(Notification $notification): JsonResponse
    {
        if ($notification->user_id !== auth()->id()) {
            return $this->forbidden();
        }

        $notification->update(['read_at' => now()]);

        return $this->success($notification, 'Notification marked as read');
    }

    public function markAllRead(Request $request): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)->unread()->update(['read_at' => now()]);

        return $this->success(null, 'All notifications marked as read');
    }

    public function destroy(Request $request, Notification $notification): JsonResponse
    {
        if ($notification->user_id !== $request->user()->id) {
            return $this->forbidden();
        }

        $notification->delete();

        return $this->success(null, 'Notification deleted');
    }
}