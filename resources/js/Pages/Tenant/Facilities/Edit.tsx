import React from 'react';
import FacilityForm, {
    withTenantLayout,
} from '@/Components/Facilities/FacilityForm';

export default function FacilitiesEdit(props: any) {
    return (
        <FacilityForm
            title="Edit facility"
            description="Update this facility’s content, ordering, and public visibility."
            facility={props.facility}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            method="patch"
        />
    );
}

FacilitiesEdit.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Edit Facility');
