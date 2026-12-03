<?php

namespace App\Jobs;

use App\Models\Website;
use App\Services\WebsiteConnectionService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class MonitorWebsiteJob implements ShouldQueue
{
    use Queueable, InteractsWithQueue, SerializesModels;

    public int $tries = 2;

    public int $timeout = 30;

    public function __construct(
        public int $websiteId
    ) {
    }

    public function handle(
        WebsiteConnectionService $connectionService
    ): void {
        // Retrieve the website.
        $website = Website::find($this->websiteId);

        // Skip if the website no longer exists.
        if (!$website) {
            return;
        }

        // Only monitor active websites.
        if ($website->status !== 'active') {
            return;
        }

        // Perform the connection check.
        $connectionService->checkConnection($website);
    }

    public function failed(?Throwable $exception): void
    {
        $website = Website::find($this->websiteId);

        if (!$website) {
            return;
        }

        app(WebsiteConnectionService::class)->markDisconnected(
            $website,
            'Monitoring job failed after retries: ' .
                substr($exception?->getMessage() ?? 'Unknown error', 0, 800)
        );
    }
}
