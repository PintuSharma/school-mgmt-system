import { useWebsiteLanguage } from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';
import OrbitalTestimonials from './orbital-testimonials';

export default function OceanThemeHomeTestimonials({
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();

    return (
        <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
            <OrbitalTestimonials
                items={sections.staff_testimonials ?? []}
                language={language}
            />
        </div>
    );
}
