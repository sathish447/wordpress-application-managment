<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveOrganization
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // The user must be authenticated.
        if (!$user) {
            abort(401);
        }

        // Get the selected organization from the session.
        $organizationId = $request->session()->get(
            'active_organization_id'
        );

        if (!$organizationId) {
            return redirect()->route('organizations.index');
        }

        // Verify membership and ensure the organization is active.
        $organization = $user->organizations()
            ->where('organizations.id', $organizationId)
            ->where('organizations.status', 'active')
            ->first();

        if (!$organization) {
            $request->session()->forget('active_organization_id');

            abort(403, 'You do not have access to this organization.');
        }

        // Make the verified organization available to controllers.
        $request->attributes->set(
            'activeOrganization',
            $organization
        );

        return $next($request);
    }
}
