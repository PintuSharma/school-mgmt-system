import newsIcon from './assets/img/news-icon.png';
import newsImage from './assets/img/news.png';
import circularsImage from './assets/img/circulars.png';
import achievementsImage from './assets/img/achievements.png';
import pressImage from './assets/img/press.png';
import resultImage from './assets/images/5-8class-result-2026.jpg';
import calendarImage from './assets/img/calendar.png';
import client01 from './assets/images/client/client01.jpg';
import client02 from './assets/images/client/client02.jpg';
import client03 from './assets/images/client/client03.jpg';
import client04 from './assets/images/client/client04.jpg';
import client05 from './assets/images/client/client05.jpg';
import client06 from './assets/images/client/client06.jpg';
import client07 from './assets/images/client/client07.jpg';
import client08 from './assets/images/client/client08.jpg';
import client09 from './assets/images/client/client09.jpg';
import client10 from './assets/images/client/client10.jpg';
import fitIndClient from './assets/images/client/fitindclient11.jpeg';
import riseClient from './assets/images/client/riseclient11.jpg';
import {
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';

const clientLinks = [
    { href: 'http://manodarpan.mhrd.gov.in/', image: client01, alt: 'client01' },
    { href: 'http://rajasthan.gov.in/', image: client02, alt: 'client02' },
    { href: 'https://www.digitalindia.gov.in/', image: client03, alt: 'client03' },
    { href: 'https://www.mygov.in/', image: client04, alt: 'client04' },
    { href: 'https://www.education.gov.in/', image: client05, alt: 'client05' },
    { href: 'https://udiseplus.gov.in/', image: client06, alt: 'client06' },
    { href: 'http://www.ncert.nic.in/', image: client07, alt: 'client07' },
    { href: 'http://rajeduboard.rajasthan.gov.in/', image: client08, alt: 'client08' },
    { href: 'https://rajpsp.nic.in/', image: client09, alt: 'client09' },
    { href: 'http://www.nuepa.org/New/', image: client10, alt: 'client10' },
    { href: 'https://fitindia.nta.ac.in/', image: fitIndClient, alt: 'fitindclient11' },
    { href: 'https://diksha.gov.in/rj/', image: riseClient, alt: 'riseclient11' },
];

export default function ShalaDarpanThemeHomeSections({
    links,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();

    return (
        <>
            <section id="icon-boxes" className="icon-boxes">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12 col-lg-8 d-flex align-items-stretch mb-5 mb-lg-0">
                            <div className="row newsSection">
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 newsBox">
                                            <img src={newsImage} alt="news" className="mb-2" />
                                            <h5>News</h5>
                                        </div>
                                    </a>
                                </div>
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 circularsBox">
                                            <img src={circularsImage} alt="news" className="mb-2" />
                                            <h5>Circulars</h5>
                                        </div>
                                    </a>
                                </div>
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 achievementsBox">
                                            <img src={achievementsImage} alt="news" className="mb-2" />
                                            <h5>Achievements</h5>
                                        </div>
                                    </a>
                                </div>
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 pressBox">
                                            <img src={pressImage} alt="news" className="mb-2" />
                                            <h5>Press Release</h5>
                                        </div>
                                    </a>
                                </div>

                                <div className="newsIcon shadow-lg">
                                    <img src={newsIcon} alt="news" />
                                </div>
                            </div>
                        </div>

                        <div className="col-md-12 col-lg-4 d-flex align-items-stretch mb-3 mb-lg-0">
                            <div className="icon-box bg-sky w-100">
                                <h4 className="text-white text-uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Examination Result Class-5 and 8, Session-2026',
                                        'परीक्षा परिणाम कक्षा-5 और 8, सत्र-2026',
                                    )}
                                </h4>

                                <div id="carouselExampleFade" className="carousel slide carousel-fade" data-bs-ride="carousel">
                                    <div className="carousel-inner" id="corona_carousel">
                                        <div className="carousel-item active">
                                        <a
                                                href="https://rajshaladarpan.rajasthan.gov.in/Class5th_8thExam/Home/Result.aspx"
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <img
                                                    id="imgactivity1"
                                                    className="img-fluid"
                                                    src={resultImage}
                                                    alt="5th and 8th class result"
                                                />
                                            </a>
                                        </div>
                                    </div>
                                    <button
                                        className="carousel-control-prev"
                                        type="button"
                                        data-bs-target="#carouselExampleFade"
                                        data-bs-slide="prev"
                                    >
                                        <span className="carousel-control-prev-icon" aria-hidden="true" />
                                        <span className="visually-hidden">Previous</span>
                                    </button>
                                    <button
                                        className="carousel-control-next"
                                        type="button"
                                        data-bs-target="#carouselExampleFade"
                                        data-bs-slide="next"
                                    >
                                        <span className="carousel-control-next-icon" aria-hidden="true" />
                                        <span className="visually-hidden">Next</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="clients" className="clients">
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12 col-md-8 col-lg-9">
                            <div className="clients-slider swiper-container overflow-hidden">
                                <div className="swiper-wrapper align-items-center">
                                    {clientLinks.map((client) => (
                                        <div key={client.alt} className="swiper-slide shadow-md">
                                            <a
                                                href={client.href}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <img src={client.image} className="img-fluid" alt={client.alt} />
                                            </a>
                                        </div>
                                    ))}
                                </div>
                                <div className="swiper-pagination" />
                            </div>
                        </div>

                        <div className="col-sm-12 col-md-4 col-lg-3">
                            <a href="/calendar.aspx">
                                <img src={calendarImage} className="img-fluid shadow-lg calendar" alt="" />
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
