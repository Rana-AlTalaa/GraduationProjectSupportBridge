<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use LogicException;
use Tests\TestCase;

class AuditLogImmutabilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_audit_logs_cannot_be_updated(): void
    {
        $auditLog = AuditLog::create([
            'action' => 'test.created',
            'metadata' => ['before' => true],
        ]);

        $this->expectException(LogicException::class);

        $auditLog->update([
            'metadata' => ['after' => true],
        ]);
    }

    public function test_audit_logs_cannot_be_deleted(): void
    {
        $auditLog = AuditLog::create([
            'action' => 'test.created',
        ]);

        $this->expectException(LogicException::class);

        $auditLog->delete();
    }
}
