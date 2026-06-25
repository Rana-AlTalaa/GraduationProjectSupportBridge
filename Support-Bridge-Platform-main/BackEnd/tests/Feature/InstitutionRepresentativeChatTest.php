<?php

namespace Tests\Feature;

use App\Models\Institution;
use App\Models\Notification;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InstitutionRepresentativeChatTest extends TestCase
{
    use RefreshDatabase;

    public function test_representative_and_institution_admin_can_exchange_messages(): void
    {
        [$institution, $admin, $representative, $representativeUser] = $this->createChatActors();

        Sanctum::actingAs($representativeUser);

        $this->postJson('/api/messages/send', [
            'message' => 'hello from delegate',
        ])
            ->assertCreated()
            ->assertJsonPath('chat_message.sender', 'delegate')
            ->assertJsonPath('chat_message.text', 'hello from delegate');

        $this->assertDatabaseHas('notifications', [
            'user_id' => $admin->id,
            'sender_user_id' => $representativeUser->id,
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'type' => 'message',
            'body' => 'hello from delegate',
        ]);

        Sanctum::actingAs($admin);

        $this->getJson("/api/notifications?representative_id={$representative->id}")
            ->assertOk()
            ->assertJsonPath('contacts.0.id', $representative->id)
            ->assertJsonPath('messages.0.text', 'hello from delegate')
            ->assertJsonPath('messages.0.sender', 'delegate')
            ->assertJsonPath('chat_target.id', $representative->id);

        $this->postJson('/api/messages/send', [
            'message' => 'message received',
            'representative_id' => $representative->id,
        ])
            ->assertCreated()
            ->assertJsonPath('chat_message.sender', 'association')
            ->assertJsonPath('chat_message.text', 'message received');

        Sanctum::actingAs($representativeUser);

        $response = $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('messages.0.text', 'hello from delegate')
            ->assertJsonPath('messages.1.text', 'message received')
            ->assertJsonPath('messages.1.sender', 'association');

        $this->assertSame(
            ['hello from delegate', 'message received'],
            collect($response->json('messages'))->pluck('text')->all()
        );
    }

    public function test_chat_message_can_include_file_attachment(): void
    {
        Storage::fake('public');

        [, $admin, $representative, $representativeUser] = $this->createChatActors('002');

        Sanctum::actingAs($admin);

        $response = $this->post('/api/messages/send', [
            'representative_id' => $representative->id,
            'file' => UploadedFile::fake()->create('delegate-photo.png', 120, 'image/png'),
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('chat_message.sender', 'association')
            ->assertJsonPath('chat_message.file', 'delegate-photo.png')
            ->assertJsonPath('chat_message.is_image', true);

        $notification = Notification::query()
            ->where('user_id', $representativeUser->id)
            ->where('representative_id', $representative->id)
            ->latest()
            ->first();

        $this->assertNotNull($notification);
        $this->assertNotNull($notification->attachment_path);
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $notification->attachment_path));

        Sanctum::actingAs($representativeUser);

        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('messages.0.file', 'delegate-photo.png')
            ->assertJsonPath('messages.0.is_image', true);
    }

    public function test_unread_message_count_tracks_new_messages_until_thread_is_opened(): void
    {
        [$institution, $admin, $representative, $representativeUser] = $this->createChatActors('003');

        Sanctum::actingAs($representativeUser);

        $this->postJson('/api/messages/send', [
            'message' => 'new unread message',
        ])->assertCreated();

        Sanctum::actingAs($admin);

        $this->getJson('/api/notifications/unread-count')
            ->assertOk()
            ->assertJsonPath('unread_messages', 1)
            ->assertJsonPath('has_unread_messages', true);

        $this->getJson("/api/notifications?representative_id={$representative->id}")
            ->assertOk()
            ->assertJsonPath('messages.0.text', 'new unread message');

        $this->getJson('/api/notifications/unread-count')
            ->assertOk()
            ->assertJsonPath('unread_messages', 0)
            ->assertJsonPath('has_unread_messages', false);
    }

    private function createChatActors(string $suffix = '001'): array
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => "LIC-CHAT-{$suffix}",
            'email' => "association-chat-{$suffix}@example.test",
            'phone' => "0591000{$suffix}",
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => "admin-chat-{$suffix}@association.test",
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $institution->update([
            'owner_user_id' => $admin->id,
        ]);

        $representativeUser = User::create([
            'name' => 'Representative Chat',
            'email' => "representative-chat-{$suffix}@example.test",
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representative = Representative::create([
            'user_id' => $representativeUser->id,
            'institution_id' => $institution->id,
            'region' => 'Gaza',
            'status' => 'available',
        ]);

        return [$institution, $admin, $representative, $representativeUser];
    }
}
