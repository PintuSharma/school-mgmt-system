import ClassForm, { withTenantLayout } from '@/Components/Classes/ClassForm';
import React from 'react';

export default function ClassCreate(props: any) {
    return (
        <ClassForm
            title="Create class"
            description="Add a class for this school. New classes use sections A and B by default, and you can add more sections by entering them as a comma-separated list."
            schoolClass={props.school_class}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

ClassCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Class');
