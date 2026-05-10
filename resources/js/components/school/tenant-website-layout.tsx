import * as React from 'react';
import '../../../css/custom/school-frontend.css';
import {
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolWebsiteProps } from '@/types/school';

type TenantWebsiteLayoutProps = SchoolWebsiteProps & {
    children: React.ReactNode;
    eyebrow?: string;
    title: string;
    intro: string;
    heroContent?: React.ReactNode;
    hidePageHero?: boolean;
};

export default function TenantWebsiteLayout(props: TenantWebsiteLayoutProps) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const Shell = theme.Shell;

    return (
        <WebsiteLanguageProvider>
            <Shell {...props} />
        </WebsiteLanguageProvider>
    );
}
