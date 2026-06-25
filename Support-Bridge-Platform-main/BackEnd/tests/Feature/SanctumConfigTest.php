<?php

namespace Tests\Feature;

use Tests\TestCase;

class SanctumConfigTest extends TestCase
{
    public function test_sanctum_tokens_have_default_expiration(): void
    {
        $this->assertSame(720, config('sanctum.expiration'));
    }
}
