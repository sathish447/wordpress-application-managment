<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use App\Models\Website;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WebsiteConnectionCheckTest extends TestCase
{
    use RefreshDatabase;

    private function createOrganization(User $user, string $name): Organization
    {
        $organization = Organization::create([
            'name' => $name,
            'slug' => strtolower(str_replace(' ', '-', $name)),
            'status' => 'active',
        ]);

        $organization->users()->attach($user->id, [
            'role' => 'owner',
        ]);

        return $organization;
    }

    private function createWebsite(Organization $organization, string $url): Website
    {
        return $organization->websites()->create([
            'name' => 'Test Website',
            'url' => $url,
            'status' => 'active',
            'connection_status' => 'pending',
        ]);
    }

    public function test_it_marks_website_as_connected_after_successful_http_response(): void
    {
        Http::fake([
            '*' => Http::response('Website is working', 200),
        ]);

        $user = User::factory()->create();

        $organization = $this->createOrganization(
            $user,
            'Test Organization'
        );

        $website = $this->createWebsite(
            $organization,
            'https://8.8.8.8'
        );

        $response = $this->actingAs($user)
            ->withSession([
                'active_organization_id' => $organization->id,
            ])
            ->from(route('websites.show', $website->id))
            ->post(route('websites.check-connection', $website->id));

        $response->assertRedirect(route('websites.show', $website->id));

        $website->refresh();

        $this->assertEquals('connected', $website->connection_status);
        $this->assertNotNull($website->last_checked_at);
        $this->assertNotNull($website->last_connected_at);
        $this->assertNull($website->last_connection_error);
    }

    public function test_it_marks_website_as_disconnected_when_connection_fails(): void
    {
        Http::fake([
            '*' => Http::failedConnection(),
        ]);

        $user = User::factory()->create();

        $organization = $this->createOrganization(
            $user,
            'Test Organization'
        );

        $website = $this->createWebsite(
            $organization,
            'https://8.8.8.8'
        );

        $response = $this->actingAs($user)
            ->withSession([
                'active_organization_id' => $organization->id,
            ])
            ->from(route('websites.show', $website->id))
            ->post(route('websites.check-connection', $website->id));

        $response->assertRedirect(route('websites.show', $website->id));

        $website->refresh();

        $this->assertEquals('disconnected', $website->connection_status);
        $this->assertNotNull($website->last_checked_at);
        $this->assertNotNull($website->last_connection_error);
        $this->assertNull($website->last_connected_at);
    }

    public function test_it_blocks_restricted_ip_addresses(): void
    {
        Http::fake();

        $user = User::factory()->create();

        $organization = $this->createOrganization(
            $user,
            'Test Organization'
        );

        $website = $this->createWebsite(
            $organization,
            'http://127.0.0.1'
        );

        $response = $this->actingAs($user)
            ->withSession([
                'active_organization_id' => $organization->id,
            ])
            ->from(route('websites.show', $website->id))
            ->post(route('websites.check-connection', $website->id));

        $response->assertRedirect(route('websites.show', $website->id));

        $website->refresh();

        $this->assertEquals('error', $website->connection_status);
        $this->assertNotNull($website->last_checked_at);
        $this->assertNotNull($website->last_connection_error);

        Http::assertNothingSent();
    }

    public function test_user_cannot_check_another_organizations_website(): void
    {
        Http::fake();

        $user = User::factory()->create();

        $organizationA = $this->createOrganization(
            $user,
            'Organization A'
        );

        $organizationB = Organization::create([
            'name' => 'Organization B',
            'slug' => 'organization-b',
            'status' => 'active',
        ]);

        $website = $this->createWebsite(
            $organizationB,
            'https://8.8.8.8'
        );

        $response = $this->actingAs($user)
            ->withSession([
                'active_organization_id' => $organizationA->id,
            ])
            ->post(route('websites.check-connection', $website->id));

        $response->assertNotFound();

        $this->assertDatabaseHas('websites', [
            'id' => $website->id,
            'connection_status' => 'pending',
        ]);

        Http::assertNothingSent();
    }
}
