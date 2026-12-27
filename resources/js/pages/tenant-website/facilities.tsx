import {
    BadgeCheck,
    BusFront,
    ChevronLeft,
    ChevronRight,
    Dumbbell,
    HeartPulse,
    Library,
    Microscope,
    MonitorSmartphone,
    Music4,
    ShieldCheck,
    UtensilsCrossed,
} from 'lucide-react';
import * as React from 'react';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import {
    pickLocalizedList,
    pickLocalizedValue,
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolFacility, SchoolWebsiteProps } from '@/types/school';

const iconMap = {
    library: Library,
    computer: MonitorSmartphone,
    science: Microscope,
    sports: Dumbbell,
    music: Music4,
    transport: BusFront,
    security: ShieldCheck,
    medical: HeartPulse,
    dining: UtensilsCrossed,
};

export default function TenantWebsiteFacilities(props: SchoolWebsiteProps) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.Facilities;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteLayout
                    {...props}
                    eyebrow="Facilities"
                    title="Campus Facilities"
                    intro="Walk through the spaces that define the school experience, from bright learning commons to high-energy labs and carefully designed student support zones."
                >
                    <TenantWebsiteFacilitiesContent
                        school={props.school}
                        sections={props.sections}
                    />
                </TenantWebsiteLayout>
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteFacilitiesContent({
    school,
    sections,
}: Pick<SchoolWebsiteProps, 'school' | 'sections'>) {
    const { language } = useWebsiteLanguage();
    const featuredFacilities = sections.facilities.filter(
        (facility) => facility.is_featured,
    );
    const standardFacilities = sections.facilities.filter(
        (facility) => !facility.is_featured,
    );
    const totalImages = sections.facilities.reduce(
        (count, facility) => count + facility.images.length,
        0,
    );
    const [activeFacility, setActiveFacility] =
        React.useState<SchoolFacility | null>(null);

    return (
        <>
            <div className="space-y-10">
                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <Card className="overflow-hidden rounded-[34px] border-black/5 p-0 shadow-xl">
                        <div
                            className="relative overflow-hidden px-8 py-9 text-white"
                            style={{
                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                            }}
                        >
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.22),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.14),transparent_26%)]" />
                            <div className="relative">
                                <div className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-semibold tracking-[0.24em] text-white/85 uppercase">
                                    Signature Spaces
                                </div>
                                <h2 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
                                    A campus designed to feel alive, capable,
                                    and welcoming.
                                </h2>
                                <p className="mt-5 max-w-2xl text-base leading-7 text-white/85">
                                    Every facility is part of the school story.
                                    We use these spaces to shape routines,
                                    support curiosity, and create a campus
                                    experience families can actually picture.
                                </p>
                                <div className="mt-7 grid gap-3 sm:grid-cols-3">
                                    <StatTile
                                        label="Facilities"
                                        value={sections.facilities.length}
                                    />
                                    <StatTile
                                        label="Gallery Images"
                                        value={totalImages}
                                    />
                                    <StatTile
                                        label="Featured Zones"
                                        value={featuredFacilities.length}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                        {sections.facilities
                            .slice(0, 3)
                            .map((facility, index) => {
                                const gallery = resolveGallery(facility);

                                return (
                                    <Card
                                        key={facility.title_en}
                                        className="overflow-hidden rounded-[28px] border-black/5 p-0 shadow-sm"
                                    >
                                        <div className="grid min-h-full grid-cols-[120px_1fr]">
                                            <div className="bg-slate-100">
                                                {gallery[0] ? (
                                                    <GalleryTile
                                                        imageUrl={
                                                            gallery[0].image_url
                                                        }
                                                        label={facilityTitle(
                                                            facility,
                                                            language,
                                                        )}
                                                        className="h-full w-full"
                                                        imageClassName="h-full w-full object-cover"
                                                        onClick={() =>
                                                            setActiveFacility(
                                                                facility,
                                                            )
                                                        }
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-slate-400">
                                                        {index + 1}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="px-5 py-5">
                                                <div
                                                    className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                                                    style={{
                                                        color: school.theme
                                                            .primary,
                                                    }}
                                                >
                                                    {facilityCategory(
                                                        facility,
                                                        language,
                                                    ) ?? 'Campus Facility'}
                                                </div>
                                                <h3
                                                    className="mt-2 text-xl font-semibold"
                                                    style={{
                                                        color: school.theme.ink,
                                                    }}
                                                >
                                                    {facilityTitle(
                                                        facility,
                                                        language,
                                                    )}
                                                </h3>
                                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                                    {facilityShortDescription(
                                                        facility,
                                                        language,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                    </div>
                </div>

                {featuredFacilities.length > 0 && (
                    <div className="space-y-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <div
                                    className="text-sm font-semibold tracking-[0.22em] uppercase"
                                    style={{ color: school.theme.primary }}
                                >
                                    Featured Facilities
                                </div>
                                <h2
                                    className="mt-2 text-3xl font-semibold tracking-tight"
                                    style={{ color: school.theme.ink }}
                                >
                                    The spaces parents remember after the first
                                    visit.
                                </h2>
                            </div>
                            <p className="max-w-xl text-sm leading-6 text-slate-600">
                                These high-impact spaces anchor the school’s
                                first impression and give the campus a distinct
                                identity.
                            </p>
                        </div>

                        <div className="grid gap-6 xl:grid-cols-2">
                            {featuredFacilities.map((facility) => {
                                const Icon =
                                    iconMap[
                                        facility.icon as keyof typeof iconMap
                                    ] ?? BadgeCheck;
                                const gallery = resolveGallery(facility);

                                return (
                                    <Card
                                        key={facility.title_en}
                                        className="overflow-hidden rounded-[34px] border-black/5 p-0 shadow-xl"
                                    >
                                        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                                            <div
                                                className="relative min-h-[320px] overflow-hidden px-8 py-8 text-white"
                                                style={{
                                                    background:
                                                        facility.image_url
                                                            ? `linear-gradient(135deg, rgba(9,25,43,0.84), rgba(25,84,123,0.52)), url(${facility.image_url}) center/cover`
                                                            : `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                                }}
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div>
                                                        <div className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-semibold tracking-[0.24em] text-white/90 uppercase">
                                                            {facilityCategory(
                                                                facility,
                                                                language,
                                                            ) ??
                                                                'Campus Facility'}
                                                        </div>
                                                        <h2 className="mt-5 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
                                                            {facilityTitle(
                                                                facility,
                                                                language,
                                                            )}
                                                        </h2>
                                                    </div>
                                                    <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                                                        <Icon className="size-7" />
                                                    </span>
                                                </div>

                                                <p className="mt-5 max-w-2xl text-base leading-7 text-white/85">
                                                    {facilityDescription(
                                                        facility,
                                                        language,
                                                    ) ||
                                                        facilityShortDescription(
                                                            facility,
                                                            language,
                                                        )}
                                                </p>

                                                {facilityHighlights(
                                                    facility,
                                                    language,
                                                ).length > 0 && (
                                                    <div className="mt-6 flex flex-wrap gap-3">
                                                        {facilityHighlights(
                                                            facility,
                                                            language,
                                                        ).map((highlight) => (
                                                            <span
                                                                key={highlight}
                                                                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/95 backdrop-blur"
                                                            >
                                                                {highlight}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid min-h-full gap-2 bg-slate-950/95 p-2 sm:grid-cols-2 sm:grid-rows-2">
                                                {gallery.length > 0 ? (
                                                    gallery
                                                        .slice(0, 4)
                                                        .map((image, index) => (
                                                            <GalleryTile
                                                                key={`${image.image_url}-${index}`}
                                                                imageUrl={
                                                                    image.image_url
                                                                }
                                                                label={`${facilityTitle(facility, language)} ${index + 1}`}
                                                                className={`${index === 0 ? 'sm:col-span-2 sm:row-span-2' : ''} overflow-hidden rounded-[24px]`}
                                                                imageClassName="h-full min-h-[160px] w-full object-cover transition duration-500 hover:scale-[1.03]"
                                                                onClick={() =>
                                                                    setActiveFacility(
                                                                        facility,
                                                                    )
                                                                }
                                                            />
                                                        ))
                                                ) : (
                                                    <div className="flex min-h-[220px] items-center justify-center rounded-[28px] border border-white/10 bg-white/5 text-sm font-semibold tracking-[0.22em] text-white/65 uppercase sm:col-span-2 sm:row-span-2">
                                                        Gallery coming soon
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div
                            className="text-sm font-semibold tracking-[0.22em] uppercase"
                            style={{ color: school.theme.primary }}
                        >
                            Everyday Experience
                        </div>
                        <h2
                            className="mt-2 text-3xl font-semibold tracking-tight"
                            style={{ color: school.theme.ink }}
                        >
                            More campus spaces that keep school life moving.
                        </h2>
                    </div>
                    <p className="max-w-xl text-sm leading-6 text-slate-600">
                        Beyond the headline facilities, these support zones
                        bring structure, comfort, and rhythm to the school day.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {standardFacilities.map((facility) => {
                        const Icon =
                            iconMap[facility.icon as keyof typeof iconMap] ??
                            BadgeCheck;
                        const gallery = resolveGallery(facility);

                        return (
                            <Card
                                key={facility.title_en}
                                className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                            >
                                {gallery.length > 0 ? (
                                    <button
                                        type="button"
                                        className="grid h-56 w-full grid-cols-2 gap-1 bg-slate-100 p-1 text-left"
                                        onClick={() =>
                                            setActiveFacility(facility)
                                        }
                                    >
                                        <div
                                            className={`${gallery.length > 1 ? 'row-span-2' : 'col-span-2'} overflow-hidden rounded-[22px]`}
                                        >
                                            <img
                                                src={gallery[0].image_url}
                                                alt={`${facilityTitle(facility, language)} cover`}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        {gallery
                                            .slice(1, 3)
                                            .map((image, index) => (
                                                <div
                                                    key={`${image.image_url}-${index}`}
                                                    className="overflow-hidden rounded-[18px]"
                                                >
                                                    <img
                                                        src={image.image_url}
                                                        alt={`${facilityTitle(facility, language)} ${index + 2}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                            ))}
                                    </button>
                                ) : null}

                                <div className="px-6 py-6">
                                    <div className="flex items-start justify-between gap-3">
                                        <div
                                            className="inline-flex size-12 items-center justify-center rounded-2xl text-white shadow-lg"
                                            style={{
                                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                            }}
                                        >
                                            <Icon className="size-5" />
                                        </div>
                                        <div
                                            className="rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase"
                                            style={{
                                                backgroundColor:
                                                    school.theme.accent,
                                                color: school.theme.ink,
                                            }}
                                        >
                                            {facilityCategory(
                                                facility,
                                                language,
                                            ) ?? 'Campus Facility'}
                                        </div>
                                    </div>

                                    <h3
                                        className="mt-5 text-2xl font-semibold tracking-tight"
                                        style={{ color: school.theme.ink }}
                                    >
                                        {facilityTitle(facility, language)}
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-600">
                                        {facilityShortDescription(
                                            facility,
                                            language,
                                        )}
                                    </p>

                                    {facilityHighlights(facility, language)
                                        .length > 0 && (
                                        <div className="mt-5 space-y-3">
                                            {facilityHighlights(
                                                facility,
                                                language,
                                            ).map((highlight) => (
                                                <div
                                                    key={highlight}
                                                    className="flex items-start gap-3 text-sm text-slate-700"
                                                >
                                                    <span
                                                        className="mt-1 inline-flex size-6 items-center justify-center rounded-full text-white"
                                                        style={{
                                                            backgroundColor:
                                                                school.theme
                                                                    .primary,
                                                        }}
                                                    >
                                                        <BadgeCheck className="size-3.5" />
                                                    </span>
                                                    <span>{highlight}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>

                <Card className="overflow-hidden rounded-[36px] border-black/5 p-0 shadow-xl">
                    <div className="grid gap-0 lg:grid-cols-[0.82fr_1.18fr]">
                        <div
                            className="px-8 py-8"
                            style={{ backgroundColor: school.theme.surface }}
                        >
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: school.theme.primary }}
                            >
                                Why It Matters
                            </div>
                            <h2
                                className="mt-4 text-3xl font-semibold tracking-tight"
                                style={{ color: school.theme.ink }}
                            >
                                Great facilities don’t just look good. They
                                change how students feel and work.
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-slate-700">
                                A strong campus environment makes routines
                                easier, builds confidence in families, and gives
                                students places that support focus,
                                collaboration, movement, and belonging.
                            </p>
                            <div className="mt-6 space-y-4">
                                {[
                                    'Clear spaces improve transitions and daily discipline.',
                                    'Visual, well-equipped rooms make learning feel active and modern.',
                                    'Support zones help parents trust the school environment faster.',
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-start gap-3 text-sm text-slate-700"
                                    >
                                        <span
                                            className="mt-1 inline-flex size-7 items-center justify-center rounded-full text-white"
                                            style={{
                                                backgroundColor:
                                                    school.theme.primary,
                                            }}
                                        >
                                            <BadgeCheck className="size-4" />
                                        </span>
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-2 bg-slate-950 p-2 sm:grid-cols-2">
                            {sections.facilities
                                .flatMap((facility) =>
                                    resolveGallery(facility).map((image) => ({
                                        ...image,
                                        title: facilityTitle(
                                            facility,
                                            language,
                                        ),
                                        facility,
                                    })),
                                )
                                .slice(0, 4)
                                .map((image, index) => (
                                    <GalleryTile
                                        key={`${image.image_url}-${index}`}
                                        imageUrl={image.image_url}
                                        label={image.title}
                                        className={`${index === 0 ? 'sm:col-span-2' : ''} overflow-hidden rounded-[28px]`}
                                        imageClassName="h-[210px] w-full object-cover sm:h-full"
                                        onClick={() =>
                                            setActiveFacility(image.facility)
                                        }
                                    />
                                ))}
                        </div>
                    </div>
                </Card>
            </div>

            <FacilityGalleryModal
                facility={activeFacility}
                language={language}
                open={activeFacility !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setActiveFacility(null);
                    }
                }}
            />
        </>
    );
}

function resolveGallery(facility: SchoolFacility) {
    return facility.images.length > 0
        ? facility.images
        : facility.image_url
          ? [{ image_url: facility.image_url }]
          : [];
}

function StatTile({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-[22px] border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
            <div className="text-xs tracking-[0.2em] text-white/65 uppercase">
                {label}
            </div>
            <div className="mt-2 text-3xl font-semibold">{value}</div>
        </div>
    );
}

function GalleryTile({
    imageUrl,
    label,
    className,
    imageClassName,
    onClick,
}: {
    imageUrl: string;
    label: string;
    className?: string;
    imageClassName?: string;
    onClick: () => void;
}) {
    return (
        <button type="button" className={className} onClick={onClick}>
            <img src={imageUrl} alt={label} className={imageClassName} />
        </button>
    );
}

function FacilityGalleryModal({
    facility,
    language,
    open,
    onOpenChange,
}: {
    facility: SchoolFacility | null;
    language: 'en' | 'hi';
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const gallery = facility ? resolveGallery(facility) : [];
    const [activeIndex, setActiveIndex] = React.useState(0);

    React.useEffect(() => {
        setActiveIndex(0);
    }, [facility?.title_en, open]);

    React.useEffect(() => {
        if (activeIndex >= gallery.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, gallery.length]);

    const activeImage = gallery[activeIndex];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="h-[92vh] max-h-[92vh] w-[96vw] max-w-[96vw] translate-x-[-50%] translate-y-[-50%] overflow-hidden rounded-[20px] border-0 bg-transparent p-0 shadow-none sm:max-w-[96vw] [&>button]:top-4 [&>button]:right-4 [&>button]:inline-flex [&>button]:size-11 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:border [&>button]:border-white/20 [&>button]:bg-black/45 [&>button]:text-white [&>button]:opacity-100 [&>button]:backdrop-blur [&>button]:transition [&>button]:hover:bg-black/65">
                {facility && (
                    <div className="h-full w-full overflow-hidden rounded-[20px] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_20%),linear-gradient(180deg,#020617_0%,#0f172a_100%)]">
                        <DialogHeader className="sr-only">
                            <DialogTitle>
                                {facilityTitle(facility, language)}
                            </DialogTitle>
                            <DialogDescription>
                                {facilityDescription(facility, language) ||
                                    facilityShortDescription(
                                        facility,
                                        language,
                                    )}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="h-full overflow-y-auto">
                            {activeImage ? (
                                <div className="space-y-3">
                                    <div className="relative overflow-hidden bg-black shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
                                        <img
                                            src={activeImage.image_url}
                                            alt={`${facilityTitle(facility, language)} ${activeIndex + 1}`}
                                            className="h-[52vh] w-full object-cover sm:h-[60vh] lg:h-[66vh]"
                                        />

                                        {gallery.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="absolute top-1/2 left-4 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
                                                    onClick={() =>
                                                        setActiveIndex(
                                                            (current) =>
                                                                current === 0
                                                                    ? gallery.length -
                                                                      1
                                                                    : current -
                                                                      1,
                                                        )
                                                    }
                                                >
                                                    <ChevronLeft className="size-5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="absolute top-1/2 right-4 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
                                                    onClick={() =>
                                                        setActiveIndex(
                                                            (current) =>
                                                                (current + 1) %
                                                                gallery.length,
                                                        )
                                                    }
                                                >
                                                    <ChevronRight className="size-5" />
                                                </button>
                                                <div className="absolute right-4 bottom-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                                                    {activeIndex + 1} /{' '}
                                                    {gallery.length}
                                                </div>
                                            </>
                                        )}

                                        <div className="absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-white uppercase backdrop-blur">
                                            {facilityTitle(facility, language)}
                                        </div>
                                    </div>

                                    {gallery.length > 1 && (
                                        <div className="grid grid-cols-4 gap-2 px-3 pb-3 sm:grid-cols-6 sm:px-4 sm:pb-4">
                                            {gallery.map((image, index) => (
                                                <button
                                                    key={`${image.image_url}-${index}`}
                                                    type="button"
                                                    className={`overflow-hidden rounded-[18px] border-2 transition ${index === activeIndex ? 'border-white shadow-lg shadow-white/10' : 'border-transparent opacity-75 hover:opacity-100'}`}
                                                    onClick={() =>
                                                        setActiveIndex(index)
                                                    }
                                                >
                                                    <img
                                                        src={image.image_url}
                                                        alt={`${facilityTitle(facility, language)} thumbnail ${index + 1}`}
                                                        className="h-20 w-full object-cover"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex h-[320px] items-center justify-center rounded-[24px] bg-slate-900 text-sm font-semibold tracking-[0.2em] text-white/60 uppercase">
                                    No images available
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

function facilityTitle(facility: SchoolFacility, language: 'en' | 'hi') {
    return pickLocalizedValue(language, facility.title_en, facility.title_hi);
}

function facilityCategory(facility: SchoolFacility, language: 'en' | 'hi') {
    return pickLocalizedValue(
        language,
        facility.category_en,
        facility.category_hi,
    );
}

function facilityShortDescription(
    facility: SchoolFacility,
    language: 'en' | 'hi',
) {
    return pickLocalizedValue(
        language,
        facility.short_description_en,
        facility.short_description_hi,
    );
}

function facilityDescription(facility: SchoolFacility, language: 'en' | 'hi') {
    return pickLocalizedValue(
        language,
        facility.description_en,
        facility.description_hi,
    );
}

function facilityHighlights(facility: SchoolFacility, language: 'en' | 'hi') {
    return pickLocalizedList(
        language,
        facility.highlights_en,
        facility.highlights_hi,
    );
}
