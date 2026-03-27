import BlogDashboard from '@/Components/Blogs/BlogDashboard';
import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

export default function AdminBlogIndex(props: any) {
    return (
        <BlogDashboard
            {...props}
            heading="Platform blogs"
            description="Manage the super admin blog stack with post publishing, taxonomy, and comment moderation."
        />
    );
}

AdminBlogIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Blogs">{page}</AdminLayout>
);
