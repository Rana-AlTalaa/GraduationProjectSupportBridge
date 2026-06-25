<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SupportRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupportRequestController extends Controller
{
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
