import BlogPostForm from '@/Components/Blogs/BlogPostForm';
import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

export default function AdminBlogCreate(props: any) {
    return (
        <BlogPostForm
            title="Create platform blog post"
            description="Publish announcements, platform updates, onboarding guides, and marketing content for the super admin side."
            post={props.post}
            categories={props.categories}
            tags={props.tags}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

AdminBlogCreate.layout = (page: React.ReactNode) => (
    <AdminLayout title="Create Blog">{page}</AdminLayout>
);
