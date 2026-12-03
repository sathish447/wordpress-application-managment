<?php

namespace App\Services;

use App\Models\Website;

class WebsiteConnectionService
{
    /**
     * Mark a website as successfully connected.
     */
    public function markConnected(Website $website): Website
    {
        $now = now();

        $website->update([
            'connection_status' => 'connected',
            'last_checked_at' => $now,
            'last_connected_at' => $now,
            'last_connection_error' => null,
        ]);

        return $website->refresh();
    }

    /**
     * Mark a website as disconnected.
     */
    public function markDisconnected(
        Website $website,
        string $error
    ): Website {
        $website->update([
            'connection_status' => 'disconnected',
            'last_checked_at' => now(),
            'last_connection_error' => $error,
        ]);

        return $website->refresh();
    }

    /**
     * Record a connection check that encountered an error.
     */
    public function markError(
        Website $website,
        string $error
    ): Website {
        $website->update([
            'connection_status' => 'error',
            'last_checked_at' => now(),
            'last_connection_error' => $error,
        ]);

        return $website->refresh();
    }

    /**
     * Mark a connection check as pending.
     */
    public function markPending(Website $website): Website
    {
        $website->update([
            'connection_status' => 'pending',
            'last_checked_at' => now(),
            'last_connection_error' => null,
        ]);

        return $website->refresh();
    }
}
