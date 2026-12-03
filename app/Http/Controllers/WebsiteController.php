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
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'url' => [
                'required',
                'url',
                'max:500',
            ],
            'admin_url' => [
                'nullable',
                'url',
                'max:500',
            ],
        ]);

        $organization = $request->attributes->get(
            'activeOrganization'
        );

        $organization->websites()->create([
            'name' => $validated['name'],
            'url' => $validated['url'],
            'admin_url' => $validated['admin_url'] ?? null,
            'status' => 'active',
            'connection_status' => 'pending',
        ]);

        return redirect()->route('websites.index');
    }
}
