<?php

namespace App\Http\Controllers;

use App\Models\Website;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WebsiteController extends Controller
{
    public function index(Request $request)
    {
        $organization = $request->attributes->get(
            'activeOrganization'
        );

        $websites = $organization->websites()
            ->latest()
            ->get();

        return inertia('Websites/Index', [
            'websites' => $websites,
            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
            ],
        ]);
    }

    public function create()
    {
        return inertia('Websites/Create');
    }

    public function store(Request $request)
    {
        $organization = $request->attributes->get('activeOrganization');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],

            'url' => [
                'required',
                'url:http,https',
                'max:500',

                Rule::unique('websites', 'url')
                    ->where('organization_id', $organization->id),
            ],

            'admin_url' => ['nullable', 'url:http,https', 'max:500'],
        ]);

        $organization->websites()->create([
            'name' => $validated['name'],
            'url' => $validated['url'],
            'admin_url' => $validated['admin_url'] ?? null,
            'status' => 'active',
            'connection_status' => 'pending',
        ]);

        return redirect()->route('websites.index');
    }

    public function edit(Request $request, Website $website)
    {
        $organization = $request->attributes->get(
            'activeOrganization'
        );

        // Only find websites belonging to the active organization.
        $website = $organization->websites()
            ->findOrFail($website->id);

        return inertia('Websites/Edit', [
            'website' => $website,
        ]);
    }

    public function update(Request $request, Website $website)
    {
        $organization = $request->attributes->get(
            'activeOrganization'
        );

        // Verify website ownership through the active organization.
        $website = $organization->websites()
            ->findOrFail($website->id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],

            'url' => [
                'required',
                'url:http,https',
                'max:500',
                Rule::unique('websites', 'url')
                    ->where('organization_id', $organization->id)
                    ->ignore($website->id),
            ],

            'admin_url' => ['nullable', 'url:http,https', 'max:500'],
        ]);

        $website->update($validated);

        return redirect()->route('websites.index');
    }


    public function destroy(Request $request, Website $website)
    {
        $organization = $request->attributes->get(
            'activeOrganization'
        );

        // Ensure the website belongs to the active organization.
        $website = $organization->websites()
            ->findOrFail($website->id);

        $website->delete();

        return redirect()->route('websites.index');
    }

    public function show(Request $request, Website $website)
    {
        $organization = $request->attributes->get('activeOrganization');

        // Ensure the website belongs to the active organization.
        $website = $organization->websites()->findOrFail($website->id);

        return inertia('Websites/Show', [
            'website' => $website,
            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
            ],
        ]);
    }
}
