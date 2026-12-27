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
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteAcademics(props: SchoolWebsiteProps) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.Academics;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteAcademicsContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteAcademicsContent(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Academics', 'शैक्षणिक')}
            title={translateWebsiteText(
                language,
                'Academic Structure',
                'शैक्षणिक संरचना',
            )}
            intro={translateWebsiteText(
                language,
                'Present academic programs, teaching support, and classroom priorities with school-specific branding on the active domain.',
                'सक्रिय डोमेन पर स्कूल-विशेष पहचान के साथ शैक्षणिक कार्यक्रम, शिक्षण सहयोग और कक्षा प्राथमिकताएं प्रस्तुत करें।',
            )}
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
                            {translateWebsiteText(
                                language,
                                'Program',
                                'कार्यक्रम',
                            )}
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
