
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('websites', function (Blueprint $table) {
            $table->timestamp('last_checked_at')
                ->nullable()
                ->after('connection_status');

            $table->timestamp('last_connected_at')
                ->nullable()
                ->after('last_checked_at');

            $table->text('last_connection_error')
                ->nullable()
                ->after('last_connected_at');
        });
    }

    public function down(): void
    {
        Schema::table('websites', function (Blueprint $table) {
            $table->dropColumn([
                'last_checked_at',
                'last_connected_at',
                'last_connection_error',
            ]);
        });
    }
};
