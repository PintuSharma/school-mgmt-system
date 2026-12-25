import React from 'react';
import OfficialLetterForm, { withTenantLayout } from '@/Components/OfficialLetters/OfficialLetterForm';

export default function OfficialLettersEdit(props: any) {
    return (
        <OfficialLetterForm
            title="Edit official letter"
            description="Refine the current letter, switch reusable templates, and keep the official structure aligned with school office work."
            letter={props.letter}
            templates={props.templates}
            supportsKrutiFont={props.supports_kruti_font}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            templatesStoreUrl={props.templates_store_url}
            method="patch"
        />
    );
}

OfficialLettersEdit.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Edit Official Letter');
