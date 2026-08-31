import StaffForm, { withTenantLayout } from '@/Components/Staff/StaffForm';
import React from 'react';

export default function StaffEdit(props: any) {
    return (
        <StaffForm
            title="Edit staff member"
            description="Update staff information and manage the linked tenant login account."
            staff={props.staff}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            posts={props.posts}
            method="patch"
        />
    );
}

StaffEdit.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Edit Staff');
