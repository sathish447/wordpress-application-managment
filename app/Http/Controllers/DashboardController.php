<?php

namespace App\Http\Controllers;

use App\Models\WebsiteMonitoringLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $organization = $request->attributes->get('activeOrganization');

        // Calculate website statistics for the active organization.
        $stats = $organization->websites()
            ->selectRaw("
                COUNT(*) as total,
                SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
                SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) as suspended,
                SUM(CASE WHEN connection_status = 'connected' THEN 1 ELSE 0 END) as connected,
                SUM(CASE WHEN connection_status = 'disconnected' THEN 1 ELSE 0 END) as disconnected,
                SUM(CASE WHEN connection_status = 'error' THEN 1 ELSE 0 END) as connection_errors
            ")
            ->first();

        // Get the five most recently added websites.
        $recentWebsites = $organization->websites()
            ->latest()
            ->take(5)
            ->get([
                'id',
                'name',
                'url',
                'status',
                'connection_status',
                'last_checked_at',
                'last_connected_at',
            ]);

        // Get the latest 10 monitoring activities for this organization.
        $recentMonitoringLogs = WebsiteMonitoringLog::query()
            ->whereHas('website', function ($query) use ($organization) {
                $query->where('organization_id', $organization->id);
            })
            ->with('website:id,name')
            ->latest('checked_at')
            ->take(10)
            ->get([
                'id',
                'website_id',
                'status',
                'http_status',
                'response_time_ms',
                'error_message',
                'checked_at',
            ])
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'website_id' => $log->website_id,
                    'website_name' => $log->website?->name,
                    'status' => $log->status,
                    'http_status' => $log->http_status,
                    'response_time_ms' => $log->response_time_ms,
                    'error_message' => $log->error_message,
                    'checked_at' => $log->checked_at,
                ];
            });

        return Inertia::render('Dashboard', [
            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
            ],

            'stats' => [
                'total' => (int) $stats->total,
                'active' => (int) $stats->active,
                'inactive' => (int) $stats->inactive,
                'suspended' => (int) $stats->suspended,
                'connected' => (int) $stats->connected,
                'disconnected' => (int) $stats->disconnected,
                'connection_errors' => (int) $stats->connection_errors,
            ],

            'recentWebsites' => $recentWebsites,

            'recentMonitoringLogs' => $recentMonitoringLogs,
        ]);
    }
}
