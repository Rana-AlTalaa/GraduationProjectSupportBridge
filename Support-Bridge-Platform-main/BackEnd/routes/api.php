<?php

use App\Http\Controllers\Api\AidProjectController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BeneficiaryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DistributionController;
use App\Http\Controllers\Api\FamilyMemberController;
use App\Http\Controllers\Api\InstitutionController;
use App\Http\Controllers\Api\RepresentativeController;
use App\Http\Controllers\Api\SupportRequestController;
use App\Http\Controllers\Api\UploadController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/register/beneficiary', [AuthController::class, 'registerBeneficiary']);
Route::post('/auth/register/institution', [AuthController::class, 'registerInstitution']);
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:3,1');
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');
Route::post('/auth/verify-otp', [AuthController::class, 'verifyOtp'])->middleware('throttle:5,1');
Route::post('/auth/resend-otp', [AuthController::class, 'resendOtp'])->middleware('throttle:3,1');
Route::post('/contact', [SupportRequestController::class, 'store'])->middleware('throttle:10,1');

Route::middleware(['auth:sanctum', 'password.changed'])->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/update-profile', [AuthController::class, 'updateProfile'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');
    Route::post('/institution/profile', [InstitutionController::class, 'updateOwn'])
        ->middleware('role:institution_admin');
    Route::post('/auth/change-initial-password', [AuthController::class, 'changeInitialPassword'])
        ->middleware('role:representative');
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/upload/profile-image', [UploadController::class, 'profileImage'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');

    Route::get('/notifications', [DashboardController::class, 'notifications'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');
    Route::get('/notifications/unread-count', [DashboardController::class, 'unreadMessageCount'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');
    Route::patch('/notifications/read-all', [DashboardController::class, 'markNotificationsRead'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');
    Route::post('/messages/send', [DashboardController::class, 'sendMessage'])
        ->middleware('role:institution_admin,representative');

    Route::get('/dashboard/beneficiary', [DashboardController::class, 'beneficiary'])
        ->middleware('role:beneficiary');
    Route::get('/beneficiary/profile', [DashboardController::class, 'beneficiaryProfile'])
        ->middleware('role:beneficiary');
    Route::get('/beneficiary/qr-code', [BeneficiaryController::class, 'myQrCode'])
        ->middleware('role:beneficiary');
    Route::put('/beneficiary/profile', [DashboardController::class, 'updateBeneficiaryProfile'])
        ->middleware('role:beneficiary');
    Route::get('/family-members', [FamilyMemberController::class, 'index'])
        ->middleware('role:beneficiary');
    Route::post('/family-members', [FamilyMemberController::class, 'store'])
        ->middleware('role:beneficiary');
    Route::get('/family-members/{familyMember}', [FamilyMemberController::class, 'show'])
        ->middleware('role:beneficiary');
    Route::put('/family-members/{familyMember}', [FamilyMemberController::class, 'update'])
        ->middleware('role:beneficiary');
    Route::delete('/family-members/{familyMember}', [FamilyMemberController::class, 'destroy'])
        ->middleware('role:beneficiary');
    Route::get('/aid-history', [DashboardController::class, 'aidHistory'])
        ->middleware('role:beneficiary');
    Route::get('/aid-history/{itemId}', [DashboardController::class, 'aidHistoryDetails'])
        ->middleware('role:beneficiary');
    Route::post('/aid-history/{itemId}/feedback', [DashboardController::class, 'submitAidFeedback'])
        ->middleware('role:beneficiary');
    Route::get('/beneficiary/documents', [UploadController::class, 'beneficiaryDocuments'])
        ->middleware('role:beneficiary');
    Route::post('/beneficiary/documents', [UploadController::class, 'beneficiaryDocument'])
        ->middleware('role:beneficiary');
    Route::patch('/beneficiary/documents/{document}', [UploadController::class, 'updateBeneficiaryDocument'])
        ->middleware('role:beneficiary');
    Route::delete('/beneficiary/documents/{document}', [UploadController::class, 'destroyBeneficiaryDocument'])
        ->middleware('role:beneficiary');

    Route::get('/dashboard/representative', [DashboardController::class, 'representativeDashboard'])
        ->middleware('role:representative');
    Route::get('/representative/profile', [DashboardController::class, 'representativeProfile'])
        ->middleware('role:representative');
    Route::get('/representative/institution', [DashboardController::class, 'representativeInstitution'])
        ->middleware('role:representative');

    Route::get('/aid-management', [DashboardController::class, 'aidManagement'])
        ->middleware('role:institution_admin');
    Route::get('/aid-management/{aidProject}', [DashboardController::class, 'aidManagement'])
        ->middleware('role:institution_admin');

    Route::get('/admin/dashboard', [DashboardController::class, 'adminDashboard'])
        ->middleware('role:platform_admin');
    Route::get('/admin/search', [DashboardController::class, 'adminSearch'])
        ->middleware('role:platform_admin');
    Route::get('/admin/support-requests', [SupportRequestController::class, 'index'])->middleware('role:platform_admin');
    Route::get('/admin/support-requests/{supportRequest}', [SupportRequestController::class, 'show'])->middleware('role:platform_admin');
    Route::patch('/admin/support-requests/{supportRequest}/status', [SupportRequestController::class, 'updateStatus'])->middleware('role:platform_admin');
    Route::post('/admin/support-requests/{supportRequest}/reply', [SupportRequestController::class, 'reply'])->middleware('role:platform_admin');
    Route::get('/admin/permissions/{scope}', [DashboardController::class, 'adminPermissions'])
        ->middleware('role:platform_admin');
    Route::patch('/admin/permissions/{scope}/{permissionId}', [DashboardController::class, 'updateAdminPermission'])
        ->middleware('role:platform_admin');
    Route::get('/admin/beneficiaries', [DashboardController::class, 'adminBeneficiaries'])
        ->middleware('role:platform_admin');
    Route::get('/admin/institutions', [DashboardController::class, 'adminInstitutions'])
        ->middleware('role:platform_admin');
    Route::get('/admin/representatives', [DashboardController::class, 'adminRepresentatives'])
        ->middleware('role:platform_admin');
    Route::get('/admin/beneficiaries/{beneficiary}', [DashboardController::class, 'adminBeneficiaryDetails'])
        ->middleware('role:platform_admin');
    Route::patch('/admin/documents/{document}/status', [UploadController::class, 'updateDocumentStatus'])
        ->middleware('role:platform_admin');
    Route::get('/admin/institutions/{institution}', [DashboardController::class, 'adminInstitutionDetails'])
        ->middleware('role:platform_admin');
    Route::get('/admin/representatives/{representative}', [DashboardController::class, 'adminRepresentativeDetails'])
        ->middleware('role:platform_admin');

    Route::get('/beneficiaries', [BeneficiaryController::class, 'index'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');
    Route::post('/beneficiaries', [BeneficiaryController::class, 'store'])
        ->middleware('role:platform_admin,institution_admin');
    Route::get('/beneficiaries/{beneficiary}', [BeneficiaryController::class, 'show'])
        ->middleware('role:platform_admin,institution_admin,representative,beneficiary');
    Route::put('/beneficiaries/{beneficiary}', [BeneficiaryController::class, 'update'])
        ->middleware('role:platform_admin,institution_admin,beneficiary');
    Route::delete('/beneficiaries/{beneficiary}', [BeneficiaryController::class, 'destroy'])
        ->middleware('role:platform_admin,institution_admin,beneficiary');
    Route::patch('/beneficiaries/{beneficiary}/status', [BeneficiaryController::class, 'updateStatus'])
        ->middleware('role:platform_admin,institution_admin');

    Route::get('/institutions', [InstitutionController::class, 'index'])
        ->middleware('role:platform_admin');
    Route::post('/institutions', [InstitutionController::class, 'store'])
        ->middleware('role:platform_admin');
    Route::get('/institutions/{institution}', [InstitutionController::class, 'show'])
        ->middleware('role:platform_admin');
    Route::put('/institutions/{institution}', [InstitutionController::class, 'update'])
        ->middleware('role:platform_admin');
    Route::delete('/institutions/{institution}', [InstitutionController::class, 'destroy'])
        ->middleware('role:platform_admin');
    Route::post('/institutions/{institution}/approve', [InstitutionController::class, 'approve'])
        ->middleware('role:platform_admin');
    Route::post('/institutions/{institution}/suspend', [InstitutionController::class, 'suspend'])
        ->middleware('role:platform_admin');
    Route::patch('/institutions/{institution}/status', [InstitutionController::class, 'updateStatus'])
        ->middleware('role:platform_admin');

    Route::get('/representatives', [RepresentativeController::class, 'index'])
        ->middleware('role:platform_admin,institution_admin');
    Route::post('/representatives', [RepresentativeController::class, 'store'])
        ->middleware('role:platform_admin,institution_admin');
    Route::get('/representatives/{representative}', [RepresentativeController::class, 'show'])
        ->middleware('role:platform_admin,institution_admin');
    Route::patch('/representatives/{representative}/otp', [RepresentativeController::class, 'updateOtp'])
        ->middleware('role:platform_admin,institution_admin');
    Route::patch('/representatives/{representative}/status', [RepresentativeController::class, 'updateStatus'])
        ->middleware('role:platform_admin,institution_admin');
    Route::put('/representatives/{representative}', [RepresentativeController::class, 'update'])
        ->middleware('role:platform_admin,institution_admin');
    Route::delete('/representatives/{representative}', [RepresentativeController::class, 'destroy'])
        ->middleware('role:platform_admin,institution_admin');

    Route::get('/aid-projects', [AidProjectController::class, 'index'])
        ->middleware('role:platform_admin,institution_admin,representative');
    Route::post('/aid-projects', [AidProjectController::class, 'store'])
        ->middleware('role:institution_admin');
    Route::get('/aid-projects/{aidProject}', [AidProjectController::class, 'show'])
        ->middleware('role:platform_admin,institution_admin,representative');
    Route::put('/aid-projects/{aidProject}', [AidProjectController::class, 'update'])
        ->middleware('role:institution_admin');
    Route::delete('/aid-projects/{aidProject}', [AidProjectController::class, 'destroy'])
        ->middleware('role:institution_admin');

    Route::post('/distributions/validate-qr', [DistributionController::class, 'validateQr'])
        ->middleware('role:representative');
    Route::post('/distributions/confirm', [DistributionController::class, 'confirm'])
        ->middleware('role:representative');
});
