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

export default function TenantWebsiteContact(props: SchoolWebsiteProps) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.Contact;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteContactContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteContactContent(props: SchoolWebsiteProps) {
    const { school, sections, host } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Contact', 'संपर्क')}
            title={translateWebsiteText(
                language,
                'Contact The School',
                'स्कूल से संपर्क करें',
            )}
            intro={translateWebsiteText(
                language,
                'Help parents, guardians, and students reach the right office through the school website and tenant portal.',
                'अभिभावकों और छात्रों को स्कूल वेबसाइट और टेनेंट पोर्टल के माध्यम से सही कार्यालय तक पहुंचने में मदद करें।',
            )}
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
                        {translateWebsiteText(
                            language,
                            'Contact Details',
                            'संपर्क विवरण',
                        )}
                    </div>
                    <div className="mt-6 space-y-4 text-sm text-slate-700">
                        <div>
                            <strong>
                                {translateWebsiteText(language, 'School:', 'स्कूल:')}
                            </strong>{' '}
                            {school.name}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(language, 'Domain:', 'डोमेन:')}
                            </strong>{' '}
                            {host}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(language, 'Phone:', 'फोन:')}
                            </strong>{' '}
                            {school.phone}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(language, 'Email:', 'ईमेल:')}
                            </strong>{' '}
                            {school.email}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(
                                    language,
                                    'Principal:',
                                    'प्रधानाचार्य:',
                                )}
                            </strong>{' '}
                            {school.principal}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(
                                    language,
                                    'Location:',
                                    'स्थान:',
                                )}
                            </strong>{' '}
                            {school.location}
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
