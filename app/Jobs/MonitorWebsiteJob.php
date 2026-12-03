<?php

namespace App\Jobs;

use App\Models\Website;
use App\Services\WebsiteConnectionService;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\Middleware\WithoutOverlapping;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Throwable;

class MonitorWebsiteJob implements ShouldQueue, ShouldBeUnique
{
    use Queueable, InteractsWithQueue, SerializesModels;

    public int $tries = 2;

    public int $timeout = 30;

    // Keep the uniqueness lock for up to 5 minutes.
    public int $uniqueFor = 300;

    public function __construct(
        public int $websiteId
    ) {}

    public function middleware(): array
    {
        return [
            (new WithoutOverlapping('website-monitor-' . $this->websiteId))
                ->expireAfter(60)
                ->releaseAfter(10),
        ];
    }

    public function uniqueId(): string
    {
        return 'website-monitor-' . $this->websiteId;
    }

    public function handle(
        WebsiteConnectionService $connectionService
    ): void {
        $website = Website::find($this->websiteId);

        if (!$website || $website->status !== 'active') {
            return;
        }

        $connectionService->checkConnection($website);
    }

    public function failed(?Throwable $exception): void
    {
        $errorMessage = substr(
            $exception?->getMessage() ?? 'Unknown error',
            0,
            800
        );

        // Record the monitoring failure in Laravel logs.
        Log::error('Website monitoring job failed after retries.', [
            'website_id' => $this->websiteId,
            'exception' => $exception ? get_class($exception) : null,
            'error' => $errorMessage,
        ]);

        $website = Website::find($this->websiteId);

        if (!$website || $website->status !== 'active') {
            return;
        }

        // Update the website connection status.
        app(WebsiteConnectionService::class)->markDisconnected(
            $website,
            'Monitoring job failed after retries: ' . $errorMessage
        );
    }
}
