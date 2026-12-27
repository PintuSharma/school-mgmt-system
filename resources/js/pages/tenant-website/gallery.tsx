import {
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolGalleryEvent, SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';
import { CalendarDays, Eye, Heart, ImageIcon, MapPin, MessageCircle, Play, Share2 } from 'lucide-react';
import React from 'react';

type Props = SchoolWebsiteProps & {
    gallery: {
        events: (SchoolGalleryEvent & {
            description: string;
            media: { id: number; media_type: 'image' | 'video'; file_url: string }[];
        })[];
    };
};

export default function TenantWebsiteGallery(props: Props) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.Gallery;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteGalleryContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteGalleryContent(props: Props) {
    const { school, gallery } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Gallery', 'गैलरी')}
            title={translateWebsiteText(
                language,
                'School Gallery',
                'स्कूल गैलरी',
            )}
            intro={translateWebsiteText(
                language,
                'Explore campus moments, celebrations, competitions, and recent school events through photos and videos.',
                'फोटो और वीडियो के माध्यम से कैंपस के पल, उत्सव, प्रतियोगिताएं और हाल के स्कूल कार्यक्रम देखें।',
            )}
        >
            <div className="grid gap-6 lg:grid-cols-2">
                {gallery.events.map((event) => (
                    <Card
                        key={event.slug}
                        className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                    >
                        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
                            <div className="min-h-[280px] bg-slate-100">
                                {event.cover_image_url ? (
                                    event.videos_count > 0 &&
                                    event.images_count === 0 ? (
                                        <video
                                            src={event.cover_image_url}
                                            className="h-full w-full object-cover"
                                            controls
                                        />
                                    ) : (
                                        <img
                                            src={event.cover_image_url}
                                            alt={event.title}
                                            className="h-full w-full object-cover"
                                        />
                                    )
                                ) : (
                                    <div
                                        className="flex h-full items-center justify-center text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <div className="text-center">
                                            <ImageIcon className="mx-auto size-10" />
                                            <div className="mt-3 text-sm font-semibold tracking-[0.24em] uppercase">
                                                {translateWebsiteText(
                                                    language,
                                                    'School Event',
                                                    'स्कूल कार्यक्रम',
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="px-6 py-6">
                                <div className="flex flex-wrap gap-2 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    <span className="rounded-full bg-slate-100 px-3 py-1">
                                        {event.images_count}{' '}
                                        {translateWebsiteText(
                                            language,
                                            'images',
                                            'तस्वीरें',
                                        )}
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-3 py-1">
                                        {event.videos_count}{' '}
                                        {translateWebsiteText(
                                            language,
                                            'videos',
                                            'वीडियो',
                                        )}
                                    </span>
                                </div>
                                <h2 className="mt-4 text-2xl font-semibold text-slate-950">
                                    {event.title}
                                </h2>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {event.excerpt ?? event.description}
                                </p>

                                <div className="mt-4 grid gap-2 text-sm text-slate-500">
                                    <InfoRow
                                        icon={CalendarDays}
                                        value={
                                            event.event_date ??
                                            translateWebsiteText(
                                                language,
                                                'Recent school event',
                                                'हाल का स्कूल कार्यक्रम',
                                            )
                                        }
                                    />
                                    {event.location && (
                                        <InfoRow
                                            icon={MapPin}
                                            value={event.location}
                                        />
                                    )}
                                </div>

                                <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                                    <Stat icon={Heart} value={event.likes_count} />
                                    <Stat icon={Eye} value={event.views_count} />
                                    <Stat icon={Share2} value={event.shares_count} />
                                    <Stat
                                        icon={MessageCircle}
                                        value={event.comments_count}
                                        suffix={translateWebsiteText(
                                            language,
                                            ' comments',
                                            ' टिप्पणियां',
                                        )}
                                    />
                                </div>

                                <div className="mt-6">
                                    <Link
                                        href={event.show_url}
                                        className="inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold text-white no-underline shadow-lg"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'Open event',
                                            'कार्यक्रम देखें',
                                        )}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}

function InfoRow({
    icon: Icon,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    value: string;
}) {
    return (
        <div className="flex items-center gap-2">
            <Icon className="size-4" />
            <span>{value}</span>
        </div>
    );
}

function Stat({
    icon: Icon,
    value,
    suffix = '',
}: {
    icon: React.ComponentType<{ className?: string }>;
    value: number;
    suffix?: string;
}) {
    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
            <Icon className="size-4" />
            {value}
            {suffix}
        </span>
    );
}
