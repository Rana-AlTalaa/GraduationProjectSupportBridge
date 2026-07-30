<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\SupportRequestReplyMail;
use App\Models\SupportRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class SupportRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'in:new,in_progress,resolved,closed'],
            'per_page' => ['nullable', 'integer', 'min:5', 'max:100'],
        ]);
        $query = SupportRequest::query()->latest();
        if (!empty($validated['search'])) {
            $search = $validated['search'];
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('message', 'like', "%{$search}%"));
        }
        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }
        $items = $query->paginate($validated['per_page'] ?? 10)->withQueryString();
        return response()->json([
            'data' => $items->items(),
            'meta' => ['current_page' => $items->currentPage(), 'last_page' => $items->lastPage(), 'total' => $items->total()],
            'summary' => SupportRequest::query()->selectRaw('status, COUNT(*) total')->groupBy('status')->pluck('total', 'status'),
        ]);
    }

    public function show(SupportRequest $supportRequest): JsonResponse
    {
        return response()->json(['data' => $supportRequest]);
    }

    public function updateStatus(Request $request, SupportRequest $supportRequest): JsonResponse
    {
        $validated = $request->validate(['status' => ['required', 'in:new,in_progress,resolved,closed']]);
        $supportRequest->update($validated);
        return response()->json(['message' => 'تم تحديث حالة الطلب بنجاح.', 'data' => $supportRequest->fresh()]);
    }

    public function reply(Request $request, SupportRequest $supportRequest): JsonResponse
    {
        $validated = $request->validate(['reply' => ['required', 'string', 'max:5000']]);
        Mail::to($supportRequest->email)->send(new SupportRequestReplyMail($supportRequest, $validated['reply']));
        $supportRequest->update([
            'admin_reply' => $validated['reply'],
            'replied_at' => now(),
            'replied_by' => $request->user()->id,
            'status' => 'resolved',
        ]);
        return response()->json(['message' => 'تم إرسال الرد إلى البريد الإلكتروني بنجاح.', 'data' => $supportRequest->fresh()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $supportRequest = SupportRequest::create([
            ...$validated,
            'status' => 'new',
        ]);

        return response()->json([
            'message' => 'تم استلام رسالتك بنجاح.',
            'support_request_id' => $supportRequest->id,
        ], 201);
    }
}
