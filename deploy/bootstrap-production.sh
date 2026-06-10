#!/bin/bash

set -euo pipefail

echo "FULL SERVER SETUP + DEPLOYMENT STARTED..."

# -------------------------------
# VARIABLES
# -------------------------------
DOMAIN="buildmyschool.online"
PROJECT_DIR="/var/www/buildmyschool"
REPO="git@github.com:PintuSharma/school-mgmt-system.git"

DB1="school_mgmt_central"
DB2="tenant_template"
DB_ROOT_PASSWORD="StrongRootPassword@123"

PHP_VERSION="8.5"
NODE_MAJOR_VERSION="25"
NODE_VERSION="25.6.0"

apt_package_installed() {
    dpkg -s "$1" >/dev/null 2>&1
}

ensure_apt_package() {
    if apt_package_installed "$1"; then
        echo "Skipping $1 install; already installed."
        return
    fi

    sudo apt install -y "$1"
}

ensure_service_running() {
    local service="$1"

    sudo systemctl enable "$service"

    if systemctl is-active --quiet "$service"; then
        echo "Skipping start for $service; already running."
        return
    fi

    sudo systemctl start "$service"
}

mysql_exec() {
    if sudo mysql -e "SELECT 1;" >/dev/null 2>&1; then
        sudo mysql -e "$1"
    else
        mysql -u root -p"${DB_ROOT_PASSWORD}" -e "$1"
    fi
}

mysql_database_exists() {
    mysql_exec "SHOW DATABASES LIKE '$1';" | grep -q "^$1$"
}

update_node_alternative() {
    local node_bin
    node_bin="$(command -v node)"

    if [ -n "$node_bin" ]; then
        sudo update-alternatives --install /usr/bin/node node "$node_bin" 100 >/dev/null 2>&1 || true
    fi

    if [ -x "/usr/bin/nodejs" ]; then
        sudo update-alternatives --install /usr/bin/node node /usr/bin/nodejs 50 >/dev/null 2>&1 || true
    fi
}

# -------------------------------
# SYSTEM UPDATE
# -------------------------------
sudo apt update
sudo apt upgrade -y

for package in software-properties-common curl wget unzip gnupg2 ca-certificates lsb-release apt-transport-https; do
    ensure_apt_package "$package"
done

# -------------------------------
# REMOVE APACHE
# -------------------------------
if dpkg -s apache2 >/dev/null 2>&1; then
    sudo apt remove -y apache2 apache2-utils apache2-bin apache2.2-common || true
else
    echo "Skipping Apache removal; not installed."
fi

# -------------------------------
# NGINX
# -------------------------------
ensure_apt_package nginx
ensure_service_running nginx

# -------------------------------
# PHP (ALL REQUIRED EXTENSIONS)
# -------------------------------
if ! grep -Rq "^deb .\+ondrej/php" /etc/apt/sources.list /etc/apt/sources.list.d 2>/dev/null; then
    sudo add-apt-repository ppa:ondrej/php -y
    sudo apt update
else
    echo "Skipping ondrej/php repository setup; already present."
fi

for package in \
    "php${PHP_VERSION}" \
    "php${PHP_VERSION}-fpm" \
    "php${PHP_VERSION}-cli" \
    "php${PHP_VERSION}-mysql" \
    "php${PHP_VERSION}-mbstring" \
    "php${PHP_VERSION}-xml" \
    "php${PHP_VERSION}-bcmath" \
    "php${PHP_VERSION}-curl" \
    "php${PHP_VERSION}-zip" \
    "php${PHP_VERSION}-gd" \
    "php${PHP_VERSION}-redis" \
    "php${PHP_VERSION}-intl" \
    "php${PHP_VERSION}-soap" \
    "php${PHP_VERSION}-opcache"; do
    ensure_apt_package "$package"
done

ensure_service_running "php${PHP_VERSION}-fpm"

if [ "$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;')" != "${PHP_VERSION}" ]; then
    sudo update-alternatives --set php "/usr/bin/php${PHP_VERSION}"
else
    echo "Skipping PHP alternative update; PHP ${PHP_VERSION} already active."
fi

# -------------------------------
# MYSQL
# -------------------------------
ensure_apt_package mysql-server
ensure_service_running mysql

echo "Configuring MySQL..."

mysql_exec "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '${DB_ROOT_PASSWORD}'; FLUSH PRIVILEGES;"

for database in "${DB1}" "${DB2}"; do
    if mysql_database_exists "$database"; then
        echo "Skipping database creation for ${database}; already exists."
    else
        mysql_exec "CREATE DATABASE \`${database}\`;"
        echo "Created database ${database}."
    fi
done

# -------------------------------
# phpMyAdmin
# -------------------------------
if ! apt_package_installed phpmyadmin; then
    sudo DEBIAN_FRONTEND=noninteractive apt install -y phpmyadmin
else
    echo "Skipping phpMyAdmin install; already installed."
fi

if [ -L /var/www/html/phpmyadmin ] || [ -e /var/www/html/phpmyadmin ]; then
    echo "Skipping phpMyAdmin symlink; already exists."
else
    sudo ln -s /usr/share/phpmyadmin /var/www/html/phpmyadmin
fi

# -------------------------------
# NODE
# -------------------------------
CURRENT_NODE_VERSION="$(node -v 2>/dev/null || true)"

if [ "${CURRENT_NODE_VERSION}" != "v${NODE_VERSION}" ]; then
    curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR_VERSION}.x" | sudo -E bash -
    sudo apt install -y nodejs
    update_node_alternative
else
    echo "Skipping Node.js install; version ${NODE_VERSION} already active."
fi

if command -v npm >/dev/null 2>&1; then
    echo "npm version: $(npm -v)"
fi

# -------------------------------
# REDIS
# -------------------------------
ensure_apt_package redis-server
ensure_service_running redis-server

# -------------------------------
# SUPERVISOR
# -------------------------------
ensure_apt_package supervisor
ensure_service_running supervisor
ensure_apt_package inotify-tools

# -------------------------------
# GIT
# -------------------------------
ensure_apt_package git

# -------------------------------
# COMPOSER
# -------------------------------
if command -v composer >/dev/null 2>&1; then
    echo "Skipping Composer install; already installed."
else
    cd /tmp
    curl -sS https://getcomposer.org/installer -o composer-setup.php
    php composer-setup.php
    sudo mv composer.phar /usr/local/bin/composer
fi

# -------------------------------
# CERTBOT
# -------------------------------
for package in certbot python3-certbot-nginx; do
    ensure_apt_package "$package"
done

# -------------------------------
# FIREWALL
# -------------------------------
ensure_apt_package ufw
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'

if sudo ufw status | grep -q "^Status: active"; then
    echo "Skipping UFW enable; already active."
else
    sudo ufw --force enable
fi

# -------------------------------
# CLONE PROJECT
# -------------------------------
echo "Preparing /var/www..."

sudo mkdir -p /var/www
sudo chown -R "$USER:$USER" /var/www

if [ -d "${PROJECT_DIR}/.git" ]; then
    echo "Skipping clone; repository already exists at ${PROJECT_DIR}."
else
    git clone "${REPO}" "${PROJECT_DIR}"
fi

git config --global --add safe.directory "${PROJECT_DIR}"

cd "${PROJECT_DIR}"

# -------------------------------
# COMPOSER INSTALL
# -------------------------------
echo "Installing dependencies..."

sudo chown -R "$USER:$USER" .

if [ -d vendor ]; then
    echo "Skipping composer install; vendor directory already exists."
else
    composer install --no-dev --optimize-autoloader --no-interaction
fi

# -------------------------------
# ENV SETUP
# -------------------------------
if [ -f .env ]; then
    echo "Skipping .env copy; file already exists."
else
    cp .env.example .env
fi

sed -i "s/^DB_DATABASE=.*/DB_DATABASE=${DB1}/" .env
sed -i "s/^DB_USERNAME=.*/DB_USERNAME=root/" .env
sed -i "s/^DB_PASSWORD=.*/DB_PASSWORD=${DB_ROOT_PASSWORD}/" .env

if grep -q "^APP_KEY=base64:" .env; then
    echo "Skipping Laravel key generation; APP_KEY already set."
else
    php artisan key:generate --force
fi

# -------------------------------
# MIGRATION
# -------------------------------
php artisan migrate --force || true

# -------------------------------
# NPM BUILD
# -------------------------------
npm config set registry https://registry.npmjs.org/

if [ -d node_modules ]; then
    echo "Skipping npm install; node_modules already exists."
else
    npm install --force
fi

npm run build

# -------------------------------
# FINAL PERMISSIONS
# -------------------------------
sudo chown -R www-data:www-data "${PROJECT_DIR}"
sudo chmod -R 775 storage bootstrap/cache

# -------------------------------
# NGINX CONFIG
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

sudo ln -sf "${NGINX_CONF}" /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t
sudo systemctl reload nginx

# -------------------------------
# SSL
# -------------------------------
sudo certbot --nginx -d "${DOMAIN}" -d "www.${DOMAIN}" \
    --non-interactive --agree-tos -m "admin@${DOMAIN}" || true

# -------------------------------
# FINAL RESTART
# -------------------------------
sudo systemctl restart nginx
sudo systemctl restart "php${PHP_VERSION}-fpm"

# -------------------------------
# DEVELOPER EDITOR WATCHER
# -------------------------------
DEVELOPER_EDITOR_WATCH_CONF="/etc/supervisor/conf.d/developer-editor-watch.conf"

sudo bash -c "cat > ${DEVELOPER_EDITOR_WATCH_CONF}" <<EOL
[program:developer-editor-watch]
directory=${PROJECT_DIR}
command=/bin/bash ${PROJECT_DIR}/deploy/developer-editor-watch.sh
autostart=true
autorestart=true
startsecs=5
user=www-data
environment=PROJECT_DIR="${PROJECT_DIR}",PHP_BIN="$(command -v php)",NPM_BIN="$(command -v npm)",PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
stdout_logfile=/var/log/supervisor/developer-editor-watch.out.log
stderr_logfile=/var/log/supervisor/developer-editor-watch.err.log
EOL

sudo supervisorctl reread
sudo supervisorctl update

# -------------------------------
# DONE
# -------------------------------
echo "======================================"
echo "SITE LIVE!"
echo "https://${DOMAIN}"
echo "DB: ${DB1}, ${DB2}"
