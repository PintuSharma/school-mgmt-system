import React from 'react';
import OfficialLetterForm, { withTenantLayout } from '@/Components/OfficialLetters/OfficialLetterForm';

export default function OfficialLettersCreate(props: any) {
    return (
        <OfficialLetterForm
            title="Create official letter"
            description="Choose Hindi or English first, then draft school notices, office orders, and appointment letters with reusable sections."
            letter={props.letter}
            templates={props.templates}
            supportsKrutiFont={props.supports_kruti_font}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            templatesStoreUrl={props.templates_store_url}
        />
    );
}

OfficialLettersCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Official Letter');
