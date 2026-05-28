import { Head, Link } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import * as React from 'react';
import govtLogo from './assets/img/Govt_of_Rajasthan_logo.png';
import nicLogo from './assets/img/nic.png';
import shalaLogo from './assets/img/shaladarpanLogo.png';
import {
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
} from '@/components/school/website-language';
import {
    schoolLocation,
    schoolShortName,
} from '@/components/school/website-localized';
import type {
    TenantThemeLayoutProps,
    TenantThemeNavigationProps,
} from '../types';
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
    const downloadHref = getNavHref(pageNav, ['Downloads', 'Download Formats'], props.links.login);
    const schoolName = schoolShortName(props.school, language);

    return (
        <div className="d-flex flex-column h-100 homePage shala-darpan-shell">
            <Head title="Integrated ShalaDarpan, Rajasthan" />

            <style>{`
                #header {
                    top: 110px;
                }

                #chcp_font_size button {
                    padding: 2px 5px !important;
                    width: 26px !important;
                }

                .leftBannercolor {
                    height: 324px;
                }

                .leftBannerbgcolor {
                    background-color: #024d84;
                }

                .logoHeader {
                    margin-top: 46px;
                }

                .fixed-top-home {
                    position: fixed !important;
                    top: 0;
                    right: 0;
                    left: 0;
                    z-index: 1030;
                }

                .footerLogo {
                    display: none;
                }

                #ministerSlider img#bodyContent_imgcm,
                #ministerSlider img#bodyContent_imgem {
                    width: 120px;
                }

                .topbarmaster {
                    display: none !important;
                }

                .ticker__list marquee a {
                    color: #fff;
                }

                input:checked + .slider:before {
                    -webkit-transform: translateX(35px) !important;
                    transform: translateX(35px) !important;
                }

                .portal-card {
                    height: 175px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                @media (max-width:991px) {
                    .logoHeader {
                        margin-top: 76px;
                    }

                    #header {
                        top: 140px;
                    }
                }

                @media (max-width: 767px) {
                    .logoHeader {
                        margin-top: 72px;
                    }

                    #header {
                        top: 130px;
                    }

                    .parent {
                        margin-right: 20px;
                    }

                    .parent:after {
                        top: -10px !important;
                        left: -10px !important;
                        width: 50px !important;
                        height: 50px !important;
                    }

                    .parent:before {
                        top: -5px !important;
                        left: -5px !important;
                        width: 40px !important;
                        height: 40px !important;
                    }

                    #topbar label.switch {
                        width: 45px;
                    }

                    #topbar .container {
                        max-width: 100%;
                    }

                    #topbar #hrefOnlineUsers + strong.text-warning {
                        font-size: 12px;
                    }

                    .leftBannercolor .carousel-item .yellowTxt,
                    .leftBannercolor .carousel-item .white-text {
                        font-size: 16px;
                        letter-spacing: normal;
                    }

                    #ministerSlider img#bodyContent_imgcm,
                    #ministerSlider img#bodyContent_imgem {
                        width: 80px;
                    }

                    .leftBannerbgcolor {
                        flex-wrap: wrap;
                        justify-content: center;
                    }

                    #heroCarousel .carousel-indicators {
                        bottom: 6px !important;
                        margin: 0;
                    }

                    #heroCarousel .carousel-indicators [data-bs-target] {
                        background-color: #ddd;
                        height: 5px;
                        width: 30px;
                    }

                    .leftBannerbgcolor .leftBannercolor {
                        height: auto;
                    }

                    input:checked + .slider:before {
                        -webkit-transform: translateX(21px) !important;
                        transform: translateX(21px) !important;
                    }
                }

                .carousel-indicators [data-bs-target] {
                    background-color: #ef9956 !important;
                }

                #heroCarousel .carousel-indicators {
                    bottom: 10px !important;
                }
            `}</style>

            <section className="logo-container py-2 logoHeader position-realtive">
                <div className="container d-flex align-items-center justify-content-center justify-content-md-between">
                    <div className="col-sm-12 col-md-6">
                        <a href="#">
                            <img src={govtLogo} alt="" className="img-fluid" />
                        </a>
                    </div>
                    <div className="col-sm-12 col-md-6 text-end">
                        <a href="#">
                            <img src={shalaLogo} alt="" className="img-fluid" />
                        </a>
                    </div>
                </div>
            </section>

            <header id="header" className="d-flex align-items-center mrg-top fixed-top-home">
                <div className="container d-flex align-items-center justify-content-between">
                    <h1 className="logo">
                        <a href="#">
                            <span>I</span>ntegrated <span>S</span>hala<span>D</span>arpan
                        </a>
                    </h1>

                    <div className="d-none d-lg-flex align-items-center gap-3">
                        <Navigation
                            page={props.page}
                            authenticated={props.authenticated}
                            links={props.links}
                            school={props.school}
                            language={language}
                            setLanguage={setLanguage}
                        />
                    </div>

                    <div className="d-flex align-items-center gap-3 d-lg-none">
                        <button
                            type="button"
                            className="btn p-2 text-white"
                            onClick={() => setMobileOpen((value) => !value)}
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="container d-lg-none pb-3">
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

            <main id="main" className="flex-shrink-0" style={{ marginTop: '120px' }}>
                {props.heroContent ? (
                    <section>{props.heroContent}</section>
                ) : null}

                <section className="pb-4">{props.children}</section>
            </main>

            <div id="footer" className="py-3 footer-top">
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
                                <a id="hrefVisitorsNo" style={{ color: 'yellow' }}>
                                    Click To View
                                </a>
                                <span
                                    id="lblCounter"
                                    style={{ color: 'yellow', fontWeight: 700, display: 'none' }}
                                />
                            </p>
                        </div>

                        <div className="col-sm-12 col-md-12 col-lg-3 footer-links">
                            <h4>Useful Links</h4>
                            <ul>
                                <li>
                                    <i className="bx bx-chevron-right" />
                                    <Link href={downloadHref}>Download Formats</Link>
                                </li>
                                <li>
                                    <i className="bx bx-chevron-right" />
                                    <Link href={contactHref}>Contact Us</Link>
                                </li>
                                <li>
                                    <i className="bx bx-chevron-right" />
                                    <Link href={downloadHref}>Download Formats</Link>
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
                                    <span>{schoolLocation(props.school, language)}</span>
                                </li>
                                <li className="list-group-item">
                                    <span>
                                        <i className="bi bi-phone-fill" />
                                    </span>
                                    <span>{props.school.phone || '0141-2700872'}</span>
                                </li>
                                <li className="list-group-item">
                                    <span>
                                        <i className="bi bi-envelope-fill" />
                                    </span>
                                    <span>{props.school.email || 'shaladarpanjpr@gmail.com'}</span>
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
                        {schoolName} I4S-Raj, Portal is designed and developed for Rajasthan Council of School Education by{' '}
                        <a href="#">National Informatics Centre</a>, Rajasthan.
                    </div>
                </div>
            </footer>
        </div>
    );
}
