import React from 'react';
import PosterForm, { withTenantLayout } from '@/Components/Posters/PosterForm';

export default function PostersCreate(props: any) {
    return (
        <PosterForm
            title="Create poster"
            description="Build multilingual result, event, meeting, and achievement posters with school branding and downloadable output."
            poster={props.poster}
            templates={props.templates}
            templatesByCategory={props.templates_by_category}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

PostersCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Poster');
