import ClassForm, { withTenantLayout } from '@/Components/Classes/ClassForm';
import React from 'react';

export default function ClassCreate(props: any) {
    return (
        <ClassForm
            title="Create class"
            description="Add one standard class-section pair for this school using classes 1 to 12 and sections A or B."
            schoolClass={props.school_class}
            classNameOptions={props.class_name_options}
            sectionOptions={props.section_options}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

ClassCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Class');
