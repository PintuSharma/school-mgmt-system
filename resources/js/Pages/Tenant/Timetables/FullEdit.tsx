import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';
import TimetableCreate from '@/Pages/Tenant/Timetables/Create';

export default function FullEdit(
    props: React.ComponentProps<typeof TimetableCreate>,
) {
    return <TimetableCreate {...props} />;
}

FullEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Full Timetable Edit">{page}</TenantLayout>
);
