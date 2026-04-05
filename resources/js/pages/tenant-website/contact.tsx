import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteContact(props: SchoolWebsiteProps) {
    const { school, sections, host } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Contact"
            title="Contact The School"
            intro="Help parents, guardians, and students reach the right office through the school website and tenant portal."
        >
            <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
                <Card
                    className="rounded-[32px] px-8 py-8 shadow-sm"
                    style={{ backgroundColor: school.theme.surface }}
                >
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        Contact Details
                    </div>
                    <div className="mt-6 space-y-4 text-sm text-slate-700">
                        <div>
                            <strong>School:</strong> {school.name}
                        </div>
                        <div>
                            <strong>Domain:</strong> {host}
                        </div>
                        <div>
                            <strong>Phone:</strong> {school.phone}
                        </div>
                        <div>
                            <strong>Email:</strong> {school.email}
                        </div>
                        <div>
                            <strong>Principal:</strong> {school.principal}
                        </div>
                        <div>
                            <strong>Location:</strong> {school.location}
                        </div>
                    </div>
                </Card>

                <div className="grid gap-6 sm:grid-cols-2">
                    {Object.entries(sections.contact_hours).map(
                        ([label, value]) => (
                            <Card
                                key={label}
                                className="rounded-[28px] px-6 py-6 shadow-sm"
                            >
                                <div
                                    className="text-sm font-semibold tracking-[0.22em] uppercase"
                                    style={{ color: school.theme.primary }}
                                >
                                    {label}
                                </div>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {value}
                                </p>
                            </Card>
                        ),
                    )}
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}
