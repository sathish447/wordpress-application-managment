<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrganizationController extends Controller
{
    public function create()
    {
        return inertia('Organizations/Create');
    }


    public function index(Request $request)
    {
        $organizations = $request->user()
            ->organizations()
            ->get();

        $activeOrganizationId = $request->session()
            ->get('active_organization_id');

        // Make sure the selected organization belongs to this user.
        if (
            $activeOrganizationId &&
            !$organizations->contains('id', $activeOrganizationId)
        ) {
            $request->session()->forget('active_organization_id');

            $activeOrganizationId = null;
        }

        // Automatically select the first organization.
        if (!$activeOrganizationId && $organizations->isNotEmpty()) {
            $activeOrganizationId = $organizations->first()->id;

            $request->session()->put(
                'active_organization_id',
                $activeOrganizationId
            );
        }

        return inertia('Organizations/Index', [
            'organizations' => $organizations->map(function ($organization) {
                return [
                    'id' => $organization->id,
                    'name' => $organization->name,
                    'slug' => $organization->slug,
                    'status' => $organization->status,
                    'role' => $organization->pivot->role,
                ];
            }),

            'activeOrganizationId' => $activeOrganizationId,
        ]);
    }

    public function switch(Request $request, Organization $organization)
    {
        // Verify that the logged-in user belongs to this organization.
        $belongsToOrganization = $request->user()
            ->organizations()
            ->where('organizations.id', $organization->id)
            ->exists();

        abort_unless($belongsToOrganization, 403);

        // Save the selected organization in the session.
        $request->session()->put(
            'active_organization_id',
            $organization->id
        );

        return redirect()->route('organizations.index');
    }





    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
        ]);

        $organization = Organization::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name'])
                . '-' . Str::lower(Str::random(6)),
            'status' => 'active',
        ]);

        $request->user()->organizations()->attach(
            $organization->id,
            ['role' => 'owner']
        );

        return redirect()->route('organizations.create')
            ->with('success', 'Organization created successfully.');
    }
}
