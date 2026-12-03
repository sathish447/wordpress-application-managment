<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use App\Models\Website;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WebsiteTenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Organization $organizationA;
    protected Organization $organizationB;
    protected Website $websiteA;
    protected Website $websiteB;

    protected function setUp(): void
    {
        parent::setUp();

        // Create one user.
        $this->user = User::factory()->create();

        // Create two organizations.
        $this->organizationA = Organization::create([
            'name' => 'Organization A',
            'slug' => 'organization-a',
            'status' => 'active',
        ]);

        $this->organizationB = Organization::create([
            'name' => 'Organization B',
            'slug' => 'organization-b',
            'status' => 'active',
        ]);

        // Attach the same user to both organizations.
        $this->organizationA->users()->attach(
            $this->user->id,
            ['role' => 'owner']
        );

        $this->organizationB->users()->attach(
            $this->user->id,
            ['role' => 'owner']
        );

        // Create one website for each organization.
        $this->websiteA = $this->organizationA->websites()->create([
            'name' => 'Website A',
            'url' => 'https://website-a.example.com',
            'admin_url' => 'https://website-a.example.com/wp-admin',
            'status' => 'active',
            'connection_status' => 'pending',
        ]);

        $this->websiteB = $this->organizationB->websites()->create([
            'name' => 'Website B',
            'url' => 'https://website-b.example.com',
            'admin_url' => 'https://website-b.example.com/wp-admin',
            'status' => 'active',
            'connection_status' => 'pending',
        ]);
    }

    /**
     * Organization A cannot view Organization B's website.
     */
    public function test_user_cannot_view_another_organizations_website(): void
    {
        $response = $this->actingAs($this->user)
            ->withSession([
                'active_organization_id' => $this->organizationA->id,
            ])
            ->get(route('websites.show', $this->websiteB->id));

        $response->assertNotFound();
    }

    /**
     * Organization A cannot edit Organization B's website.
     */
    public function test_user_cannot_edit_another_organizations_website(): void
    {
        $response = $this->actingAs($this->user)
            ->withSession([
                'active_organization_id' => $this->organizationA->id,
            ])
            ->put(route('websites.update', $this->websiteB->id), [
                'name' => 'Hacked Website',
                'url' => 'https://hacked.example.com',
                'admin_url' => 'https://hacked.example.com/wp-admin',
            ]);

        $response->assertNotFound();

        $this->assertDatabaseHas('websites', [
            'id' => $this->websiteB->id,
            'name' => 'Website B',
            'organization_id' => $this->organizationB->id,
        ]);
    }

    /**
     * Organization A cannot delete Organization B's website.
     */
    public function test_user_cannot_delete_another_organizations_website(): void
    {
        $response = $this->actingAs($this->user)
            ->withSession([
                'active_organization_id' => $this->organizationA->id,
            ])
            ->delete(route('websites.destroy', $this->websiteB->id));

        $response->assertNotFound();

        $this->assertDatabaseHas('websites', [
            'id' => $this->websiteB->id,
        ]);
    }

    /**
     * A user can manage a website belonging to the active organization.
     */
    public function test_user_can_manage_website_in_active_organization(): void
    {
        $this->actingAs($this->user)
            ->withSession([
                'active_organization_id' => $this->organizationA->id,
            ]);

        // View website.
        $this->get(route('websites.show', $this->websiteA->id))
            ->assertOk();

        // Update website.
        $this->put(route('websites.update', $this->websiteA->id), [
            'name' => 'Updated Website A',
            'url' => 'https://website-a.example.com',
            'admin_url' => 'https://website-a.example.com/wp-admin',
        ])->assertRedirect(route('websites.index'));

        $this->assertDatabaseHas('websites', [
            'id' => $this->websiteA->id,
            'name' => 'Updated Website A',
        ]);

        // Delete website.
        $this->delete(route('websites.destroy', $this->websiteA->id))
            ->assertRedirect(route('websites.index'));

        $this->assertDatabaseMissing('websites', [
            'id' => $this->websiteA->id,
        ]);
    }
}
