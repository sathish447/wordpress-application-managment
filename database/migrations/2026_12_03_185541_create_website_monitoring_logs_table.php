<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_monitoring_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('website_id')
                ->constrained('websites')
                ->cascadeOnDelete();

            $table->string('status', 30);

            $table->unsignedSmallInteger('http_status')->nullable();

            $table->unsignedInteger('response_time_ms')->nullable();

            $table->text('error_message')->nullable();

            $table->timestamp('checked_at');

            $table->timestamps();

            $table->index(['website_id', 'checked_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_monitoring_logs');
    }
};
