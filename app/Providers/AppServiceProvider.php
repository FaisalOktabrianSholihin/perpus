<?php

namespace App\Providers;

use App\Models\AppData;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Data aplikasi dari SQLite disisipkan ke setiap halaman (lihat partials/head.blade.php)
        View::composer('partials.head', function ($view) {
            $view->with('rakkuState', AppData::asState());
        });
    }
}
