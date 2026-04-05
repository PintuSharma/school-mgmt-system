import StudentForm, {
    withTenantLayout,
} from '@/Components/Students/StudentForm';
import React from 'react';

export default function StudentCreate(props: any) {
    return (
        <StudentForm
            title="Create student"
            description="Add a new student profile for this school tenant using the same details supported by the import sheet."
            student={props.student}
            classOptions={props.class_options}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

StudentCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Student');
