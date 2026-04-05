import React from 'react';
import PosterForm, { withTenantLayout } from '@/Components/Posters/PosterForm';

export default function PostersEdit(props: any) {
    return (
        <PosterForm
            title="Edit poster"
            description="Refine content, replace images, and update the selected poster template before downloading."
            poster={props.poster}
            templates={props.templates}
            templatesByCategory={props.templates_by_category}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            method="patch"
        />
    );
}

PostersEdit.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Edit Poster');
