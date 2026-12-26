import { Link, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import type { DataTableColumn } from '@/Components/DataTable';
import InputError from '@/components/input-error';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AdminLayout from '@/Layouts/AdminLayout';

type CategoryRow = {
    id: number;
    name: string;
    name_en: string;
    name_hi: string;
    slug: string;
    description: string | null;
    description_en: string;
    description_hi: string;
    is_active: boolean;
    sort_order: number;
    posts_count: number;
    update_url: string;
    delete_url: string;
};

type Props = {
    categories: CategoryRow[];
    routes: {
        store: string;
        blogs: string;
        tags: string;
    };
};

const inputClassName =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function AdminBlogCategories({ categories, routes }: Props) {
    const [editingCategory, setEditingCategory] =
        React.useState<CategoryRow | null>(null);

    const createForm = useForm({
        name_en: '',
        name_hi: '',
        slug: '',
        description_en: '',
        description_hi: '',
        is_active: true,
        sort_order: 0,
    });

    const editForm = useForm({
        name_en: '',
        name_hi: '',
        slug: '',
        description_en: '',
        description_hi: '',
        is_active: true,
        sort_order: 0,
    });

    const openEdit = (category: CategoryRow) => {
        setEditingCategory(category);
        editForm.setData({
            name_en: category.name_en ?? '',
            name_hi: category.name_hi ?? '',
            slug: category.slug ?? '',
            description_en: category.description_en ?? '',
            description_hi: category.description_hi ?? '',
            is_active: Boolean(category.is_active),
            sort_order: Number(category.sort_order ?? 0),
        });
    };

    const handleDelete = (category: CategoryRow) => {
        if (!window.confirm(`Delete category "${category.name}"?`)) {
            return;
        }

        router.delete(category.delete_url, { preserveScroll: true });
    };

    const columns: DataTableColumn<CategoryRow>[] = [
        {
            label: 'Name',
            key: 'name',
            render: (category) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {category.name_en}
                    </div>
                    {category.name_hi ? (
                        <div className="text-xs text-[var(--dashboard-muted)]">
                            {category.name_hi}
                        </div>
                    ) : null}
                </div>
            ),
        },
        { label: 'Slug', key: 'slug' },
        { label: 'Posts', key: 'posts_count' },
        { label: 'Order', key: 'sort_order' },
        {
            label: 'Status',
            key: 'is_active',
            sortValue: (c) => (c.is_active ? 'Active' : 'Inactive'),
            render: (category) => (
                <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        category.is_active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                    }`}
                >
                    {category.is_active ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            label: 'Actions',
            key: 'actions',
            orderable: false,
            searchable: false,
            render: (category) => (
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="inline-flex items-center rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                    >
                        <Pencil className="mr-1 size-3.5" />
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                        <Trash2 className="mr-1 size-3.5" />
                        Delete
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="grid gap-4 xl:grid-cols-[360px_1fr] xl:items-start">
            <section className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm">
                <div className="mb-3 border-b border-[var(--dashboard-line)] pb-2.5">
                    <h2 className="text-sm font-semibold text-[var(--dashboard-heading)]">
                        Create Category
                    </h2>
                    <p className="text-xs text-[var(--dashboard-muted)]">
                        Add a bilingual category for school blog posts.
                    </p>
                </div>
                <form
                    className="space-y-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        createForm.post(routes.store, {
                            preserveScroll: true,
                            onSuccess: () => createForm.reset(),
                        });
                    }}
                >
                    <Field
                        label="Name (English)"
                        error={createForm.errors.name_en}
                    >
                        <input
                            className={inputClassName}
                            value={createForm.data.name_en}
                            onChange={(e) =>
                                createForm.setData('name_en', e.target.value)
                            }
                            placeholder="e.g. Academic News"
                        />
                    </Field>
                    <Field
                        label="Name (Hindi)"
                        error={createForm.errors.name_hi}
                    >
                        <input
                            className={inputClassName}
                            value={createForm.data.name_hi}
                            onChange={(e) =>
                                createForm.setData('name_hi', e.target.value)
                            }
                            placeholder="e.g. शैक्षणिक समाचार"
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-2.5">
                        <Field label="Slug" error={createForm.errors.slug}>
                            <input
                                className={inputClassName}
                                value={createForm.data.slug}
                                onChange={(e) =>
                                    createForm.setData('slug', e.target.value)
                                }
                                placeholder="auto-generated"
                            />
                        </Field>
                        <Field
                            label="Sort order"
                            error={createForm.errors.sort_order}
                        >
                            <input
                                className={inputClassName}
                                type="number"
                                value={createForm.data.sort_order}
                                onChange={(e) =>
                                    createForm.setData(
                                        'sort_order',
                                        Number(e.target.value) || 0,
                                    )
                                }
                            />
                        </Field>
                    </div>
                    <Field
                        label="Description (English)"
                        error={createForm.errors.description_en}
                    >
                        <textarea
                            className={inputClassName}
                            rows={2}
                            value={createForm.data.description_en}
                            onChange={(e) =>
                                createForm.setData(
                                    'description_en',
                                    e.target.value,
                                )
                            }
                        />
                    </Field>
                    <Field
                        label="Description (Hindi)"
                        error={createForm.errors.description_hi}
                    >
                        <textarea
                            className={inputClassName}
                            rows={2}
                            value={createForm.data.description_hi}
                            onChange={(e) =>
                                createForm.setData(
                                    'description_hi',
                                    e.target.value,
                                )
                            }
                        />
                    </Field>
                    <label className="flex items-center gap-2 text-xs font-medium text-[var(--dashboard-heading)]">
                        <input
                            type="checkbox"
                            checked={createForm.data.is_active}
                            onChange={(e) =>
                                createForm.setData(
                                    'is_active',
                                    e.target.checked,
                                )
                            }
                        />
                        Active category
                    </label>
                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-[var(--dashboard-button)] px-4 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-sm disabled:opacity-60"
                    >
                        <Plus className="mr-1.5 size-3.5" />
                        {createForm.processing
                            ? 'Saving...'
                            : 'Create Category'}
                    </button>
                </form>
            </section>

            <section className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dashboard-line)] pb-3">
                    <div>
                        <h2 className="text-base font-semibold text-[var(--dashboard-heading)]">
                            Blog Categories ({categories.length})
                        </h2>
                        <p className="text-xs text-[var(--dashboard-muted)]">
                            Organize school blog posts by topic.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={routes.blogs}
                            className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Blog Posts
                        </Link>
                        <Link
                            href={routes.tags}
                            className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Tags
                        </Link>
                    </div>
                </div>

                <DataTable<CategoryRow>
                    columns={columns}
                    rows={categories}
                    defaultPageLength={10}
                />
            </section>

            <Dialog
                open={Boolean(editingCategory)}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingCategory(null);
                    }
                }}
            >
                <DialogContent className="max-w-lg rounded-2xl border border-[var(--dashboard-line)] bg-white p-5">
                    <DialogHeader>
                        <DialogTitle>Edit Category</DialogTitle>
                    </DialogHeader>
                    {editingCategory ? (
                        <form
                            className="mt-3 space-y-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                editForm.patch(editingCategory.update_url, {
                                    preserveScroll: true,
                                    onSuccess: () => setEditingCategory(null),
                                });
                            }}
                        >
                            <Field
                                label="Name (English)"
                                error={editForm.errors.name_en}
                            >
                                <input
                                    className={inputClassName}
                                    value={editForm.data.name_en}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'name_en',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Field>
                            <Field
                                label="Name (Hindi)"
                                error={editForm.errors.name_hi}
                            >
                                <input
                                    className={inputClassName}
                                    value={editForm.data.name_hi}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'name_hi',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Field>
                            <div className="grid grid-cols-2 gap-2.5">
                                <Field
                                    label="Slug"
                                    error={editForm.errors.slug}
                                >
                                    <input
                                        className={inputClassName}
                                        value={editForm.data.slug}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'slug',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field
                                    label="Sort order"
                                    error={editForm.errors.sort_order}
                                >
                                    <input
                                        className={inputClassName}
                                        type="number"
                                        value={editForm.data.sort_order}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'sort_order',
                                                Number(e.target.value) || 0,
                                            )
                                        }
                                    />
                                </Field>
                            </div>
                            <Field
                                label="Description (English)"
                                error={editForm.errors.description_en}
                            >
                                <textarea
                                    className={inputClassName}
                                    rows={2}
                                    value={editForm.data.description_en}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'description_en',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Field>
                            <Field
                                label="Description (Hindi)"
                                error={editForm.errors.description_hi}
                            >
                                <textarea
                                    className={inputClassName}
                                    rows={2}
                                    value={editForm.data.description_hi}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'description_hi',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Field>
                            <label className="flex items-center gap-2 text-xs font-medium text-[var(--dashboard-heading)]">
                                <input
                                    type="checkbox"
                                    checked={editForm.data.is_active}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'is_active',
                                            e.target.checked,
                                        )
                                    }
                                />
                                Active category
                            </label>
                            <DialogFooter className="pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingCategory(null)}
                                    className="rounded-xl border border-[var(--dashboard-line)] px-4 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-xl bg-[var(--dashboard-button)] px-4 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)]"
                                >
                                    {editForm.processing
                                        ? 'Updating...'
                                        : 'Save Changes'}
                                </button>
                            </DialogFooter>
                        </form>
                    ) : null}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            {children}
            <InputError className="mt-1" message={error} />
        </div>
    );
}

AdminBlogCategories.layout = (page: React.ReactNode) => (
    <AdminLayout title="Blog Categories">{page}</AdminLayout>
);
