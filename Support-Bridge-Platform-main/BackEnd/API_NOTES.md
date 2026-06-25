# Support Bridge Backend API Notes

## Status

This backend is a Laravel API foundation based on the PRD. It includes Sanctum authentication, role middleware, core PRD entities, audit logging, beneficiary duplicate prevention, institution approval/suspension, project assignment, QR validation, and atomic distribution confirmation.

## Runtime requirement

- PHP 8.4 or newer for the currently committed dependency lockfile

The backend `composer.json` advertises Laravel 13, and the committed `composer.lock` currently resolves Symfony 8 packages. In practice, that means `composer install` will fail on PHP 8.2.x and PHP 8.3.x environments.

## Roles

- `platform_admin`
- `institution_admin`
- `representative`
- `beneficiary`

## Seeded Admin

- Email: `admin@support-bridge.local`
- Password: `password`

## Main Endpoints

- `POST /api/auth/register/beneficiary`
- `POST /api/auth/register/institution`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/beneficiaries`
- `GET /api/beneficiaries/{beneficiary}`
- `PATCH /api/beneficiaries/{beneficiary}/status`
- `GET /api/institutions`
- `POST /api/institutions/{institution}/approve`
- `POST /api/institutions/{institution}/suspend`
- `GET /api/representatives`
- `POST /api/representatives`
- `GET /api/aid-projects`
- `POST /api/aid-projects`
- `POST /api/distributions/validate-qr`
- `POST /api/distributions/confirm`

## Verification Commands

```bash
php artisan migrate:fresh --seed
php artisan test
vendor/bin/pint --test
```
