import StaffForm, { withTenantLayout } from '@/Components/Staff/StaffForm';
import React from 'react';

export default function StaffCreate(props: any) {
    return (
        <StaffForm
            title="Create staff member"
            description="Add a new staff profile and optionally create tenant login credentials for that staff member."
            staff={props.staff}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            posts={props.posts}
        />
    );
}

StaffCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Staff');
