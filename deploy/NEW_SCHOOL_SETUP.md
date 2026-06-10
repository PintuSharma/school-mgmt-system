# New School Setup Guide

This project is a multi-domain school management system built with Laravel, Inertia, React, and Stancl Tenancy.

Each school is created as a tenant:

- the admin assigns a package/plan
- the tenant domain is registered
- a separate tenant database context is used for that school
- the public school website is served from that school domain

Examples already present in this repo:

- `ggsssmandar.online`
- `ggsskoliwas.test`

## What Happens When You Create a School

When a new school is created from the admin panel, the app:

1. Creates a new tenant record
2. Stores school website metadata like board, location, phone, slogan, and admissions note
3. Links the school domain
4. Creates an active subscription for the selected plan
5. Initializes tenancy for that school
6. Creates a default tenant admin user

Relevant code:

- [app/Http/Controllers/Admin/TenantController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Admin/TenantController.php)
- [routes/tenant.php](/var/www/html/school-mgmt-system/routes/tenant.php)
- [app/Http/Controllers/Tenant/PublicSiteController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Tenant/PublicSiteController.php)
- [app/Support/SchoolWebsiteData.php](/var/www/html/school-mgmt-system/app/Support/SchoolWebsiteData.php)

## Before You Start

Make sure these are ready:

- central database is configured in `.env`
- tenancy database configuration is working
- migrations have been run
- Nginx and PHP-FPM are installed for local domain-based testing
- `/etc/hosts` can be edited on your machine

Recommended first-time setup:

```bash
php artisan migrate
php artisan db:seed
npm install
npm run build
```

For production live dev mode on the server, keep the local build flow unchanged and set these env vars only on the server:

```bash
ENABLE_LIVE_DEV_MODE=true
LIVE_DEV_VITE_URL=http://44.209.101.43:5173
LIVE_DEV_VITE_HOST=0.0.0.0
LIVE_DEV_VITE_PORT=5173
```

Then run `npm run dev` on the server so Vite serves live assets with HMR.

Seeded central admin user:

- email: `admin@example.com`
- password: `password`

Source:

- [database/seeders/SuperAdminSeeder.php](/var/www/html/school-mgmt-system/database/seeders/SuperAdminSeeder.php)

## Step 1: Decide the New School Details

Prepare these values before provisioning:

- School name
- Slug
- Domain
- Plan/package
- Board
- Location
- Principal
- Phone
- Email
- Slogan
- Established year
- Overview
- Admission note

Example:

- School name: `ABC Public School`
- Slug: `abc-public-school`
- Domain: `abcschool.test`
- Plan: `Launch` or another active package

## Step 2: Create the Nginx Config

Copy an existing config from [deploy/nginx](/var/www/html/school-mgmt-system/deploy/nginx) and replace the domain.

Example config for `abcschool.test`:

```nginx
server {
    listen 80;
    server_name abcschool.test;

    root /var/www/html/school-mgmt-system/public;
    index index.php index.html index.htm;

    access_log /var/log/nginx/abcschool.test_access.log;
    error_log /var/log/nginx/abcschool.test_error.log;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.4-fpm.sock;
    }

    location ~ /\.ht {
        deny all;
    }
}
```

Install and enable it:

```bash
sudo cp deploy/nginx/abcschool.test.conf /etc/nginx/sites-available/abcschool.test
sudo ln -sf /etc/nginx/sites-available/abcschool.test /etc/nginx/sites-enabled/abcschool.test
sudo nginx -t
sudo systemctl reload nginx
```

If your PHP-FPM version differs, update the socket path.

Reference examples:

- [deploy/nginx/ggsssmandar.online.conf](/var/www/html/school-mgmt-system/deploy/nginx/ggsssmandar.online.conf)
- [deploy/nginx/ggsskoliwas.test.conf](/var/www/html/school-mgmt-system/deploy/nginx/ggsskoliwas.test.conf)

## Step 3: Add the Domain to Hosts

Map the school domain to localhost:

```bash
echo "127.0.0.1 abcschool.test" | sudo tee -a /etc/hosts
```

After this, the browser request host becomes `abcschool.test`, which is required for domain-based tenancy.

Important:

- `127.0.0.1:8001` opens the central app
- `abcschool.test` opens the school tenant website

## Step 4: Open the Central Admin

Open the central app in the browser, for example:

```text
http://127.0.0.1:8001
```

Then sign in with the central admin account.

The central root route is handled in:

- [routes/web.php](/var/www/html/school-mgmt-system/routes/web.php)

## Step 5: Create or Verify a Plan

Before creating a school, make sure a plan exists in the admin panel.

Plan management is handled in:

- [app/Http/Controllers/Admin/PlanController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Admin/PlanController.php)

If you already seeded the database, sample plans should already exist.

## Step 6: Create the New School From Admin

Go to the tenant creation page in the admin UI and fill the form.

UI files:

- [resources/js/Pages/Admin/Tenants/Index.tsx](/var/www/html/school-mgmt-system/resources/js/Pages/Admin/Tenants/Index.tsx)
- [resources/js/Pages/Admin/Tenants/Edit.tsx](/var/www/html/school-mgmt-system/resources/js/Pages/Admin/Tenants/Edit.tsx)

Fill these fields:

1. `School name`
2. `Slug`
3. `Domain`
4. `Plan`
5. `Board`
6. `Location`
7. `Principal`
8. `Phone`
9. `Email`
10. `Slogan`
11. `Established`
12. `School overview`
13. `Admission note`

Important domain rule:

- enter the host like `abcschool.test`
- do not rely on `127.0.0.1`

The backend normalizes the domain and stores it as a tenant domain.

## Step 7: What Credentials Get Created

When the school is created, a default tenant admin user is generated automatically:

- email: `admin@<school-domain>`
- password: `password`

Example:

- email: `admin@abcschool.test`
- password: `password`

This is created in:

- [app/Http/Controllers/Admin/TenantController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Admin/TenantController.php)

You should change the password after first login.

## Step 8: Open the School Website

After creation, visit:

```text
http://abcschool.test
```

That should open the tenant school website, including pages like:

- Home
- About Us
- Academics
- Admissions
- Facilities
- Blogs
- Contact

Public site controller:

- [app/Http/Controllers/Tenant/PublicSiteController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Tenant/PublicSiteController.php)

Frontend pages:

- [resources/js/pages/tenant-website](/var/www/html/school-mgmt-system/resources/js/pages/tenant-website)

## Step 9: Open the School Login

Visit:

```text
http://abcschool.test/login
```

Log in with:

- email: `admin@abcschool.test`
- password: `password`

Tenant-authenticated routes are defined in:

- [routes/tenant.php](/var/www/html/school-mgmt-system/routes/tenant.php)

## Quick Checklist

Use this checklist for every new school:

1. Add or confirm a plan exists
2. Create a new nginx config for the school domain
3. Add the domain to `/etc/hosts`
4. Reload nginx
5. Sign in to the central admin
6. Create the school tenant from the admin form
7. Visit the school domain
8. Log in as `admin@domain`
9. Change the default tenant password

## Troubleshooting

### School website does not open

Check:

- nginx site is enabled
- `/etc/hosts` contains the school domain
- the browser is visiting the school domain, not `127.0.0.1`

### Central homepage opens instead of school website

This means the request is hitting a central domain instead of a tenant domain.

Use:

- `http://abcschool.test`

Not:

- `http://127.0.0.1:8001`

### Tenant login fails

Check:

- the school was created successfully
- the tenant domain matches exactly
- you are using `admin@<domain>`

### Nginx config fails

Check:

- `root` points to `/var/www/html/school-mgmt-system/public`
- the PHP-FPM socket path is correct
- `sudo nginx -t` passes before reload

### Tenant data looks generic

Edit the school in the admin panel and update:

- slogan
- overview
- admissions note
- board
- location
- principal
- contact details

These values feed the public school website content.

## Example End-to-End

Example school:

- School name: `ABC Public School`
- Slug: `abc-public-school`
- Domain: `abcschool.test`
- Plan: `launch`

Flow:

1. Create `deploy/nginx/abcschool.test.conf`
2. Add `127.0.0.1 abcschool.test` to `/etc/hosts`
3. Reload nginx
4. Log in to `http://127.0.0.1:8001`
5. Create the school tenant from admin
6. Open `http://abcschool.test`
7. Log in at `http://abcschool.test/login`

## Related Files

- [deploy/nginx/README.md](/var/www/html/school-mgmt-system/deploy/nginx/README.md)
- [routes/web.php](/var/www/html/school-mgmt-system/routes/web.php)
- [routes/tenant.php](/var/www/html/school-mgmt-system/routes/tenant.php)
- [app/Http/Controllers/Admin/TenantController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Admin/TenantController.php)
- [app/Http/Controllers/Tenant/PublicSiteController.php](/var/www/html/school-mgmt-system/app/Http/Controllers/Tenant/PublicSiteController.php)
- [resources/js/Pages/Admin/Tenants/Index.tsx](/var/www/html/school-mgmt-system/resources/js/Pages/Admin/Tenants/Index.tsx)
- [resources/js/Pages/Admin/Tenants/Edit.tsx](/var/www/html/school-mgmt-system/resources/js/Pages/Admin/Tenants/Edit.tsx)
