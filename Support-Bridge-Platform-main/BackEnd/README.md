# Support Bridge Backend

Laravel API backend for the Support Bridge platform.

## Runtime requirements

- PHP 8.4 or newer
- Composer 2.9 or newer
- Node.js 20 or newer
- A supported database for Laravel 13

The committed `composer.lock` currently resolves Symfony 8 components, so PHP 8.4 is the effective minimum version for a successful `composer install`.

If `php -v` reports `8.2.12`, like the attached install log, Composer will fail before dependencies are installed.

## Quick start

```bash
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
npm install
npm run build
php artisan serve
```

## Common commands

```bash
php artisan test
vendor/bin/pint --test
php artisan migrate:fresh --seed
composer run dev
```

## Version mismatch troubleshooting

Check the active PHP binary:

```bash
php -v
```

If the version is below 8.4, switch your shell to a PHP 8.4 installation before running Composer. On Windows, this usually means updating the `PATH` order or calling Composer with the intended PHP executable.

If you specifically need this backend to run on PHP 8.2, the project dependencies need a deliberate downgrade from the current Laravel 13 lockfile.

## API notes

See [API_NOTES.md](./API_NOTES.md) for endpoint and verification details.
