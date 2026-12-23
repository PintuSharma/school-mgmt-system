import { Head, Link } from '@inertiajs/react';
import { Menu, X, Bell } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    schoolLocation,
    schoolShortName,
} from '@/components/school/website-localized';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type {
    TenantThemeLayoutProps,
    TenantThemeNavigationProps,
} from '../types';
import govtLogo from './assets/img/Govt_of_Rajasthan_logo.png';
import nicLogo from './assets/img/nic.png';
import shalaLogo from './assets/img/shaladarpanLogo.png';
import headerBg from './images/headerBg.png';
import Navigation from './navigation';

function getNavHref(
    pageNav: { key: string; href: string }[],
    key: string | string[],
    fallback: string,
) {
    const keys = Array.isArray(key) ? key : [key];

    return pageNav.find((item) => keys.includes(item.key))?.href ?? fallback;
}

export default function ShalaDarpanThemeShell(
    props: TenantThemeLayoutProps & {
        Navigation?: React.ComponentType<TenantThemeNavigationProps>;
    },
) {
    const { language, setLanguage } = useWebsiteLanguage();
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const pageNav = Array.isArray(props.page?.nav) ? props.page.nav : [];
    const contactHref = getNavHref(pageNav, 'Contact', props.links.login);
    const downloadHref = getNavHref(
        pageNav,
        ['Downloads', 'Download Formats'],
        props.links.login,
    );
    const schoolName = schoolShortName(props.school, language);
    const tickerItems = [
        ...(Array.isArray(props.sections?.announcements)
            ? props.sections.announcements
                  .map((item) => item.title_en)
                  .filter(Boolean)
            : []),
        ...(Array.isArray(props.sections?.blog_posts)
            ? props.sections.blog_posts
                  .map((item) => item.title_en)
                  .filter(Boolean)
            : []),
    ].slice(0, 8);

    return (
        <div className="d-flex flex-column homePage shala-darpan-shell h-100">
            <Head title="Integrated ShalaDarpan, Rajasthan" />

            <style>{`
                #topbar.topbarDefault { position: relative !important; }
                #header { top: 0 !important; position: relative; }
                .logoHeader { margin-top: 0 !important; }
                .fixed-top-home { position: relative !important; top: auto !important; right: auto !important; left: auto !important; z-index: 1030; }
                .topbarDefault { background: linear-gradient(90deg, #34286f 0%, #362f78 55%, #36306c 100%); color: #fff; }
                .topbarDefault .container { position: relative; }
                .topbarDefault .bell-wrap { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }
                .topbarDefault .bell-circle { width: 112px; height: 42px; border-radius: 999px; background: linear-gradient(90deg, #24529c, #0d6fb5); display:flex; align-items:center; justify-content:center; box-shadow: inset 0 0 0 6px rgba(29, 67, 131, .55); }
                .topbarDefault .ticker-marquee { display:flex; align-items:center; gap: 18px; white-space: nowrap; overflow:hidden; }
                .topbarDefault .ticker-marquee a { color: #fff; font-weight: 700; }
                .topbarDefault .ticker-marquee .new-label { color: #ffd200; font-weight: 800; margin-right: 8px; }
                .topbarDefault .controls button { width: 30px; height: 30px; border-radius: 50%; padding: 0; background: #ffd200; border: 0; color: #30185d; font-weight: 800; }
                .topbarDefault .toggle-pill { width: 64px; height: 28px; border-radius: 999px; background: #ff8f5f; display:inline-flex; align-items:center; padding: 3px; }
                .topbarDefault .toggle-dot { width: 22px; height: 22px; border-radius: 50%; background: #fff; display:block; }
                .logoHeader { background-position: center; background-size: cover; background-repeat: no-repeat; }
                .logoHeader .container {
                    min-height: 62px;
                }
                .logoHeader img { max-height: 60px; }
                #header {
                    background: linear-gradient(90deg, #4a006b 0%, #2d2b79 34%, #2a68a0 100%);
                    height: 52px;
                    overflow: hidden;
                }
                #header .container {
                    height: 52px;
                    gap: 18px;
                }
                #header .logo { font-size: 26px; letter-spacing: 0; line-height: 1; margin: 0; flex-shrink: 0; }
                #header .logo a { color: #fff; }
                #header .logo a span { color: #ffd200; }
                #header .header-nav {
                    min-width: 0;
                    flex: 1 1 auto;
                    gap: 18px;
                }
                #header .navbar {
                    flex: 1 1 auto;
                    display: flex;
                    align-items: center;
                    justify-content: flex-start;
                    min-width: 0;
                }
                #header .navbar ul {
                    flex-wrap: nowrap;
                    gap: 0;
                }
                #header .navbar > ul > li {
                    padding: 5px 0 5px 18px;
                }
                #header .navbar ul > li > a { color: #fff; font-size: 14px; font-weight: 600; }
                #header .navbar ul > li > a.active { color: #ffd200; }
                #header .langSelect { width: 110px; border-radius: 16px; border: 0; background: #e96484; color: #fff; font-weight: 700; }
                #header .loginBtn { border-radius: 18px; background: #3c0062; border: 2px solid #ffcc00; font-weight: 700; padding: 6px 14px; }
                .main-heading h2 { margin-top: 0; }
                .PortalsSection { padding-top: 10px; }
                .hero-wrap { background: #f3f5fa; }
                .hero-wrap .container-fluid { padding-left: 0; padding-right: 0; }
                .hero-banner { height: 332px; background: #101d67; }
                .hero-banner img { object-fit: cover; width: 100%; height: 100%; display: block; }
                .hero-minister { background: #05578d; color: #fff; height: 332px; }
                .hero-minister-photo {
                    width: 120px;
                    height: 120px;
                    object-fit: cover;
                    object-position: center top;
                    display: block;
                }
                .hero-minister-title {
                    font-size: 1.1rem;
                    line-height: 1.1;
                }
                .hero-minister-subtitle,
                .hero-minister-meta {
                    font-size: 1rem;
                    line-height: 1.45;
                    max-width: 330px;
                }
                .hero-minister .mini-dots { display:flex; gap: 6px; justify-content:center; margin-top: 6px; }
                .hero-minister .mini-dots span { width: 12px; height: 12px; background: #f5a45c; display:inline-block; }
                .hero-minister .mini-dots span:last-child { background: #8c9aa4; }
                .newsSection .box { min-height: 175px; display:flex; align-items:center; justify-content:center; }
                .newsSection .newsIcon { width: 90px; height: 90px; background: #bd004f; border-radius: 10px; display:flex; align-items:center; justify-content:center; }
                .newsSection .newsIcon img { width: 64px; }
                .newsSection .icon-box { border-radius: 10px; overflow: hidden; }
                main#main { margin-top: 0 !important; }
                @media (max-width: 991px) {
                    #header .container {
                        height: auto;
                    }
                    #header .header-nav {
                        display: none !important;
                    }
                    .logoHeader .container {
                        min-height: 56px;
                    }
                    .hero-banner,
                    .hero-minister {
                        height: auto;
                        min-height: 0;
                    }
                }
                @media (max-width: 767px) {
                    .logoHeader img { max-height: 42px; }
                }
            `}</style>

            <div
                id="topbar"
                className="d-flex align-items-center topbar topbarDefault py-2"
            >
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-sm-12 col-md-12 col-lg-4 d-flex align-items-center flex-wrap gap-2">
                            <span className="toggle-pill">
                                <span className="toggle-dot" />
                            </span>
                            <div className="controls d-inline-flex gap-2">
                                <button type="button">A-</button>
                                <button type="button">A</button>
                                <button type="button">A+</button>
                            </div>
                            <a
                                href="#home-sections"
                                className="text-info text-decoration-underline"
                            >
                                Click Here To See
                            </a>
                            <strong className="text-warning">
                                Online Users :
                            </strong>
                        </div>

                        <div className="col-sm-12 col-md-12 col-lg-8 d-flex align-items-center justify-content-end">
                            <div className="bell-wrap">
                                <span className="bell-circle">
                                    <Bell className="size-5 text-yellow-300" />
                                </span>
                            </div>
                            <div className="ticker-marquee justify-content-end w-100">
                                {(tickerItems.length > 0
                                    ? tickerItems
                                    : [
                                          'New Hindi Medium Section creation in MGGS Schools',
                                          'Detail Advert',
                                      ]
                                ).map((item, index) => (
                                    <React.Fragment key={`${item}-${index}`}>
                                        <span className="new-label">NEW</span>
                                        <a href="#home-sections">{item}</a>
                                        {index < 1 ? (
                                            <span className="text-warning">
                                                |
                                            </span>
                                        ) : null}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <section className="logo-container logoHeader position-relative py-2">
                <div
                    className="d-flex align-items-center justify-content-between container"
                    style={{ backgroundImage: `url(${headerBg})` }}
                >
                    <div className="d-flex align-items-center">
                        <a href="#">
                            <img src={govtLogo} alt="" className="img-fluid" />
                        </a>
                    </div>
                    <div className="d-flex align-items-center justify-content-end">
                        <a href="#">
                            <img src={shalaLogo} alt="" className="img-fluid" />
                        </a>
                    </div>
                </div>
            </section>

            <header
                id="header"
                className="d-flex align-items-center mrg-top fixed-top-home"
            >
                <div className="d-flex align-items-center justify-content-between container">
                    <h1 className="logo">
                        <a href="#">
                            <span>I</span>ntegrated <span>S</span>hala
                            <span>D</span>arpan
                        </a>
                    </h1>

                    <div className="header-nav d-none d-lg-flex align-items-center">
                        <Navigation
                            page={props.page}
                            authenticated={props.authenticated}
                            links={props.links}
                            school={props.school}
                            language={language}
                            setLanguage={setLanguage}
                            mode="nav-only"
                        />
                        <Navigation
                            page={props.page}
                            authenticated={props.authenticated}
                            links={props.links}
                            school={props.school}
                            language={language}
                            setLanguage={setLanguage}
                            mode="actions-only"
                        />
                    </div>

                    <div className="d-flex align-items-center d-lg-none gap-3">
                        <button
                            type="button"
                            className="btn p-2 text-white"
                            onClick={() => setMobileOpen((value) => !value)}
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="d-lg-none container pb-3">
                        <div className="rounded-3 bg-white p-3 shadow">
                            <Navigation
                                page={props.page}
                                authenticated={props.authenticated}
                                links={props.links}
                                school={props.school}
                                language={language}
                                setLanguage={setLanguage}
                                mobile
                            />
                        </div>
                    </div>
                )}
            </header>

            <main
                id="main"
                className="flex-shrink-0"
                style={{ marginTop: '120px' }}
            >
                {props.heroContent ? (
                    <section>{props.heroContent}</section>
                ) : !props.hidePageHero ? (
                    <section className="border-bottom bg-light mb-4 py-4">
                        <div className="container">
                            <div className="row align-items-center g-4">
                                <div className="col-lg-7">
                                    {props.eyebrow ? (
                                        <span className="badge text-bg-primary text-uppercase mb-2 px-3 py-2">
                                            {translateWebsiteText(
                                                props.eyebrow,
                                                language,
                                            )}
                                        </span>
                                    ) : null}
                                    <h1 className="h2 fw-bold text-dark mb-2">
                                        {translateWebsiteText(
                                            props.title,
                                            language,
                                        )}
                                    </h1>
                                    <p className="mb-0 text-secondary">
                                        {translateWebsiteText(
                                            props.intro,
                                            language,
                                        )}
                                    </p>
                                </div>
                                <div className="col-lg-5">
                                    <div className="rounded-4 overflow-hidden border bg-white p-2 shadow-sm">
                                        <img
                                            src={resolveTenantPageBanner(
                                                props.page.name,
                                                props.school,
                                            )}
                                            alt={translateWebsiteText(
                                                props.title,
                                                language,
                                            )}
                                            className="rounded-3 object-fit-cover w-100"
                                            style={{ maxHeight: '220px' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                ) : null}

                <section className="pb-4">{props.children}</section>
            </main>

            <div id="footer" className="footer-top py-3">
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12 col-md-12 col-lg-6 footer-contact border-right">
                            <h4>DISCLAIMER</h4>
                            <p>
                                {translateWebsiteText(
                                    language,
                                    'The official website "Integrated Shala Darpan, Rajasthan" has been developed to provide information about the School Education Department, Rajasthan. The documents and information displayed in the website are only for reference & monitoring purposes and do not claim to be a legal document. Though all efforts have been made to ensure the accuracy of the content, the same should not be construed as a statement of law or used for any legal purposes.',
                                    'यह आधिकारिक वेबसाइट राजस्थान के स्कूल शिक्षा विभाग की जानकारी उपलब्ध कराने के लिए विकसित की गई है। यहां उपलब्ध दस्तावेज़ और सूचनाएं केवल संदर्भ और मॉनिटरिंग के लिए हैं, कानूनी दस्तावेज़ नहीं। यथासंभव सटीकता का प्रयास किया गया है, फिर भी इसे विधिक दस्तावेज़ न माना जाए।',
                                )}
                            </p>

                            <p>
                                Visitors No :{' '}
                                <a
                                    id="hrefVisitorsNo"
                                    style={{ color: 'yellow' }}
                                >
                                    Click To View
                                </a>
                                <span
                                    id="lblCounter"
                                    style={{
                                        color: 'yellow',
                                        fontWeight: 700,
                                        display: 'none',
                                    }}
                                />
                            </p>
                        </div>

                        <div className="col-sm-12 col-md-12 col-lg-3 footer-links">
                            <h4>Useful Links</h4>
                            <ul>
                                <li>
                                    <i className="bx bx-chevron-right" />
                                    <Link href={downloadHref}>
                                        Download Formats
                                    </Link>
                                </li>
                                <li>
                                    <i className="bx bx-chevron-right" />
                                    <Link href={contactHref}>Contact Us</Link>
                                </li>
                                <li>
                                    <i className="bx bx-chevron-right" />
                                    <Link href={downloadHref}>
                                        Download Formats
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="col-sm-12 col-md-12 col-lg-3 footer-info">
                            <h4>Contact Us</h4>
                            <ul className="list-group">
                                <li className="list-group-item">
                                    <span>
                                        <i className="bi bi-pin-map-fill" />
                                    </span>
                                    <span>
                                        {schoolLocation(props.school, language)}
                                    </span>
                                </li>
                                <li className="list-group-item">
                                    <span>
                                        <i className="bi bi-phone-fill" />
                                    </span>
                                    <span>
                                        {props.school.phone || '0141-2700872'}
                                    </span>
                                </li>
                                <li className="list-group-item">
                                    <span>
                                        <i className="bi bi-envelope-fill" />
                                    </span>
                                    <span>
                                        {props.school.email ||
                                            'shaladarpanjpr@gmail.com'}
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="footer mt-auto">
                <div className="container">
                    <div className="copyright text-center">
                        <img src={nicLogo} className="me-2" alt="nic footer" />
                        {schoolName} I4S-Raj, Portal is designed and developed
                        for Rajasthan Council of School Education by{' '}
                        <a href="#">National Informatics Centre</a>, Rajasthan.
                    </div>
                </div>
            </footer>
        </div>
    );
}
