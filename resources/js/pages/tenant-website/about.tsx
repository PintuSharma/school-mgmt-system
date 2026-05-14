import {
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteAbout(props: SchoolWebsiteProps) {
    return (
        <WebsiteLanguageProvider>
            <TenantWebsiteAboutContent {...props} />
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteAboutContent(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'About Us', 'हमारे बारे में')}
            title={translateWebsiteText(
                language,
                `Know ${school.short_name}`,
                `${school.short_name} को जानें`,
            )}
            intro={translateWebsiteText(
                language,
                `${school.name} combines campus identity, communication, and academic trust in one tenant-aware school website.`,
                `${school.name} एक ही टेनेंट-आधारित स्कूल वेबसाइट में अपनी पहचान, संवाद और शैक्षणिक भरोसा साथ लाता है।`,
            )}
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
                        {translateWebsiteText(
                            language,
                            'School Overview',
                            'स्कूल परिचय',
                        )}
                    </div>
                    <h2
                        className="mt-4 text-3xl font-semibold tracking-tight"
                        style={{ color: school.theme.ink }}
                    >
                        {translateWebsiteText(
                            language,
                            'Built for students, teachers, and families.',
                            'छात्रों, शिक्षकों और परिवारों के लिए बनाया गया।',
                        )}
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-slate-700">
                        {school.overview}
                    </p>
                    <div className="mt-6 space-y-3 text-sm text-slate-700">
                        <div>
                            <strong>
                                {translateWebsiteText(language, 'Board:', 'बोर्ड:')}
                            </strong>{' '}
                            {school.board}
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
                        <div>
                            <strong>
                                {translateWebsiteText(
                                    language,
                                    'Established:',
                                    'स्थापना:',
                                )}
                            </strong>{' '}
                            {school.established}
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
                                {translateWebsiteText(
                                    language,
                                    `School Value ${index + 1}`,
                                    `स्कूल मूल्य ${index + 1}`,
                                )}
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
