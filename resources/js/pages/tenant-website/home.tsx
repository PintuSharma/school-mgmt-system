import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteHome(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="School Website"
            title={school.hero_title}
            intro={school.hero_description}
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card className="rounded-[32px] border-black/5 px-8 py-8 shadow-sm">
                    <div className="text-sm font-semibold uppercase tracking-[0.22em]" style={{ color: school.theme.primary }}>
                        About The School
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                        A complete digital front door for {school.short_name}.
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">{school.overview}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {sections.highlights.map((item) => (
                            <span
                                key={item}
                                className="rounded-full px-4 py-2 text-sm font-medium"
                                style={{ backgroundColor: school.theme.accent, color: school.theme.ink }}
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </Card>

                <div className="grid gap-6 sm:grid-cols-2">
                    {sections.programs.map((program) => (
                        <Card key={program.title} className="rounded-[28px] px-6 py-6 shadow-sm">
                            <h3 className="text-xl font-semibold" style={{ color: school.theme.ink }}>
                                {program.title}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">{program.description}</p>
                        </Card>
                    ))}
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}
