<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Website;
use App\Services\WebsiteConnectionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WebsiteConnectionServiceTest extends TestCase
{
    use RefreshDatabase;

    private function createWebsite(): Website
    {
        $organization = Organization::create([
            'name' => 'Test Organization',
            'slug' => 'test-organization',
            'status' => 'active',
        ]);

        return $organization->websites()->create([
            'name' => 'Test Website',
            'url' => 'https://example.com',
            'status' => 'active',
            'connection_status' => 'pending',
        ]);
    }

    public function test_it_marks_website_as_connected(): void
    {
        $website = $this->createWebsite();

        $service = app(WebsiteConnectionService::class);

        $updatedWebsite = $service->markConnected($website);

        $this->assertEquals('connected', $updatedWebsite->connection_status);
        $this->assertNotNull($updatedWebsite->last_checked_at);
        $this->assertNotNull($updatedWebsite->last_connected_at);
        $this->assertNull($updatedWebsite->last_connection_error);
    }

    public function test_it_marks_website_as_disconnected(): void
    {
        $website = $this->createWebsite();

        $service = app(WebsiteConnectionService::class);

        $service->markConnected($website);

        $lastConnectedAt = $website->fresh()->last_connected_at;

        $updatedWebsite = $service->markDisconnected(
            $website,
            'Website is unreachable.'
        );

        $this->assertEquals('disconnected', $updatedWebsite->connection_status);
        $this->assertNotNull($updatedWebsite->last_checked_at);
        $this->assertEquals(
            'Website is unreachable.',
            $updatedWebsite->last_connection_error
        );

        $this->assertEquals(
            $lastConnectedAt->toDateTimeString(),
            $updatedWebsite->last_connected_at->toDateTimeString()
        );
    }

    public function test_it_marks_website_with_connection_error(): void
    {
        $website = $this->createWebsite();

        $service = app(WebsiteConnectionService::class);

        $updatedWebsite = $service->markError(
            $website,
            'Connection timeout.'
        );

        $this->assertEquals('error', $updatedWebsite->connection_status);
        $this->assertNotNull($updatedWebsite->last_checked_at);
        $this->assertEquals(
            'Connection timeout.',
            $updatedWebsite->last_connection_error
        );
        $this->assertNull($updatedWebsite->last_connected_at);
    }

    public function test_it_marks_website_as_pending(): void
    {
        $website = $this->createWebsite();

        $service = app(WebsiteConnectionService::class);

        $updatedWebsite = $service->markPending($website);

        $this->assertEquals('pending', $updatedWebsite->connection_status);
        $this->assertNotNull($updatedWebsite->last_checked_at);
        $this->assertNull($updatedWebsite->last_connection_error);
    }
}
