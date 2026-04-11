import React from 'react';
import GalleryEventForm, {
    withTenantLayout,
} from '@/Components/Gallery/GalleryEventForm';

export default function GalleryCreate(props: any) {
    return (
        <GalleryEventForm
            title="Create gallery event"
            description="Upload school photos and videos with the event story so visitors can explore them on the public gallery page."
            event={props.event}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

GalleryCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Gallery Event');
