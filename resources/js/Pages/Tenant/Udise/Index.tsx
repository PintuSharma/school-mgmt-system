import TenantLayout from '@/Layouts/TenantLayout';
import UdiseIndexPage from '@/Pages/Udise/IndexPage';
import React from 'react';

export default function TenantUdiseIndex(props: React.ComponentProps<typeof UdiseIndexPage>) {
    return <UdiseIndexPage {...props} />;
}

TenantUdiseIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="UDISE">{page}</TenantLayout>
);
