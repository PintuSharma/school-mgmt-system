import BlogPostForm from '@/Components/Blogs/BlogPostForm';
import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

export default function AdminBlogEdit(props: any) {
    return (
        <BlogPostForm
            title="Edit platform blog post"
            description="Update publishing details, metadata, visibility, and blog content."
            post={props.post}
            categories={props.categories}
            tags={props.tags}
            submitUrl={props.submit_url}
            indexUrl={props.index_url}
            method="patch"
        />
    );
}

AdminBlogEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Edit Blog">{page}</AdminLayout>
);
