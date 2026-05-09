<?php

namespace App\Support;

use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class PermissionCatalog
{
    /**
     * @return list<string>
     */
    public static function centralPermissions(): array
    {
        return [
            'admin.dashboard.view',
            'admin.developer-editor.manage',
            'admin.tenants.view',
            'admin.tenants.manage',
            'admin.tenants.login',
            'admin.e-content.manage',
            'admin.plans.manage',
            'admin.blogs.manage',
            'admin.school-website-requests.manage',
            'admin.announcements.manage',
            'admin.communication-settings.manage',
            'admin.features.manage',
            'admin.testimonials.manage',
            'admin.payments.view',
            'admin.reports.view',
            'admin.chat.view',
            'admin.chat.send',
            'admin.previous-year-papers.manage',
        ];
    }

    /**
     * @return array<string, list<string>>
     */
    public static function centralRoles(): array
    {
        return [
            'super-admin' => self::centralPermissions(),
            'developer-admin' => [
                'admin.dashboard.view',
                'admin.developer-editor.manage',
            ],
            'support-admin' => [
                'admin.tenants.view',
                'admin.tenants.login',
                'admin.chat.view',
                'admin.chat.send',
            ],
        ];
    }

    /**
     * @return list<string>
     */
    public static function tenantPermissions(): array
    {
        return [
            'tenant.dashboard.view',
            'tenant.e-content.view',
            'tenant.e-content.manage',
            'tenant.website-settings.manage',
            'tenant.home-slider.manage',
            'tenant.facilities.view',
            'tenant.facilities.manage',
            'tenant.gallery.view',
            'tenant.gallery.manage',
            'tenant.blogs.manage',
            'tenant.students.view',
            'tenant.students.manage',
            'tenant.staff.view',
            'tenant.staff.manage',
            'tenant.classes.view',
            'tenant.classes.manage',
            'tenant.subjects.view',
            'tenant.subjects.manage',
            'tenant.attendance.view',
            'tenant.announcements.view',
            'tenant.announcements.manage',
            'tenant.fees.view',
            'tenant.fees.manage',
            'tenant.fees.pay',
            'tenant.exams.view',
            'tenant.marks.view',
            'tenant.marks.manage',
            'tenant.board-results.view',
            'tenant.board-results.manage',
            'tenant.final-exam-seating.view',
            'tenant.question-papers.view',
            'tenant.question-papers.manage',
            'tenant.previous-year-papers.view',
            'tenant.timetables.view',
            'tenant.timetables.manage',
            'tenant.posters.view',
            'tenant.posters.manage',
            'tenant.official-letters.view',
            'tenant.official-letters.manage',
        ];
    }

    /**
     * @return array<string, list<string>>
     */
    public static function tenantRoles(): array
    {
        return [
            'admin' => self::tenantPermissions(),
            'staff' => [
                'tenant.dashboard.view',
                'tenant.e-content.view',
                'tenant.facilities.view',
                'tenant.gallery.view',
                'tenant.students.view',
                'tenant.classes.view',
                'tenant.subjects.view',
                'tenant.attendance.view',
                'tenant.announcements.view',
                'tenant.fees.view',
                'tenant.fees.manage',
                'tenant.marks.view',
                'tenant.marks.manage',
                'tenant.board-results.view',
                'tenant.final-exam-seating.view',
                'tenant.question-papers.view',
                'tenant.question-papers.manage',
                'tenant.previous-year-papers.view',
                'tenant.timetables.view',
                'tenant.timetables.manage',
                'tenant.posters.view',
                'tenant.posters.manage',
                'tenant.official-letters.view',
                'tenant.official-letters.manage',
            ],
            'student' => [
                'tenant.dashboard.view',
                'tenant.e-content.view',
                'tenant.previous-year-papers.view',
                'tenant.fees.pay',
            ],
        ];
    }

    public static function seedGuard(string $guardName, array $roles): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $allPermissions = collect($roles)
            ->flatten()
            ->unique()
            ->values();

        foreach ($allPermissions as $permissionName) {
            Permission::findOrCreate($permissionName, $guardName);
        }

        foreach ($roles as $roleName => $permissionNames) {
            $role = Role::findOrCreate($roleName, $guardName);
            $role->syncPermissions($permissionNames);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
