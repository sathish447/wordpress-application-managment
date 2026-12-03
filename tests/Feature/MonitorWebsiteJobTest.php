<?php

namespace Tests\Feature;

use App\Jobs\MonitorWebsiteJob;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Tests\TestCase;

class MonitorWebsiteJobTest extends TestCase
{
    use RefreshDatabase;

    private function createWebsite(string $status = 'active')
    {
        $user = User::factory()->create();

        $organization = Organization::create([
            'name' => 'Test Organization',
            'slug' => 'test-organization',
            'status' => 'active',
        ]);

        $organization->users()->attach($user->id, [
            'role' => 'owner',
        ]);

        return $organization->websites()->create([
            'name' => 'Test Website',
            'url' => 'https://8.8.8.8',
            'status' => $status,
            'connection_status' => 'pending',
        ]);
    }

    public function test_job_checks_active_website(): void
    {
        Http::fake([
            '*' => Http::response('Website working', 200),
        ]);

        $website = $this->createWebsite('active');

        MonitorWebsiteJob::dispatchSync($website->id);

        $website->refresh();

        $this->assertEquals(
            'connected',
            $website->connection_status
        );

        $this->assertNotNull($website->last_checked_at);
        $this->assertNotNull($website->last_connected_at);

        Http::assertSentCount(1);
    }

    public function test_job_skips_inactive_website(): void
    {
        Http::fake();

        $website = $this->createWebsite('inactive');

        MonitorWebsiteJob::dispatchSync($website->id);

        $website->refresh();

        $this->assertEquals(
            'pending',
            $website->connection_status
        );

        $this->assertNull($website->last_checked_at);

        Http::assertNothingSent();
    }

    public function test_job_skips_suspended_website(): void
    {
        Http::fake();

        $website = $this->createWebsite('suspended');

        MonitorWebsiteJob::dispatchSync($website->id);

        $website->refresh();

        $this->assertEquals(
            'pending',
            $website->connection_status
        );

        Http::assertNothingSent();
    }

    public function test_failed_job_marks_website_disconnected_and_logs_error(): void
    {
        $website = $this->createWebsite('active');

        Log::shouldReceive('error')
            ->once()
            ->with(
                'Website monitoring job failed after retries.',
                \Mockery::on(function ($context) use ($website) {
                    return $context['website_id'] === $website->id
                        && $context['exception'] === RuntimeException::class
                        && $context['error'] === 'Connection timeout';
                })
            );

        $job = new MonitorWebsiteJob($website->id);

        // Simulate permanent job failure after retries.
        $job->failed(new RuntimeException('Connection timeout'));

        $website->refresh();

        $this->assertEquals(
            'disconnected',
            $website->connection_status
        );

        $this->assertNotNull($website->last_checked_at);

        $this->assertStringContainsString(
            'Connection timeout',
            $website->last_connection_error
        );
    }
}
