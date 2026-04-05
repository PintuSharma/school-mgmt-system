import React from 'react';
import FacilityForm, {
    withTenantLayout,
} from '@/Components/Facilities/FacilityForm';

export default function FacilitiesCreate(props: any) {
    return (
        <FacilityForm
            title="Create facility"
            description="Add a school facility and shape how it appears on the public-facing facilities page."
            facility={props.facility}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

FacilitiesCreate.layout = (page: React.ReactNode) =>
    withTenantLayout(page, 'Create Facility');
