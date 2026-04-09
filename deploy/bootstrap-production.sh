#!/bin/bash

set -e

echo "🚀 FULL SERVER SETUP + DEPLOYMENT STARTED..."

# -------------------------------
# 🔧 VARIABLES
# -------------------------------
DOMAIN="buildmyschool.online"
PROJECT_DIR="/var/www/buildmyschool"
REPO="git@github.com:PintuSharma/school-mgmt-system.git"

DB1="school_mgmt_central"
DB2="tenant_template"
DB_ROOT_PASSWORD="StrongRootPassword@123"

PHP_VERSION="8.4"

# -------------------------------
# 🔄 SYSTEM UPDATE
# -------------------------------
sudo apt update && sudo apt upgrade -y
sudo apt install -y software-properties-common curl wget unzip gnupg2 ca-certificates lsb-release apt-transport-https

# -------------------------------
# ❌ REMOVE APACHE
# -------------------------------
sudo apt remove -y apache2 apache2-utils apache2-bin apache2.2-common || true

# -------------------------------
# 🌐 NGINX
# -------------------------------
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx

# -------------------------------
# 🐘 PHP (ALL REQUIRED EXTENSIONS)
# -------------------------------
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update

sudo apt install -y \
php${PHP_VERSION} php${PHP_VERSION}-fpm php${PHP_VERSION}-cli \
php${PHP_VERSION}-mysql php${PHP_VERSION}-mbstring php${PHP_VERSION}-xml \
php${PHP_VERSION}-bcmath php${PHP_VERSION}-curl php${PHP_VERSION}-zip \
php${PHP_VERSION}-gd php${PHP_VERSION}-redis php${PHP_VERSION}-intl \
php${PHP_VERSION}-soap php${PHP_VERSION}-opcache

sudo systemctl enable php${PHP_VERSION}-fpm
sudo systemctl start php${PHP_VERSION}-fpm

sudo update-alternatives --set php /usr/bin/php${PHP_VERSION}

# -------------------------------
# 🗄 MYSQL (AUTO FIX)
# -------------------------------
sudo apt install -y mysql-server
sudo systemctl enable mysql
sudo systemctl start mysql

echo "🔐 Configuring MySQL..."

if sudo mysql -e "SELECT 1;" >/dev/null 2>&1; then
    sudo mysql <<EOF
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '${DB_ROOT_PASSWORD}';
FLUSH PRIVILEGES;
EOF
else
    mysql -u root -p${DB_ROOT_PASSWORD} <<EOF
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '${DB_ROOT_PASSWORD}';
FLUSH PRIVILEGES;
EOF
fi

mysql -u root -p${DB_ROOT_PASSWORD} <<EOF
CREATE DATABASE IF NOT EXISTS ${DB1};
CREATE DATABASE IF NOT EXISTS ${DB2};
EOF

# -------------------------------
# 📊 phpMyAdmin
# -------------------------------
sudo DEBIAN_FRONTEND=noninteractive apt install -y phpmyadmin
sudo ln -s /usr/share/phpmyadmin /var/www/html/phpmyadmin || true

# -------------------------------
# 🟩 NODE
# -------------------------------
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs

# -------------------------------
# ⚡ REDIS
# -------------------------------
sudo apt install -y redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server

# -------------------------------
# 🔁 SUPERVISOR
# -------------------------------
sudo apt install -y supervisor
sudo systemctl enable supervisor
sudo systemctl start supervisor

# -------------------------------
# 📁 GIT
# -------------------------------
sudo apt install -y git

# -------------------------------
# 🎼 COMPOSER
# -------------------------------
cd /tmp
curl -sS https://getcomposer.org/installer -o composer-setup.php
php composer-setup.php
sudo mv composer.phar /usr/local/bin/composer

# -------------------------------
# 🔐 CERTBOT
# -------------------------------
sudo apt install -y certbot python3-certbot-nginx

# -------------------------------
# 🔥 FIREWALL
# -------------------------------
sudo apt install -y ufw
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# -------------------------------
# 📥 CLONE PROJECT (FIXED)
# -------------------------------
echo "📥 Preparing /var/www..."

sudo mkdir -p /var/www
sudo chown -R $USER:$USER /var/www

cd /var/www

git clone ${REPO} buildmyschool

git config --global --add safe.directory /var/www/buildmyschool

cd buildmyschool

# -------------------------------
# 📦 COMPOSER INSTALL (FIXED)
# -------------------------------
echo "📦 Installing dependencies..."

sudo chown -R $USER:$USER .

composer install --no-dev --optimize-autoloader --no-interaction

# -------------------------------
# ⚙️ ENV SETUP
# -------------------------------
cp .env.example .env || true

sed -i "s/DB_DATABASE=.*/DB_DATABASE=${DB1}/" .env
sed -i "s/DB_USERNAME=.*/DB_USERNAME=root/" .env
sed -i "s/DB_PASSWORD=.*/DB_PASSWORD=${DB_ROOT_PASSWORD}/" .env

php artisan key:generate

# -------------------------------
# 🗄 MIGRATION
# -------------------------------
php artisan migrate --force || true

# -------------------------------
# 🟩 NPM BUILD
# -------------------------------
npm config set registry https://registry.npmjs.org/
npm install --force
npm run build

# -------------------------------
# 🔐 FINAL PERMISSIONS (IMPORTANT)
# -------------------------------
sudo chown -R www-data:www-data ${PROJECT_DIR}
sudo chmod -R 775 storage bootstrap/cache

# -------------------------------
# 🌐 NGINX CONFIG
# -------------------------------
NGINX_CONF="/etc/nginx/sites-available/${DOMAIN}"

sudo bash -c "cat > ${NGINX_CONF}" <<EOL
server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};

    root ${PROJECT_DIR}/public;
    index index.php index.html;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php${PHP_VERSION}-fpm.sock;
    }

    location ~ /\.ht {
        deny all;
    }
}
EOL

sudo ln -sf ${NGINX_CONF} /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t
sudo systemctl reload nginx

# -------------------------------
# 🔐 SSL
# -------------------------------
sudo certbot --nginx -d ${DOMAIN} -d www.${DOMAIN} \
--non-interactive --agree-tos -m admin@${DOMAIN} || true

# -------------------------------
# 🔁 FINAL RESTART
# -------------------------------
sudo systemctl restart nginx
sudo systemctl restart php${PHP_VERSION}-fpm

# -------------------------------
# ✅ DONE
# -------------------------------
echo "======================================"
echo "🎉 SITE LIVE!"
echo "🌍 https://${DOMAIN}"
echo "🗄 DB: ${DB1}, ${DB2}"
echo "======================================"