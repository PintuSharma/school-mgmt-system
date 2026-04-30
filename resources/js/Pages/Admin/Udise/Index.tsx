import AdminLayout from '@/Layouts/AdminLayout';
import UdiseIndexPage from '@/Pages/Udise/IndexPage';
import React from 'react';

export default function AdminUdiseIndex(props: React.ComponentProps<typeof UdiseIndexPage>) {
    return <UdiseIndexPage {...props} />;
}

AdminUdiseIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="UDISE" showHeaderBanner={false}>
        {page}
    </AdminLayout>
);
