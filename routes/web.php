<?php

use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\WebsiteController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Welcome page
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Dashboard
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

// Profile management
Route::middleware(['auth'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])
        ->name('profile.edit');

    Route::patch('/profile', [ProfileController::class, 'update'])
        ->name('profile.update');

    Route::delete('/profile', [ProfileController::class, 'destroy'])
        ->name('profile.destroy');
});

// Organization management
Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/organizations', [OrganizationController::class, 'index'])
        ->name('organizations.index');

    Route::get('/organizations/create', [OrganizationController::class, 'create'])
        ->name('organizations.create');

    Route::post('/organizations', [OrganizationController::class, 'store'])
        ->name('organizations.store');

    Route::post('/organizations/{organization}/switch', [
        OrganizationController::class,
        'switch'
    ])->name('organizations.switch');
});

// Organization-specific routes
Route::middleware(['auth', 'verified', 'active.organization'])->group(function () {

    // Temporary organization middleware test
    Route::get('/organization-test', function (
        \Illuminate\Http\Request $request
    ) {
        $organization = $request->attributes->get(
            'activeOrganization'
        );

        return response()->json([
            'message' => 'Organization access verified',
            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
                'role' => $organization->pivot->role,
            ],
        ]);
    });

    // Website management
    Route::get('/websites', [WebsiteController::class, 'index'])
        ->name('websites.index');

    Route::get('/websites/create', [WebsiteController::class, 'create'])
        ->name('websites.create');

    Route::post('/websites', [WebsiteController::class, 'store'])
        ->name('websites.store');

    Route::get('/websites/{website}/edit', [WebsiteController::class, 'edit'])
        ->name('websites.edit');

    Route::put('/websites/{website}', [WebsiteController::class, 'update'])
        ->name('websites.update');

    Route::delete('/websites/{website}', [WebsiteController::class, 'destroy'])
        ->name('websites.destroy');

    Route::get('/websites/{website}', [WebsiteController::class, 'show'])
        ->name('websites.show');

    Route::patch('/websites/{website}/status', [WebsiteController::class, 'updateStatus'])
        ->name('websites.update-status');


    Route::post(
        '/websites/{website}/check-connection',
        [WebsiteController::class, 'checkConnection']
    )->name('websites.check-connection');
});

// Authentication routes
require __DIR__ . '/auth.php';
