<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/reset-password/{token}', function (string $token) {
    $frontendUrl = rtrim(config('app.frontend_url', 'http://127.0.0.1:5173'), '/');

    return redirect($frontendUrl.'/login/reset-password?token='.$token.'&email='.request('email'));
})->name('password.reset');
