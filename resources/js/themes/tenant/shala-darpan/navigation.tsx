import { Link } from '@inertiajs/react';
import homeIcon from './assets/img/home-icon.png';
import {
    translateLoginLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';

function getNavItems(pageNav: TenantThemeNavigationProps['page']['nav']) {
    return Array.isArray(pageNav) ? pageNav : [];
}

export default function ShalaDarpanThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const pageNav = getNavItems(page?.nav);
    const homeHref = pageNav.find((item) => translateWebsiteNavLabel(language, item.key) === 'Home')?.href ?? links.dashboard;
    const desiredLabels = [
        'Shala Darpan',
        'Download Formats',
        'Schools in Rajasthan',
        'Contact Us',
    ];
    const visibleNavItems = desiredLabels
        .map((label) => pageNav.find((item) => translateWebsiteNavLabel(language, item.key) === label))
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
    const fallbackNavItems = pageNav.filter((item) => item.key !== 'Home').slice(0, 4);
    const renderNavItems = visibleNavItems.length > 0 ? visibleNavItems : fallbackNavItems;

    const navigation = (
        <ul
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                listStyle: 'none',
                margin: 0,
                padding: 0,
                flexWrap: 'wrap',
            }}
        >
            <li>
                <Link
                    className={cn('nav-link scrollto', page?.name === 'Home' && 'active')}
                    href={homeHref}
                >
                    <img src={homeIcon} alt="" className="img-fluid" />
                </Link>
            </li>
            {renderNavItems.map((item) => (
                <li key={item.key} style={{ margin: 0 }}>
                    <Link
                        className={cn(
                            'nav-link scrollto',
                            page?.name === item.key && 'active',
                        )}
                        href={item.href}
                    >
                        {translateWebsiteNavLabel(language, item.key)}
                    </Link>
                </li>
            ))}
        </ul>
    );

    const languageSelect = (
        <select
            name="ctl00$ddlLanguage"
            className="form-select langSelect float-end order-end"
            value={language === 'hi' ? '1' : '0'}
            onChange={(event) => setLanguage(event.target.value === '1' ? 'hi' : 'en')}
            aria-label="Select language"
        >
            <option value="1">Hindi</option>
            <option value="0">English</option>
        </select>
    );

    const loginButton = (
        <Link
            href={authenticated ? links.dashboard : links.login}
            className="btn loginBtn text-white d-inline-flex align-items-center gap-2"
        >
            <i className="bi bi-person-bounding-box" />
            {translateLoginLabel(language)}
        </Link>
    );

    if (mobile) {
        return (
            <div className="mobile-nav-panel">
                {navigation}
                <div className="d-grid gap-3 mt-3">
                    {languageSelect}
                    {loginButton}
                </div>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <>
            {showNav && (
                <nav id="navbar" className="navbar">
                    {navigation}
                    <i className="bi bi-list mobile-nav-toggle" />
                </nav>
            )}

            {showActions && (
                <div className="d-flex align-items-center gap-3">
                    {languageSelect}
                    {loginButton}
                </div>
            )}
        </>
    );
}
