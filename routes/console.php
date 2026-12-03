<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Monitor all active websites every five minutes.
Schedule::command('websites:monitor')
    ->everyFiveMinutes()
    ->withoutOverlapping();
