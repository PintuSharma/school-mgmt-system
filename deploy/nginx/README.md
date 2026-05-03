# Nginx vhosts (local)

This folder contains Nginx server blocks for running this Laravel app locally on:

- `ggsssmandar.online`
- `ggsskoliwas.test`

For the full end-to-end school provisioning flow, including admin-side tenant creation and school login details, see:

- [deploy/NEW_SCHOOL_SETUP.md](/var/www/html/school-mgmt-system/deploy/NEW_SCHOOL_SETUP.md)

## Install (Ubuntu/Debian)

1) Copy configs:

```bash
sudo cp deploy/nginx/ggsssmandar.online.conf /etc/nginx/sites-available/ggsssmandar.online
sudo cp deploy/nginx/ggsskoliwas.test.conf /etc/nginx/sites-available/ggsskoliwas.test
```

2) Enable sites:

```bash
sudo ln -sf /etc/nginx/sites-available/ggsssmandar.online /etc/nginx/sites-enabled/ggsssmandar.online
sudo ln -sf /etc/nginx/sites-available/ggsskoliwas.test /etc/nginx/sites-enabled/ggsskoliwas.test
```

3) Add hosts entries:

```bash
echo "127.0.0.1 ggsssmandar.online ggsskoliwas.test" | sudo tee -a /etc/hosts
```

4) Test + reload Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx || sudo service nginx reload
```

## Notes

- The vhosts use `root /var/www/html/school-mgmt-system/public`.
- PHP-FPM socket is set to `unix:/run/php/php8.4-fpm.sock`. Adjust if your system uses a different version/path.
