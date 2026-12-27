import { Card } from '@/components/ui/card';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import type { SchoolGalleryMedia, SchoolWebsiteProps } from '@/types/school';
import { Link, router, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    Eye,
    Heart,
    MapPin,
    MessageCircle,
    Send,
    Share2,
} from 'lucide-react';
import React from 'react';

type Comment = {
    id: number;
    author_name: string;
    body: string;
    created_at: string | null;
};

type Props = SchoolWebsiteProps & {
    gallery_event: {
        title: string;
        excerpt: string | null;
        description: string;
        event_date: string | null;
        location: string | null;
        views_count: number;
        likes_count: number;
        shares_count: number;
        comments_count: number;
        media: SchoolGalleryMedia[];
        comments: Comment[];
        interaction_urls: {
            like: string;
            comment: string;
            share: string;
        };
        show_url: string;
    };
};

export default function TenantWebsiteGalleryShow(props: Props) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.GalleryShow;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteGalleryShowContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteGalleryShowContent(props: Props) {
    const { school, gallery_event: event } = props;
    const { language } = useWebsiteLanguage();
    const commentForm = useForm({
        author_name: '',
        author_email: '',
        body: '',
    });

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'Gallery Event',
                'गैलरी कार्यक्रम',
            )}
            title={event.title}
            intro={
                event.excerpt ??
                translateWebsiteText(
                    language,
                    'School memories shared through photos, videos, and public engagement.',
                    'फोटो, वीडियो और सार्वजनिक सहभागिता के साथ साझा की गई स्कूल यादें।',
                )
            }
        >
            <div className="space-y-8">
                <Card className="rounded-[30px] border-black/5 px-6 py-6 shadow-sm sm:px-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="max-w-3xl">
                            <Link
                                href={props.page.nav.find((item) => item.key === 'Gallery')?.href ?? '/gallery'}
                                className="text-sm font-semibold text-slate-500 no-underline"
                            >
                                Back to gallery
                            </Link>
                            <h1 className="mt-3 text-3xl font-semibold text-slate-950">
                                {event.title}
                            </h1>
                            <p className="mt-4 text-base leading-7 text-slate-600">
                                {event.description}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
                                <Meta icon={CalendarDays} value={event.event_date ?? 'Recent event'} />
                                {event.location && (
                                    <Meta icon={MapPin} value={event.location} />
                                )}
                            </div>
                        </div>

                        <div className="grid gap-3 sm:min-w-[240px]">
                            <ActionButton
                                label={`${event.likes_count} likes`}
                                icon={Heart}
                                onClick={() => {
                                    router.post(event.interaction_urls.like, {}, {
                                        preserveScroll: true,
                                        preserveState: true,
                                    });
                                }}
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                }}
                                className="text-white"
                            />
                            <ActionButton
                                label={`${event.shares_count} shares`}
                                icon={Share2}
                                onClick={() => {
                                    router.post(event.interaction_urls.share, {}, {
                                        preserveScroll: true,
                                        preserveState: true,
                                        onSuccess: async () => {
                                            if (navigator.share) {
                                                await navigator.share({
                                                    title: event.title,
                                                    text: event.excerpt ?? event.title,
                                                    url: window.location.href,
                                                }).catch(() => undefined);

                                                return;
                                            }

                                            await navigator.clipboard.writeText(window.location.href);
                                        },
                                    });
                                }}
                                className="border border-black/10 bg-white"
                            />
                            <div className="flex flex-wrap gap-3 text-sm text-slate-500">
                                <Badge icon={Eye} value={`${event.views_count} views`} />
                                <Badge icon={MessageCircle} value={`${event.comments_count} comments`} />
                            </div>
                        </div>
                    </div>
                </Card>

                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="grid gap-6">
                        {event.media.map((media) => (
                            <Card
                                key={media.id}
                                className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                            >
                                {media.media_type === 'video' ? (
                                    <video
                                        src={media.file_url}
                                        className="w-full"
                                        controls
                                    />
                                ) : (
                                    <img
                                        src={media.file_url}
                                        alt={event.title}
                                        className="w-full object-cover"
                                    />
                                )}
                            </Card>
                        ))}
                    </div>

                    <div className="space-y-6">
                        <Card className="rounded-[30px] border-black/5 px-6 py-6 shadow-sm">
                            <div className="text-sm font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                Leave a comment
                            </div>
                            <form
                                className="mt-5 space-y-4"
                                onSubmit={(formEvent) => {
                                    formEvent.preventDefault();
                                    commentForm.post(event.interaction_urls.comment, {
                                        preserveScroll: true,
                                        onSuccess: () =>
                                            commentForm.reset(
                                                'author_name',
                                                'author_email',
                                                'body',
                                            ),
                                    });
                                }}
                            >
                                <Field
                                    label="Your name"
                                    value={commentForm.data.author_name}
                                    onChange={(value) =>
                                        commentForm.setData(
                                            'author_name',
                                            value,
                                        )
                                    }
                                />
                                <Field
                                    label="Email"
                                    value={commentForm.data.author_email}
                                    onChange={(value) =>
                                        commentForm.setData(
                                            'author_email',
                                            value,
                                        )
                                    }
                                    type="email"
                                />
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Comment
                                    </label>
                                    <textarea
                                        className="block w-full rounded-[18px] border border-black/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                                        rows={5}
                                        value={commentForm.data.body}
                                        onChange={(inputEvent) =>
                                            commentForm.setData(
                                                'body',
                                                inputEvent.target.value,
                                            )
                                        }
                                    />
                                    {commentForm.errors.body && (
                                        <div className="mt-2 text-sm text-rose-600">
                                            {commentForm.errors.body}
                                        </div>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    className="inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold text-white shadow-lg"
                                    style={{
                                        background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                    }}
                                >
                                    <Send className="mr-2 size-4" />
                                    Post comment
                                </button>
                            </form>
                        </Card>

                        <Card className="rounded-[30px] border-black/5 px-6 py-6 shadow-sm">
                            <div className="text-sm font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                Comments
                            </div>
                            <div className="mt-5 space-y-4">
                                {event.comments.length === 0 ? (
                                    <p className="text-sm leading-6 text-slate-500">
                                        No comments yet. Be the first to leave a
                                        message on this event.
                                    </p>
                                ) : (
                                    event.comments.map((comment) => (
                                        <div
                                            key={comment.id}
                                            className="rounded-[22px] bg-slate-50 px-4 py-4"
                                        >
                                            <div className="text-sm font-semibold text-slate-900">
                                                {comment.author_name}
                                            </div>
                                            <div className="mt-1 text-xs tracking-[0.18em] text-slate-400 uppercase">
                                                {comment.created_at}
                                            </div>
                                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                                {comment.body}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Field({
    label,
    value,
    onChange,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </label>
            <input
                type={type}
                className="block w-full rounded-[18px] border border-black/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </div>
    );
}

function Meta({
    icon: Icon,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    value: string;
}) {
    return (
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2">
            <Icon className="size-4" />
            {value}
        </div>
    );
}

function Badge({
    icon: Icon,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    value: string;
}) {
    return (
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2">
            <Icon className="size-4" />
            {value}
        </span>
    );
}

function ActionButton({
    label,
    icon: Icon,
    onClick,
    style,
    className = '',
}: {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
    style?: React.CSSProperties;
    className?: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={style}
            className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold shadow-lg ${className}`}
        >
            <Icon className="mr-2 size-4" />
            {label}
        </button>
    );
}
