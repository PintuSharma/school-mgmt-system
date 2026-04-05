import StudentForm, {
    withTenantLayout,
} from '@/Components/Students/StudentForm';
import React from 'react';

export default function StudentEdit(props: any) {
    return (
        <StudentForm
            title="Edit student"
            description="Update student information and keep it aligned with the import spreadsheet fields."
            student={props.student}
            classOptions={props.class_options}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            method="patch"
        />
    );
}

StudentEdit.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Edit Student');
