import { Link, router } from '@inertiajs/react';
import {
    BookText,
    CheckCircle2,
    ExternalLink,
    FilePenLine,
    MessageSquare,
    Pencil,
    Plus,
    Trash2,
    XCircle,
} from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import type {DataTableColumn} from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type PostRow = {
    id: number;
    title: string;
    slug: string;
    status: string;
    visibility: string;
    category: string;
    author: string;
    is_featured: boolean;
    allow_comments: boolean;
    published_at: string;
    reading_time_minutes: number;
    comments_count: number;
    tags: string[];
    view_url: string | null;
    edit_url: string;
    delete_url: string;
};

type CommentRow = {
    id: number;
    author_name: string;
    author_email: string;
    body: string;
    status: string;
    post_title: string;
    created_at: string;
    approve_url: string;
    reject_url: string;
    delete_url: string;
};

type Props = {
    posts: PostRow[];
    comments: CommentRow[];
    stats: {
        total_posts: number;
        published_posts: number;
        draft_posts: number;
        pending_comments: number;
    };
    routes: {
        create: string;
        categories: string;
        tags: string;
    };
};

export default function TenantBlogIndex({
    posts,
    comments,
    stats,
    routes,
}: Props) {
    const [activeTab, setActiveTab] = React.useState<'posts' | 'comments'>(
        'posts',
    );

    const handleDeletePost = (post: PostRow) => {
        if (!window.confirm(`Delete blog post "${post.title}"?`)) {
            return;
        }

        router.delete(post.delete_url, { preserveScroll: true });
    };

    const postColumns: DataTableColumn<PostRow>[] = [
        {
            label: 'Title',
            key: 'title',
            render: (post) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {post.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                        /{post.slug} • {post.reading_time_minutes} min read
                    </div>
                </div>
            ),
        },
        {
            label: 'Category',
            key: 'category',
            filterType: 'select',
        },
        {
            label: 'Status',
            key: 'status',
            filterType: 'select',
            render: (post) => (
                <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        post.status === 'published'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                    }`}
                >
                    {post.status}
                </span>
            ),
        },
        {
            label: 'Visibility',
            key: 'visibility',
            filterType: 'select',
        },
        {
            label: 'Tags',
            key: 'tags',
            sortValue: (post) => post.tags.join(', '),
            render: (post) =>
                post.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                        {post.tags.map((tag) => (
                            <span
                                key={tag}
                                className="rounded-md bg-[var(--dashboard-chip)] px-2 py-0.5 text-[11px] font-medium text-[var(--dashboard-heading)]"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                ) : (
                    <span className="text-xs text-[var(--dashboard-muted)]">
                        No tags
                    </span>
                ),
        },
        { label: 'Published', key: 'published_at' },
        {
            label: 'Actions',
            key: 'actions',
            orderable: false,
            searchable: false,
            render: (post) => (
                <div className="flex flex-nowrap items-center gap-1.5">
                    {post.view_url ? (
                        <a
                            href={post.view_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center !rounded-xl border border-emerald-200 bg-emerald-50 !px-2.5 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-emerald-700 !no-underline transition hover:bg-emerald-100"
                        >
                            <ExternalLink className="mr-1 size-3.5" />
                            <span>View</span>
                        </a>
                    ) : null}
                    <Link
                        href={post.edit_url}
                        className="inline-flex items-center !rounded-xl border border-sky-200 bg-sky-50 !px-2.5 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-sky-700 !no-underline transition hover:bg-sky-100"
                    >
                        <Pencil className="mr-1 size-3.5" />
                        <span>Edit</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => handleDeletePost(post)}
                        className="inline-flex items-center !rounded-xl border border-rose-200 bg-rose-50 !px-2.5 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-rose-700 transition hover:bg-rose-100"
                    >
                        <Trash2 className="mr-1 size-3.5" />
                        <span>Delete</span>
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={BookText}
                    label="Total posts"
                    value={String(stats.total_posts)}
                />
                <StatCard
                    icon={CheckCircle2}
                    label="Published"
                    value={String(stats.published_posts)}
                    tone="emerald"
                />
                <StatCard
                    icon={FilePenLine}
                    label="Drafts"
                    value={String(stats.draft_posts)}
                    tone="amber"
                />
                <StatCard
                    icon={MessageSquare}
                    label="Pending comments"
                    value={String(stats.pending_comments)}
                    tone="violet"
                />
            </section>

            <section className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] pb-3">
                    <div className="inline-flex gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-1">
                        <button
                            type="button"
                            onClick={() => setActiveTab('posts')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeTab === 'posts'
                                    ? 'bg-violet-600 text-white shadow-sm'
                                    : 'text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)]'
                            }`}
                        >
                            Blog Posts ({posts.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('comments')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeTab === 'comments'
                                    ? 'bg-violet-600 text-white shadow-sm'
                                    : 'text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)]'
                            }`}
                        >
                            Comments ({comments.length})
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={routes.categories}
                            className="inline-flex items-center rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline hover:opacity-90"
                        >
                            Categories
                        </Link>
                        <Link
                            href={routes.tags}
                            className="inline-flex items-center rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline hover:opacity-90"
                        >
                            Tags
                        </Link>
                        <Link
                            href={routes.create}
                            className="inline-flex items-center rounded-xl bg-[var(--dashboard-button)] px-4 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-md"
                        >
                            <Plus className="mr-1.5 size-3.5" />
                            Create blog post
                        </Link>
                    </div>
                </div>

                {activeTab === 'posts' ? (
                    <DataTable<PostRow>
                        columns={postColumns}
                        rows={posts}
                        defaultPageLength={10}
                    />
                ) : comments.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-8 text-center text-xs text-[var(--dashboard-muted)]">
                        No comments found.
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {comments.map((comment) => (
                            <div
                                key={comment.id}
                                className="flex flex-col gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/30 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {comment.author_name}
                                        </span>
                                        <span className="text-xs text-[var(--dashboard-muted)]">
                                            {comment.author_email}
                                        </span>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                comment.status === 'approved'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : comment.status ===
                                                        'rejected'
                                                      ? 'bg-rose-100 text-rose-700'
                                                      : 'bg-amber-100 text-amber-700'
                                            }`}
                                        >
                                            {comment.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[var(--dashboard-heading)]">
                                        {comment.body}
                                    </p>
                                    <div className="text-[11px] text-[var(--dashboard-muted)]">
                                        On: {comment.post_title} •{' '}
                                        {comment.created_at}
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.post(
                                                comment.approve_url,
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                    >
                                        <CheckCircle2 className="mr-1 size-3.5" />
                                        Approve
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.post(
                                                comment.reject_url,
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                                    >
                                        <XCircle className="mr-1 size-3.5" />
                                        Reject
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(comment.delete_url, {
                                                preserveScroll: true,
                                            })
                                        }
                                        className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    tone = 'default',
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    tone?: 'default' | 'emerald' | 'amber' | 'violet';
}) {
    const iconWrap =
        tone === 'emerald'
            ? 'bg-emerald-100 text-emerald-700'
            : tone === 'amber'
              ? 'bg-amber-100 text-amber-700'
              : tone === 'violet'
                ? 'bg-violet-100 text-violet-700'
                : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]';

    return (
        <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm">
            <div className="flex items-center gap-3">
                <div className={`rounded-xl p-2.5 ${iconWrap}`}>
                    <Icon className="size-4" />
                </div>
                <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dashboard-muted)]">
                        {label}
                    </div>
                    <div className="mt-0.5 text-xl font-bold text-[var(--dashboard-heading)]">
                        {value}
                    </div>
                </div>
            </div>
        </div>
    );
}

TenantBlogIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Blogs">{page}</TenantLayout>
);
