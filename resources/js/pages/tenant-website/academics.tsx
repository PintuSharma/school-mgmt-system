import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteAcademics(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Academics"
            title="Academic Structure"
            intro="Present academic programs, teaching support, and classroom priorities with school-specific branding on the active domain."
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.programs.map((program) => (
                    <Card
                        key={program.title}
                        className="rounded-[30px] border-black/5 px-7 py-7 shadow-sm"
                    >
                        <div
                            className="text-sm font-semibold tracking-[0.22em] uppercase"
                            style={{ color: school.theme.primary }}
                        >
                            Program
                        </div>
                        <h3
                            className="mt-4 text-xl font-semibold"
                            style={{ color: school.theme.ink }}
                        >
                            {program.title}
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            {program.description}
                        </p>
                    </Card>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}
