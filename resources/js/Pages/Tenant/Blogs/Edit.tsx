import BlogPostForm from '@/Components/Blogs/BlogPostForm';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

export default function TenantBlogEdit(props: any) {
    return (
        <BlogPostForm
            title="Edit school blog post"
            description="Keep the school website blog updated with the right status, tags, and metadata."
            post={props.post}
            categories={props.categories}
            tags={props.tags}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            method="patch"
        />
    );
}

TenantBlogEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Edit Blog">{page}</TenantLayout>
);
