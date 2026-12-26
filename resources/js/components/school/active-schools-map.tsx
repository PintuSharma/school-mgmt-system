import type { Map as LeafletMap } from 'leaflet';
import {
    ArrowDown,
    Building2,
    ExternalLink,
    Globe2,
    MapPin,
    Sparkles,
} from 'lucide-react';
import React from 'react';

export type ActiveSchoolMapEntry = {
    id: string;
    name: string;
    domain: string | null;
    location: string | null;
    lat: number;
    lng: number;
    logo_url: string | null;
    website_url: string;
};

type Props = {
    schools: ActiveSchoolMapEntry[];
    fullViewport?: boolean;
    ctaHref?: string;
    ctaLabel?: string;
};

const INDIA_CENTER: [number, number] = [22.5937, 78.9629];

export function ActiveSchoolsMap({
    schools,
    fullViewport = false,
    ctaHref,
    ctaLabel = 'Request Website',
}: Props) {
    const mapElementRef = React.useRef<HTMLDivElement | null>(null);
    const orderedSchools = React.useMemo(
        () =>
            [...schools].sort((left, right) =>
                left.name.localeCompare(right.name),
            ),
        [schools],
    );
    const mapSignature = React.useMemo(
        () =>
            orderedSchools
                .map((school) =>
                    [
                        school.id,
                        school.name,
                        school.lat,
                        school.lng,
                        school.website_url,
                        school.logo_url ?? '',
                    ].join(':'),
                )
                .join('|'),
        [orderedSchools],
    );
    const schoolsForMap = React.useMemo(() => orderedSchools, [mapSignature]);

    React.useEffect(() => {
        if (!mapElementRef.current || schoolsForMap.length === 0) {
            return;
        }

        let destroyed = false;
        let map: LeafletMap | null = null;

        const initializeMap = async () => {
            const L = await import('leaflet');

            if (destroyed || !mapElementRef.current) {
                return;
            }

            map = L.map(mapElementRef.current, {
                zoomControl: true,
                scrollWheelZoom: false,
                minZoom: 4,
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 18,
                attribution: '&copy; OpenStreetMap contributors',
            }).addTo(map);

            const bounds = L.latLngBounds([]);

            schoolsForMap.forEach((school) => {
                const marker = L.marker([school.lat, school.lng], {
                    icon: L.divIcon({
                        className: 'school-map-marker-host',
                        html: buildMarkerHtml(school),
                        iconSize: [184, 76],
                        iconAnchor: [92, 72],
                    }),
                    keyboard: true,
                    riseOnHover: true,
                    title: `Open ${school.name}`,
                }).addTo(map!);

                const openSchool = () => {
                    window.open(
                        school.website_url,
                        '_blank',
                        'noopener,noreferrer',
                    );
                };

                marker.on('click', openSchool);
                marker.on('keypress', openSchool);
                bounds.extend([school.lat, school.lng]);
            });

            if (!bounds.isValid()) {
                map.setView(INDIA_CENTER, 5);
            } else if (schoolsForMap.length === 1) {
                map.setView(bounds.getCenter(), 8);
            } else {
                map.fitBounds(bounds.pad(0.24), {
                    maxZoom: 8,
                });
            }

            window.setTimeout(() => {
                map?.invalidateSize();
            }, 0);
        };

        void initializeMap();

        return () => {
            destroyed = true;
            map?.remove();
        };
    }, [schoolsForMap]);

    if (fullViewport) {
        return (
            <section className="relative w-full border-b border-slate-200 bg-white pt-16">
                <div className="grid w-full lg:h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px]">
                    {/* Full-height Map Area */}
                    <div className="relative h-[55vh] min-h-[380px] w-full bg-slate-100 lg:h-full">
                        {orderedSchools.length > 0 ? (
                            <div
                                ref={mapElementRef}
                                className="school-network-map h-full w-full"
                            />
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                                <div className="inline-flex size-14 items-center justify-center rounded-full bg-slate-900 text-white">
                                    <MapPin className="size-6" />
                                </div>
                                <div className="text-lg font-semibold text-slate-900">
                                    No active schools are ready for the map yet
                                </div>
                                <p className="max-w-md text-sm leading-6 text-slate-600">
                                    Add latitude, longitude, and a primary
                                    domain to an active school workspace to
                                    place it here.
                                </p>
                            </div>
                        )}

                        {/* Floating Header Overlay on Map */}
                        <div className="pointer-events-none absolute top-4 right-4 left-14 z-[400] flex flex-wrap items-center justify-between gap-3">
                            <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
                                <Sparkles className="size-4 text-[#6e00b3]" />
                                <div>
                                    <div className="text-xs font-bold text-slate-950">
                                        Live School Network Map
                                    </div>
                                    <div className="text-[11px] text-slate-600">
                                        Click any marker or school card to open
                                        its website
                                    </div>
                                </div>
                            </div>

                            {ctaHref ? (
                                <a
                                    href={ctaHref}
                                    className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#12101a] px-5 py-2.5 text-xs font-semibold text-white no-underline shadow-lg transition hover:bg-[#6e00b3]"
                                >
                                    <span>{ctaLabel}</span>
                                    <ArrowDown className="size-3.5" />
                                </a>
                            ) : null}
                        </div>
                    </div>

                    {/* Right Sidebar: All Schools Listing */}
                    <aside className="flex h-full flex-col overflow-hidden border-t border-slate-200 bg-[#f8f7fb] lg:border-t-0 lg:border-l">
                        <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-5 py-4">
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.18em] text-[#6e00b3] uppercase">
                                    Active Schools
                                </div>
                                <div className="mt-0.5 text-2xl font-bold tracking-tight text-slate-950">
                                    {orderedSchools.length} Live Portals
                                </div>
                            </div>
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700">
                                Click to visit
                            </span>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto p-4">
                            {orderedSchools.map((school) => (
                                <a
                                    key={school.id}
                                    href={school.website_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block rounded-2xl border border-slate-200/90 bg-white p-4 no-underline shadow-2xs transition hover:-translate-y-0.5 hover:border-[#6e00b3]/40 hover:shadow-md"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900/5">
                                            {school.logo_url ? (
                                                <img
                                                    src={school.logo_url}
                                                    alt={school.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <Building2 className="size-5 text-slate-700" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="text-sm font-semibold text-slate-900">
                                                    {school.name}
                                                </div>
                                                <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                                            </div>
                                            {school.domain ? (
                                                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                                    <Globe2 className="size-3.5 shrink-0" />
                                                    <span className="truncate">
                                                        {school.domain}
                                                    </span>
                                                </div>
                                            ) : null}
                                            {school.location ? (
                                                <div className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-slate-500">
                                                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                                    <span>
                                                        {school.location}
                                                    </span>
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </aside>
                </div>
            </section>
        );
    }

    return (
        <section className="overflow-hidden rounded-[34px] border border-slate-200/80 bg-white/92 shadow-[0_30px_80px_rgba(8,47,73,0.14)] backdrop-blur">
            <div className="grid gap-0 lg:grid-cols-[minmax(0,1.5fr)_360px]">
                <div className="px-6 py-8 sm:px-8">
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-[11px] font-bold tracking-[0.22em] text-slate-700 uppercase">
                        <Sparkles className="size-4 text-teal-700" />
                        Active school map
                    </div>
                    <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
                        Explore every live school website from the map
                    </h1>
                    <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
                        Markers are generated from active school workspaces with
                        saved coordinates and domains. Click any school marker
                        to open its website.
                    </p>

                    <div className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100 shadow-inner">
                        {orderedSchools.length > 0 ? (
                            <div
                                ref={mapElementRef}
                                className="school-network-map h-[460px] w-full"
                            />
                        ) : (
                            <div className="flex h-[460px] flex-col items-center justify-center gap-3 px-6 text-center">
                                <div className="inline-flex size-14 items-center justify-center rounded-full bg-slate-900 text-white">
                                    <MapPin className="size-6" />
                                </div>
                                <div className="text-lg font-semibold text-slate-900">
                                    No active schools are ready for the map yet
                                </div>
                                <p className="max-w-md text-sm leading-6 text-slate-600">
                                    Add latitude, longitude, and a primary
                                    domain to an active school workspace to
                                    place it here.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-3 text-xs text-slate-500">
                        Map tiles and geographic data by OpenStreetMap.
                    </div>
                </div>

                <aside className="border-t border-slate-200/80 bg-slate-950/[0.03] px-6 py-8 sm:px-8 lg:border-t-0 lg:border-l">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                Live websites
                            </div>
                            <div className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                                {orderedSchools.length}
                            </div>
                        </div>
                        <div className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                            Click marker to open
                        </div>
                    </div>

                    <div className="mt-5 max-h-[460px] space-y-3 overflow-y-auto pr-1">
                        {orderedSchools.map((school) => (
                            <a
                                key={school.id}
                                href={school.website_url}
                                target="_blank"
                                rel="noreferrer"
                                className="block rounded-[24px] border border-slate-200 bg-white p-4 no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-[0_20px_40px_rgba(15,23,42,0.08)]"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/5">
                                        {school.logo_url ? (
                                            <img
                                                src={school.logo_url}
                                                alt={school.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <Building2 className="size-5 text-slate-700" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-sm font-semibold text-slate-900">
                                            {school.name}
                                        </div>
                                        {school.domain ? (
                                            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                                <Globe2 className="size-3.5" />
                                                <span className="truncate">
                                                    {school.domain}
                                                </span>
                                            </div>
                                        ) : null}
                                        {school.location ? (
                                            <div className="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-500">
                                                <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                                <span>{school.location}</span>
                                            </div>
                                        ) : null}
                                    </div>
                                    <ExternalLink className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                </div>
                            </a>
                        ))}
                    </div>
                </aside>
            </div>
        </section>
    );
}

function buildMarkerHtml(school: ActiveSchoolMapEntry): string {
    const escapedName = escapeHtml(school.name);
    const iconContent = school.logo_url
        ? `<img class="school-map-marker__image" src="${escapeHtml(school.logo_url)}" alt="${escapedName}" />`
        : `<span class="school-map-marker__fallback">${escapeHtml(school.name.slice(0, 1).toUpperCase())}</span>`;

    return `
        <div class="school-map-marker" title="Open ${escapedName}">
            <div class="school-map-marker__pin">${iconContent}</div>
            <div class="school-map-marker__label">${escapedName}</div>
        </div>
    `;
}

function escapeHtml(value: string): string {
    return value.replace(
        /[&<>"']/g,
        (character) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            })[character] ?? character,
    );
}
