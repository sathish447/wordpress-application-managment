<?php

namespace App\Console\Commands;

use App\Jobs\MonitorWebsiteJob;
use App\Models\Website;
use Illuminate\Console\Command;

class MonitorWebsites extends Command
{
    protected $signature = 'websites:monitor';

    protected $description = 'Dispatch monitoring jobs for all active websites';

    public function handle(): int
    {
        $totalDispatched = 0;

        Website::query()
            ->where('status', 'active')
            ->select('id')
            ->chunkById(100, function ($websites) use (&$totalDispatched) {

                foreach ($websites as $website) {
                    MonitorWebsiteJob::dispatch($website->id);

                    $totalDispatched++;
                }
            });

        $this->info(
            "Successfully dispatched {$totalDispatched} website monitoring jobs."
        );

        return self::SUCCESS;
    }
}
