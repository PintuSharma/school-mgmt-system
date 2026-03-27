import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteFacilities(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Facilities"
            title="Campus Facilities"
            intro="Show parents and visitors what the school offers before they move into the authenticated portal experience."
        >
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {sections.facilities.map((facility) => (
                    <Card key={facility} className="rounded-[28px] px-6 py-6 shadow-sm">
                        <div className="text-sm font-semibold uppercase tracking-[0.22em]" style={{ color: school.theme.primary }}>
                            Campus Support
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-600">{facility}</p>
                    </Card>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}
