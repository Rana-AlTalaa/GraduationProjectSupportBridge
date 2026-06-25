FROM php:8.4-apache

# تنزيل الـ extensions المطلوبة لـ Laravel
RUN apt-get update && apt-get install -y \
    git curl zip unzip libzip-dev libpng-dev libonig-dev libxml2-dev nodejs npm \
    && docker-php-ext-install pdo pdo_mysql mbstring zip exif pcntl bcmath gd

# تفعيل mod_rewrite لـ Apache
RUN a2enmod rewrite

# تنزيل Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# تحديد مجلد العمل
WORKDIR /var/www/html

# نسخ الكود
COPY . .

# تنزيل dependencies
RUN composer install --no-dev --optimize-autoloader

# بناء الفرونت엔드
RUN npm install && npm run build

# صلاحيات المجلدات
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# إعداد Apache عشان يشير لـ public/
RUN sed -i 's|/var/www/html|/var/www/html/public|g' /etc/apache2/sites-available/000-default.conf

# تشغيل start.sh عند البدء
COPY start.sh /start.sh
RUN chmod +x /start.sh

EXPOSE 80
CMD ["/start.sh"]