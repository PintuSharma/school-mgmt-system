#!/usr/bin/env bash

set -Eeuo pipefail

if [[ "${EUID}" -ne 0 ]]; then
    echo "Run this script as root: sudo bash deploy/bootstrap-production.sh"
    exit 1
fi

APP_PATH="${APP_PATH:-/var/www/html/school-mgmt-system}"
APP_USER="${APP_USER:-www-data}"
APP_GROUP="${APP_GROUP:-www-data}"
DOMAIN="${DOMAIN:-example.com}"
PHP_VERSION="${PHP_VERSION:-8.4}"
NODE_SETUP_URL="${NODE_SETUP_URL:-https://deb.nodesource.com/setup_current.x}"
CENTRAL_DB_HOST="${CENTRAL_DB_HOST:-127.0.0.1}"
CENTRAL_DB_PORT="${CENTRAL_DB_PORT:-3306}"
CENTRAL_DB_DATABASE="${CENTRAL_DB_DATABASE:-school_mgmt_central}"
CENTRAL_DB_USERNAME="${CENTRAL_DB_USERNAME:-school_mgmt}"
CENTRAL_DB_PASSWORD="${CENTRAL_DB_PASSWORD:-change-me-now}"
TENANT_DB_HOST="${TENANT_DB_HOST:-127.0.0.1}"
TENANT_DB_PORT="${TENANT_DB_PORT:-3306}"
TENANT_DB_DATABASE="${TENANT_DB_DATABASE:-tenant_template}"
TENANT_DB_USERNAME="${TENANT_DB_USERNAME:-school_mgmt}"
TENANT_DB_PASSWORD="${TENANT_DB_PASSWORD:-change-me-now}"
ENABLE_SSL="${ENABLE_SSL:-0}"
RUN_MIGRATIONS="${RUN_MIGRATIONS:-0}"
INSTALL_MYSQL="${INSTALL_MYSQL:-1}"
INSTALL_REDIS="${INSTALL_REDIS:-1}"
APP_ENV_FILE="${APP_ENV_FILE:-$APP_PATH/.env}"

QUEUE_SERVICE_NAME="laravel-queue"
REVERB_SERVICE_NAME="laravel-reverb"
NGINX_SITE_PATH="/etc/nginx/sites-available/${DOMAIN}.conf"
SUPERVISOR_TMP_DIR="/tmp/school-mgmt-bootstrap"

log() {
    printf '\n[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$1"
}

set_env_value() {
    local key="$1"
    local value="$2"

    if grep -q "^${key}=" "$APP_ENV_FILE"; then
        sed -i "s#^${key}=.*#${key}=${value}#g" "$APP_ENV_FILE"
    else
        printf '%s=%s\n' "$key" "$value" >> "$APP_ENV_FILE"
    fi
}

require_app_path() {
    if [[ ! -d "$APP_PATH" ]]; then
        echo "APP_PATH does not exist: $APP_PATH"
        exit 1
    fi

    if [[ ! -f "$APP_PATH/artisan" ]]; then
        echo "Laravel app not found at $APP_PATH"
        exit 1
    fi
}

install_base_packages() {
    log "Updating apt package index"
    apt-get update

    log "Installing base packages"
    DEBIAN_FRONTEND=noninteractive apt-get install -y \
        software-properties-common \
        ca-certificates \
        apt-transport-https \
        lsb-release \
        gnupg2 \
        curl \
        wget \
        unzip \
        zip \
        git \
        nginx \
        supervisor \
        certbot \
        python3-certbot-nginx \
        build-essential \
        imagemagick \
        ffmpeg
}

install_php() {
    log "Installing PHP ${PHP_VERSION} and extensions"
    add-apt-repository -y ppa:ondrej/php
    apt-get update

    DEBIAN_FRONTEND=noninteractive apt-get install -y \
        "php${PHP_VERSION}" \
        "php${PHP_VERSION}-fpm" \
        "php${PHP_VERSION}-cli" \
        "php${PHP_VERSION}-common" \
        "php${PHP_VERSION}-mysql" \
        "php${PHP_VERSION}-sqlite3" \
        "php${PHP_VERSION}-mbstring" \
        "php${PHP_VERSION}-xml" \
        "php${PHP_VERSION}-curl" \
        "php${PHP_VERSION}-zip" \
        "php${PHP_VERSION}-bcmath" \
        "php${PHP_VERSION}-intl" \
        "php${PHP_VERSION}-gd" \
        "php${PHP_VERSION}-soap" \
        "php${PHP_VERSION}-redis" \
        "php${PHP_VERSION}-imagick"
}

install_composer() {
    if command -v composer >/dev/null 2>&1; then
        log "Composer already installed"
        return
    fi

    log "Installing Composer"
    curl -fsSL https://getcomposer.org/installer -o /tmp/composer-setup.php
    php /tmp/composer-setup.php --install-dir=/usr/local/bin --filename=composer
    rm -f /tmp/composer-setup.php
}

install_node() {
    log "Installing latest Node.js from NodeSource"
    curl -fsSL "$NODE_SETUP_URL" | bash -
    DEBIAN_FRONTEND=noninteractive apt-get install -y nodejs
    npm install -g npm@latest
}

install_mysql() {
    if [[ "$INSTALL_MYSQL" != "1" ]]; then
        log "Skipping MySQL installation"
        return
    fi

    log "Installing MySQL server"
    DEBIAN_FRONTEND=noninteractive apt-get install -y mysql-server
    systemctl enable mysql
    systemctl restart mysql

    log "Creating MySQL central and tenant template databases"
    mysql -e "CREATE DATABASE IF NOT EXISTS \`${CENTRAL_DB_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    mysql -e "CREATE DATABASE IF NOT EXISTS \`${TENANT_DB_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    mysql -e "CREATE USER IF NOT EXISTS '${CENTRAL_DB_USERNAME}'@'localhost' IDENTIFIED BY '${CENTRAL_DB_PASSWORD}';"
    mysql -e "CREATE USER IF NOT EXISTS '${TENANT_DB_USERNAME}'@'localhost' IDENTIFIED BY '${TENANT_DB_PASSWORD}';"
    mysql -e "GRANT ALL PRIVILEGES ON \`${CENTRAL_DB_DATABASE}\`.* TO '${CENTRAL_DB_USERNAME}'@'localhost';"
    mysql -e "GRANT ALL PRIVILEGES ON \`${TENANT_DB_DATABASE}\`.* TO '${TENANT_DB_USERNAME}'@'localhost'; FLUSH PRIVILEGES;"
}

install_redis() {
    if [[ "$INSTALL_REDIS" != "1" ]]; then
        log "Skipping Redis installation"
        return
    fi

    log "Installing Redis server"
    DEBIAN_FRONTEND=noninteractive apt-get install -y redis-server
    systemctl enable redis-server
    systemctl restart redis-server
}

write_php_overrides() {
    log "Writing PHP-FPM overrides"
    mkdir -p "$SUPERVISOR_TMP_DIR"

    cat > "/etc/php/${PHP_VERSION}/fpm/conf.d/99-school-mgmt.ini" <<'EOF'
upload_max_filesize = 64M
post_max_size = 64M
memory_limit = 512M
max_execution_time = 120
date.timezone = Asia/Kolkata
opcache.enable = 1
opcache.enable_cli = 1
opcache.memory_consumption = 256
opcache.interned_strings_buffer = 16
opcache.max_accelerated_files = 20000
realpath_cache_size = 4096K
realpath_cache_ttl = 600
EOF

    systemctl enable "php${PHP_VERSION}-fpm"
    systemctl restart "php${PHP_VERSION}-fpm"
}

prepare_app_env() {
    log "Preparing Laravel environment file"

    if [[ ! -f "$APP_ENV_FILE" && -f "$APP_PATH/.env.example" ]]; then
        cp "$APP_PATH/.env.example" "$APP_ENV_FILE"
    fi

    if [[ ! -f "$APP_ENV_FILE" ]]; then
        echo "No .env or .env.example found at $APP_PATH"
        exit 1
    fi

    set_env_value "APP_ENV" "production"
    set_env_value "APP_DEBUG" "false"
    set_env_value "APP_URL" "https://${DOMAIN}"
    set_env_value "DB_CONNECTION" "central"
    set_env_value "TENANCY_CENTRAL_CONNECTION" "central"
    set_env_value "TENANCY_TENANT_TEMPLATE_CONNECTION" "mysql"

    if [[ "$INSTALL_MYSQL" == "1" ]]; then
        set_env_value "CENTRAL_DB_HOST" "${CENTRAL_DB_HOST}"
        set_env_value "CENTRAL_DB_PORT" "${CENTRAL_DB_PORT}"
        set_env_value "CENTRAL_DB_DATABASE" "${CENTRAL_DB_DATABASE}"
        set_env_value "CENTRAL_DB_USERNAME" "${CENTRAL_DB_USERNAME}"
        set_env_value "CENTRAL_DB_PASSWORD" "${CENTRAL_DB_PASSWORD}"
        set_env_value "TENANT_DB_HOST" "${TENANT_DB_HOST}"
        set_env_value "TENANT_DB_PORT" "${TENANT_DB_PORT}"
        set_env_value "TENANT_DB_DATABASE" "${TENANT_DB_DATABASE}"
        set_env_value "TENANT_DB_USERNAME" "${TENANT_DB_USERNAME}"
        set_env_value "TENANT_DB_PASSWORD" "${TENANT_DB_PASSWORD}"
    fi

    if [[ "$INSTALL_REDIS" == "1" ]]; then
        set_env_value "CACHE_STORE" "redis"
        set_env_value "QUEUE_CONNECTION" "redis"
        set_env_value "SESSION_DRIVER" "redis"
        set_env_value "REDIS_HOST" "127.0.0.1"
        set_env_value "REDIS_PASSWORD" "null"
        set_env_value "REDIS_PORT" "6379"
    fi

    if ! grep -q '^REVERB_APP_HOST=' "$APP_ENV_FILE"; then
        cat >> "$APP_ENV_FILE" <<EOF

REVERB_HOST=${DOMAIN}
REVERB_PORT=8080
REVERB_SCHEME=http
REVERB_APP_HOST=127.0.0.1
REVERB_APP_PORT=8080
EOF
    fi

    set_env_value "BROADCAST_CONNECTION" "reverb"

    chown "$APP_USER:$APP_GROUP" "$APP_ENV_FILE"
    chmod 640 "$APP_ENV_FILE"
}

install_php_dependencies() {
    log "Installing Composer dependencies"
    sudo -u "$APP_USER" composer install \
        --working-dir="$APP_PATH" \
        --no-dev \
        --prefer-dist \
        --optimize-autoloader \
        --no-interaction
}

install_node_dependencies() {
    log "Installing Node.js dependencies and building assets"
    sudo -u "$APP_USER" npm --prefix "$APP_PATH" install
    sudo -u "$APP_USER" npm --prefix "$APP_PATH" run build
}

prepare_laravel() {
    log "Preparing writable directories"
    mkdir -p "$APP_PATH/storage/framework/cache" "$APP_PATH/storage/framework/sessions" "$APP_PATH/storage/framework/views" "$APP_PATH/storage/logs" "$APP_PATH/bootstrap/cache"
    chown -R "$APP_USER:$APP_GROUP" "$APP_PATH"
    find "$APP_PATH/storage" -type d -exec chmod 775 {} \;
    find "$APP_PATH/bootstrap/cache" -type d -exec chmod 775 {} \;

    if ! grep -q '^APP_KEY=base64:' "$APP_ENV_FILE"; then
        log "Generating Laravel APP_KEY"
        sudo -u "$APP_USER" php "$APP_PATH/artisan" key:generate --force
    fi

    if [[ "$RUN_MIGRATIONS" == "1" ]]; then
        log "Running database migrations"
        sudo -u "$APP_USER" php "$APP_PATH/artisan" migrate --force
    else
        log "Skipping migrations because RUN_MIGRATIONS=${RUN_MIGRATIONS}"
    fi

    log "Caching Laravel config, routes, and views"
    sudo -u "$APP_USER" php "$APP_PATH/artisan" config:cache
    sudo -u "$APP_USER" php "$APP_PATH/artisan" route:cache
    sudo -u "$APP_USER" php "$APP_PATH/artisan" view:cache
}

write_systemd_services() {
    log "Creating systemd services for queue worker and Reverb"

    cat > "/etc/systemd/system/${QUEUE_SERVICE_NAME}.service" <<EOF
[Unit]
Description=Laravel Queue Worker
After=network.target redis-server.service mysql.service

[Service]
User=${APP_USER}
Group=${APP_GROUP}
Restart=always
RestartSec=5
WorkingDirectory=${APP_PATH}
ExecStart=/usr/bin/php ${APP_PATH}/artisan queue:work --sleep=1 --tries=1 --timeout=0

[Install]
WantedBy=multi-user.target
EOF

    cat > "/etc/systemd/system/${REVERB_SERVICE_NAME}.service" <<EOF
[Unit]
Description=Laravel Reverb Server
After=network.target

[Service]
User=${APP_USER}
Group=${APP_GROUP}
Restart=always
RestartSec=5
WorkingDirectory=${APP_PATH}
ExecStart=/usr/bin/php ${APP_PATH}/artisan reverb:start --host=127.0.0.1 --port=8080

[Install]
WantedBy=multi-user.target
EOF

    systemctl daemon-reload
    systemctl enable "${QUEUE_SERVICE_NAME}"
    systemctl enable "${REVERB_SERVICE_NAME}"
    systemctl restart "${QUEUE_SERVICE_NAME}"
    systemctl restart "${REVERB_SERVICE_NAME}"
}

write_nginx_config() {
    log "Creating Nginx site for ${DOMAIN}"

    cat > "$NGINX_SITE_PATH" <<EOF
server {
    listen 80;
    server_name ${DOMAIN};

    root ${APP_PATH}/public;
    index index.php index.html;

    client_max_body_size 64M;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location = /favicon.ico {
        access_log off;
        log_not_found off;
    }

    location = /robots.txt {
        access_log off;
        log_not_found off;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php${PHP_VERSION}-fpm.sock;
        fastcgi_param SCRIPT_FILENAME \$realpath_root\$fastcgi_script_name;
    }

    location /app {
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header Scheme \$scheme;
        proxy_set_header SERVER_PORT \$server_port;
        proxy_set_header REMOTE_ADDR \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_pass http://127.0.0.1:8080;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
EOF

    ln -sf "$NGINX_SITE_PATH" "/etc/nginx/sites-enabled/${DOMAIN}.conf"
    rm -f /etc/nginx/sites-enabled/default
    nginx -t
    systemctl enable nginx
    systemctl reload nginx
}

setup_ssl() {
    if [[ "$ENABLE_SSL" != "1" ]]; then
        log "Skipping SSL setup because ENABLE_SSL=${ENABLE_SSL}"
        return
    fi

    log "Requesting Let's Encrypt certificate"
    certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "admin@${DOMAIN}"
}

print_summary() {
    cat <<EOF

Bootstrap complete.

App path: ${APP_PATH}
Domain: ${DOMAIN}
PHP: ${PHP_VERSION}
Node: $(node -v)
NPM: $(npm -v)
Composer: $(composer --version | head -n 1)

Useful commands:
  systemctl status nginx
  systemctl status php${PHP_VERSION}-fpm
  systemctl status ${QUEUE_SERVICE_NAME}
  systemctl status ${REVERB_SERVICE_NAME}
  journalctl -u ${QUEUE_SERVICE_NAME} -f
  journalctl -u ${REVERB_SERVICE_NAME} -f

Before going live, review:
  ${APP_ENV_FILE}
  ${NGINX_SITE_PATH}

EOF
}

main() {
    require_app_path
    install_base_packages
    install_php
    install_composer
    install_node
    install_mysql
    install_redis
    write_php_overrides
    prepare_app_env
    install_php_dependencies
    install_node_dependencies
    prepare_laravel
    write_systemd_services
    write_nginx_config
    setup_ssl
    print_summary
}

main "$@"
