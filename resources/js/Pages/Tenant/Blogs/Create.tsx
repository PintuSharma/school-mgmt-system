import BlogPostForm from '@/Components/Blogs/BlogPostForm';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

export default function TenantBlogCreate(props: any) {
    return (
        <BlogPostForm
            title="Create school blog post"
            description="Write public articles, campus announcements, and parent updates for this school domain."
            post={props.post}
            categories={props.categories}
            tags={props.tags}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
        />
    );
}

TenantBlogCreate.layout = (page: React.ReactNode) => (
    <TenantLayout title="Create Blog">{page}</TenantLayout>
);
