<?php

namespace App\Http\Controllers;

use App\Models\Website;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

use App\Services\WebsiteConnectionService;

class WebsiteController extends Controller
{


    public function index(Request $request)
    {
        $organization = $request->attributes->get('activeOrganization');

        $search = $request->input('search');
        $status = $request->input('status');

        $websites = $organization->websites()
            // Search by website name or URL
            ->when($search, function ($query, $search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('url', 'like', "%{$search}%")
                        ->orWhere('admin_url', 'like', "%{$search}%");
                });
            })

            // Filter by website status
            ->when(
                in_array($status, ['active', 'inactive', 'suspended'], true),
                function ($query) use ($status) {
                    $query->where('status', $status);
                }
            )

            ->latest()
            ->paginate(10)
            ->withQueryString();

        return inertia('Websites/Index', [
            'websites' => $websites,

            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
            ],

            'filters' => [
                'search' => $search,
                'status' => $status,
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

            'status' => ['required', 'in:active,inactive,suspended'],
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
        $website = $organization->websites()
            ->findOrFail($website->id);

        // Retrieve the latest 10 monitoring history records.
        $monitoringLogs = $website->monitoringLogs()
            ->latest('checked_at')
            ->take(10)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'status' => $log->status,
                    'http_status' => $log->http_status,
                    'response_time_ms' => $log->response_time_ms,
                    'error_message' => $log->error_message,
                    'checked_at' => $log->checked_at,
                ];
            });

        return inertia('Websites/Show', [
            'website' => [
                'id' => $website->id,
                'name' => $website->name,
                'url' => $website->url,
                'admin_url' => $website->admin_url,
                'status' => $website->status,
                'connection_status' => $website->connection_status,
                'last_checked_at' => $website->last_checked_at,
                'last_connected_at' => $website->last_connected_at,
                'last_connection_error' => $website->last_connection_error,
                'created_at' => $website->created_at,
                'updated_at' => $website->updated_at,
            ],

            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
            ],

            'monitoringLogs' => $monitoringLogs,
        ]);
    }


    public function updateStatus(Request $request, Website $website)
    {
        $organization = $request->attributes->get('activeOrganization');

        // Ensure the website belongs to the active organization.
        $website = $organization->websites()
            ->findOrFail($website->id);

        // Validate the requested status.
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in(['active', 'inactive', 'suspended']),
            ],
        ]);

        // Update only the status field.
        $website->update([
            'status' => $validated['status'],
        ]);

        return redirect()->back()->with(
            'success',
            'Website status updated successfully.'
        );
    }



    public function checkConnection(
        Request $request,
        Website $website,
        WebsiteConnectionService $connectionService
    ) {
        $organization = $request->attributes->get('activeOrganization');

        // Enforce organization-level tenant isolation.
        $website = $organization->websites()
            ->findOrFail($website->id);

        // Perform the connection check through the service.
        $result = $connectionService->checkConnection($website);

        if ($result['status'] === 'connected') {
            return back()->with(
                'success',
                'Website responded successfully. HTTP status: ' . $result['http_status']
            );
        }

        if ($result['status'] === 'disconnected') {
            return back()->with(
                'error',
                'Website connection failed. Please check the website URL and availability.'
            );
        }

        return back()->with(
            'error',
            $result['message']
        );
    }
}
