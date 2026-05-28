import { Link } from '@inertiajs/react';
import * as React from 'react';
import homeIcon from './assets/img/home-icon.png';
import {
    translateLoginLabel,
    translatePortalLabel,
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
    const [loginOpen, setLoginOpen] = React.useState(false);
    const pageNav = getNavItems(page?.nav);

    const navigation = (
        <ul>
            <li>
                <Link
                    className={cn('nav-link scrollto', page?.name === 'Home' && 'active')}
                    href={pageNav[0]?.href ?? links.dashboard}
                >
                    <img src={homeIcon} alt="" className="img-fluid" />
                </Link>
            </li>
            {pageNav.map((item) => (
                <li key={item.key}>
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

    const loginMenu = (
        <div className="nav-item dropdown float-end">
            <button
                type="button"
                className="btn nav-link dropdown-toggle btn--animation-from-bottom login-btn"
                onClick={() => setLoginOpen((value) => !value)}
                aria-expanded={loginOpen}
            >
                <span className="btn__text-static">
                    <i className="bi bi-person-bounding-box" />
                    {translateLoginLabel(language)}
                </span>
                <div className="btn__text-dynamic">
                    <span className="btn__text-dynamic-inner">
                        <i className="bi bi-person-bounding-box" />
                        {translateLoginLabel(language)}
                    </span>
                </div>
            </button>
            {loginOpen && (
                <ul className="dropdown-menu loginMenu show" aria-label="Login options">
                    <li>
                        <Link
                            className="dropdown-item"
                            href={links.login}
                            onClick={() => setLoginOpen(false)}
                        >
                            School/Office Login
                        </Link>
                    </li>
                    <li>
                        <Link
                            className="dropdown-item"
                            href={authenticated ? links.dashboard : links.login}
                            onClick={() => setLoginOpen(false)}
                        >
                            Staff Login
                        </Link>
                    </li>
                </ul>
            )}
        </div>
    );

    if (mobile) {
        return (
            <div className="mobile-nav-panel">
                {navigation}
                <div className="d-grid gap-3 mt-3">
                    {languageSelect}
                    <button
                        type="button"
                        className="btn loginBtn text-white"
                        onClick={() => setLoginOpen((value) => !value)}
                    >
                        {translatePortalLabel(language, authenticated)}
                    </button>
                    {loginOpen && (
                        <div className="loginMenu show">
                            <Link
                                className="dropdown-item"
                                href={links.login}
                            >
                                School/Office Login
                            </Link>
                            <Link
                                className="dropdown-item"
                                href={authenticated ? links.dashboard : links.login}
                            >
                                Staff Login
                            </Link>
                        </div>
                    )}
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
                <>
                    {languageSelect}
                    {loginMenu}
                </>
            )}
        </>
    );
}
