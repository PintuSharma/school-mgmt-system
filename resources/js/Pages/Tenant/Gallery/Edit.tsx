import React from 'react';
import GalleryEventForm, {
    withTenantLayout,
} from '@/Components/Gallery/GalleryEventForm';

export default function GalleryEdit(props: any) {
    return (
        <GalleryEventForm
            title="Edit gallery event"
            description="Update media, description, visibility, and engagement settings for this school event."
            event={props.event}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            method="patch"
        />
    );
}

GalleryEdit.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Edit Gallery Event');
