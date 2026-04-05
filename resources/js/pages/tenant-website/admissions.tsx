import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteAdmissions(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Admissions"
            title="Admission Process"
            intro={school.admission_note}
        >
            <div className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
                <div className="grid gap-6">
                    {sections.admission_steps.map((step, index) => (
                        <Card
                            key={step.title}
                            className="rounded-[30px] px-7 py-7 shadow-sm"
                        >
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: school.theme.primary }}
                            >
                                Step {index + 1}
                            </div>
                            <h3
                                className="mt-3 text-xl font-semibold"
                                style={{ color: school.theme.ink }}
                            >
                                {step.title}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {step.description}
                            </p>
                        </Card>
                    ))}
                </div>
                <Card
                    className="rounded-[32px] px-8 py-8 shadow-sm"
                    style={{ backgroundColor: school.theme.surface }}
                >
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        Documents Required
                    </div>
                    <div className="mt-6 space-y-4">
                        {sections.documents_required.map((document) => (
                            <div
                                key={document}
                                className="rounded-[24px] bg-white px-5 py-4 text-sm text-slate-700 shadow-sm"
                            >
                                {document}
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </TenantWebsiteLayout>
    );
}
