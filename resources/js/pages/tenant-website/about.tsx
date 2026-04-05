import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteAbout(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="About Us"
            title={`Know ${school.short_name}`}
            intro={`${school.name} combines campus identity, communication, and academic trust in one tenant-aware school website.`}
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card
                    className="rounded-[32px] px-8 py-8 shadow-sm"
                    style={{ backgroundColor: school.theme.surface }}
                >
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        School Overview
                    </div>
                    <h2
                        className="mt-4 text-3xl font-semibold tracking-tight"
                        style={{ color: school.theme.ink }}
                    >
                        Built for students, teachers, and families.
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-slate-700">
                        {school.overview}
                    </p>
                    <div className="mt-6 space-y-3 text-sm text-slate-700">
                        <div>
                            <strong>Board:</strong> {school.board}
                        </div>
                        <div>
                            <strong>Location:</strong> {school.location}
                        </div>
                        <div>
                            <strong>Established:</strong> {school.established}
                        </div>
                        <div>
                            <strong>Principal:</strong> {school.principal}
                        </div>
                    </div>
                </Card>

                <div className="grid gap-6">
                    {sections.highlights.map((item, index) => (
                        <Card
                            key={item}
                            className="rounded-[28px] px-6 py-6 shadow-sm"
                        >
                            <div
                                className="text-sm font-semibold tracking-[0.18em] uppercase"
                                style={{ color: school.theme.primary }}
                            >
                                School Value {index + 1}
                            </div>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {item}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}
