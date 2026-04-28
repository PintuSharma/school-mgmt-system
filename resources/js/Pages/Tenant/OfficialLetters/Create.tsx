import React from 'react';
import OfficialLetterForm, { withTenantLayout } from '@/Components/OfficialLetters/OfficialLetterForm';

export default function OfficialLettersCreate(props: any) {
    return (
        <OfficialLetterForm
            title="Create official letter"
            description="Draft school notices, office orders, and appointment letters with reusable header/content/footer sections."
            letter={props.letter}
            templates={props.templates}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

OfficialLettersCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Official Letter');
