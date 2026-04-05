import ClassForm, { withTenantLayout } from '@/Components/Classes/ClassForm';
import React from 'react';

export default function ClassCreate(props: any) {
    return (
        <ClassForm
            title="Create class"
            description="Add a class and optional section for this school. Use sections only when the school needs them."
            schoolClass={props.school_class}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

ClassCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Class');
