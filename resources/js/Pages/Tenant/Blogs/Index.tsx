import BlogDashboard from '@/Components/Blogs/BlogDashboard';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

export default function TenantBlogIndex(props: any) {
    return (
        <BlogDashboard
            {...props}
            heading="School blogs"
            description="Create a separate blog for this school with its own posts, categories, tags, and moderated comments."
        />
    );
}

TenantBlogIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Blogs">{page}</TenantLayout>
);
