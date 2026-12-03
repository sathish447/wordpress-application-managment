<?php

namespace App\Services;

use App\Models\Website;
use Illuminate\Support\Facades\Http;
use Throwable;

class WebsiteConnectionService
{
    /**
     * Perform a connection check for a website.
     */
    public function checkConnection(Website $website): array
    {
        // Parse and validate the website URL.
        $parts = parse_url($website->url);

        if (
            !$parts ||
            !in_array($parts['scheme'] ?? '', ['http', 'https'], true) ||
            empty($parts['host']) ||
            isset($parts['user']) ||
            isset($parts['pass']) ||
            !in_array(
                $parts['port'] ?? (($parts['scheme'] ?? '') === 'https' ? 443 : 80),
                [80, 443],
                true
            )
        ) {
            $message = 'Invalid or unsupported website URL.';

            $this->markError($website, $message);

            return [
                'status' => 'error',
                'message' => $message,
            ];
        }

        $hostname = strtolower(
            rtrim(trim($parts['host'], '[]'), '.')
        );

        // Block local and internal hostnames.
        if (
            $hostname === 'localhost' ||
            str_ends_with($hostname, '.localhost') ||
            str_ends_with($hostname, '.local') ||
            str_ends_with($hostname, '.internal')
        ) {
            $message = 'Internal hostnames are not allowed.';

            $this->markError($website, $message);

            return [
                'status' => 'error',
                'message' => $message,
            ];
        }

        // Resolve the hostname and reject private/reserved IP addresses.
        $ipAddresses = [];

        if (filter_var($hostname, FILTER_VALIDATE_IP)) {
            $ipAddresses[] = $hostname;
        } else {
            $records = dns_get_record($hostname, DNS_A | DNS_AAAA);

            if ($records) {
                foreach ($records as $record) {
                    if (!empty($record['ip'])) {
                        $ipAddresses[] = $record['ip'];
                    }

                    if (!empty($record['ipv6'])) {
                        $ipAddresses[] = $record['ipv6'];
                    }
                }
            }
        }

        $ipAddresses = array_unique($ipAddresses);

        $hasUnsafeAddress = empty($ipAddresses);

        foreach ($ipAddresses as $ip) {
            if (!filter_var(
                $ip,
                FILTER_VALIDATE_IP,
                FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
            )) {
                $hasUnsafeAddress = true;
                break;
            }
        }

        if ($hasUnsafeAddress) {
            $message = 'Website hostname resolves to an invalid or restricted IP address.';

            $this->markError($website, $message);

            return [
                'status' => 'error',
                'message' => $message,
            ];
        }

        // Perform the HTTP request.
        try {
            $response = Http::withoutRedirecting()
                ->connectTimeout(5)
                ->timeout(10)
                ->get($website->url);

            $this->markConnected($website);

            return [
                'status' => 'connected',
                'message' => 'Website responded successfully.',
                'http_status' => $response->status(),
            ];
        } catch (Throwable $exception) {
            $this->markDisconnected(
                $website,
                substr($exception->getMessage(), 0, 1000)
            );

            return [
                'status' => 'disconnected',
                'message' => 'Website connection failed.',
            ];
        }
    }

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
