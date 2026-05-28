import charity from './assets/img/charity.png';
import book from './assets/img/book.png';
import sanskritSchool from './assets/img/sanskrit_school.png';
import rte from './assets/img/rte.png';
import school from './assets/img/school.png';
import staff from './assets/img/stafff.png';
import citizen from './assets/img/citizen.png';
import students from './assets/img/students.png';
import news from './assets/img/news.png';
import circulars from './assets/img/circulars.png';
import achievements from './assets/img/achievements.png';
import press from './assets/img/press.png';
import newsIcon from './assets/img/news-icon.png';
import calendar from './assets/img/calendar.png';
import resultImage from './assets/images/5-8class-result-2026.jpg';
import portalSp from './assets/images/portalslider/portal-sp.png';
import missionBuniyaad from './assets/images/portalslider/mission-buniyaad-icon.jpg';
import bspPortal from './assets/images/portalslider/BSP-portal.jpg';
import portalScho from './assets/images/portalslider/portal-scho.jpg';
import portal9 from './assets/images/portalslider/portal-9.jpg';
import portal8th from './assets/images/portalslider/8th-board.png';
import balikaSainik from './assets/images/portalslider/BalikaSainik_Exam.jpg';
import portal11 from './assets/images/portalslider/portal-11.jpg';
import portalSports from './assets/images/portalslider/portal-sports.jpg';
import portal13 from './assets/images/portalslider/portal-13.jpg';
import portal13png from './assets/images/portalslider/portal-13.png';
import portal12 from './assets/images/portalslider/portal-12.jpg';
import portal3 from './assets/images/portalslider/portal-3.jpg';
import schoolElc from './assets/images/portalslider/schoolelclogo.jpg';
import portal4 from './assets/images/portalslider/portal-4.jpg';
import staffLogo from './assets/images/portalslider/staff-logo.jpg';
import nirmaanLogo from './assets/images/portalslider/Nirmaanlogo.png';
import vpmsLogo from './assets/images/portalslider/vpms.jpg';
import shalasambalan from './assets/images/portalslider/shalasambalan.jpg';
import mggs from './assets/images/portalslider/mggs.jpg';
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
import fitIndia from './assets/images/client/fitindclient11.jpeg';
import riseClient from './assets/images/client/riseclient11.jpg';
import type { TenantThemeHomeSectionsProps } from '../types';

const portalCards = [
    { href: 'https://gyansankalp.nic.in/Home/HomePage.aspx', image: charity, title: 'Gyan Sankalp Portal', tone: 'bg-brown' },
    { href: 'https://rajsmsa.nic.in/public/Default.aspx', image: book, title: 'Samagra Shiksha', tone: 'bg-sky' },
    { href: '/Public2/sanskrithome.aspx', image: sanskritSchool, title: 'SANSKRIT EDUCATION', tone: 'bg-tealgreen' },
    { href: 'http://rajpsp.nic.in/', image: rte, title: 'Private School Portal', tone: 'bg-orange' },
    { href: '/Public2/CitizenCorner/SchoolSearch_Dashboard.aspx', image: school, title: 'Schools', tone: 'bg-pink' },
    { href: '/Staff/default.aspx', image: staff, title: 'Staff', tone: 'bg-yellow' },
    { href: '/Public2/CitizenCorner/Default.aspx', image: citizen, title: 'Citizen', tone: 'bg-purple' },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/shalasamvad/Home/Homepage.aspx', image: students, title: 'Students', tone: 'bg-lightBlue' },
    { href: 'https://dashboards.rajasthanvsk.org/', image: rte, title: 'Vidya Samiksha Kendra', tone: 'bg-orange' },
];

const portalToneMap: Record<string, string> = {
    'bg-brown': '#7b2e00',
    'bg-sky': '#00aeef',
    'bg-tealgreen': '#2f4f4f',
    'bg-orange': '#cb5632',
    'bg-pink': '#9e0039',
    'bg-yellow': '#e4c100',
    'bg-purple': '#673fb1',
    'bg-lightBlue': '#227f87',
};

const portalSliderItems = [
    { href: 'https://rajshaladarpan.rajasthan.gov.in/SSPMS/HomePage.aspx', image: portalSp },
    { href: '/public2/missionbuniyaad/index.html', image: missionBuniyaad },
    { href: '../../BSP/Home/HomePage.aspx', image: bspPortal },
    { href: '../../BSP/Home/DBT_CommonLogin.aspx', image: portalScho },
    { href: '../BSF/Index.aspx', image: portal9 },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/Class5th_8thExam/Home/HomePage.aspx', image: portal8th },
    { href: '../../StudentApply/Home.aspx', image: balikaSainik },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/RajEExam/DElEd/Home/Home.aspx', image: portal11 },
    { href: '../../SportsNew/Home/Default.aspx', image: portalSports },
    { href: '../../NMMS/Home.aspx', image: portal13 },
    { href: '../../BSP/Home/DBT_CommonLogin.aspx', image: portal13png },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/shalasamvad/Home/Homepage.aspx', image: portal12 },
    { href: '../../InternShipNew/Home/Home.aspx', image: portal3 },
    { href: '../../Election-Commision/ELC_Landing_Page.aspx', image: schoolElc },
    { href: 'FreeTextBooks/Home.aspx', image: portal4 },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/staffapplication', image: staffLogo },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/Nirmaan', image: nirmaanLogo },
    { href: '../../VPMS/Homepage.aspx', image: vpmsLogo },
    { href: 'https://play.google.com/store/apps/details?id=in.nic.rajshaladarpan.rajshalasamblanapp&pcampaignid=web_share', image: shalasambalan },
    { href: 'https://rajshaladarpan.rajasthan.gov.in/SD1/StudentAdmission/Home/HomePage.aspx', image: mggs },
];

const clientLinks = [
    { href: 'http://manodarpan.mhrd.gov.in/', image: client01 },
    { href: 'http://rajasthan.gov.in/', image: client02 },
    { href: 'https://www.digitalindia.gov.in/', image: client03 },
    { href: 'https://www.mygov.in/', image: client04 },
    { href: 'https://www.education.gov.in/', image: client05 },
    { href: 'https://udiseplus.gov.in/', image: client06 },
    { href: 'http://www.ncert.nic.in/', image: client07 },
    { href: 'http://rajeduboard.rajasthan.gov.in/', image: client08 },
    { href: 'https://rajpsp.nic.in/', image: client09 },
    { href: 'http://www.nuepa.org/New/', image: client10 },
    { href: 'https://fitindia.nta.ac.in/', image: fitIndia },
    { href: 'https://diksha.gov.in/rj/', image: riseClient },
];

export default function ShalaDarpanThemeHomeSections({
    links,
}: TenantThemeHomeSectionsProps) {
    return (
        <>
            <section className="PortalsSection py-5">
                <div className="container">
                    <div className="main-heading">
                        <h2 className="mb-4">School Management Portals</h2>
                    </div>

                    <div className="row">
                        {portalCards.map((portal) => (
                            <div className="col-6 col-md-4 col-lg mb-3" key={portal.title}>
                                <div
                                    className={`portal-card p-3 text-center text-white ${portal.tone}`}
                                    style={{
                                        backgroundColor: portalToneMap[portal.tone] ?? '#7b2e00',
                                        minHeight: 175,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <a
                                        href={portal.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: '100%',
                                        }}
                                    >
                                        <img src={portal.image} className="mb-2" alt={portal.title} />
                                        <h3 className="text-white mb-0">{portal.title}</h3>
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>

                    <section id="clients1" className="clients mt-4">
                        <div className="row align-items-center">
                            <div className="col-sm-12 col-md-11 col-lg-10">
                                <div className="clients-slider swiper-container overflow-hidden">
                                    <div className="swiper-wrapper align-items-center">
                                        {portalSliderItems.map((item, index) => (
                                            <div key={`${String(item.href)}-${index}`} className="swiper-slide shadow-md">
                                                <a href={item.href} target="_blank" rel="noreferrer">
                                                    <img src={item.image} className="border-primary img-fluid" alt="" />
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="swiper-pagination" />
                                </div>
                            </div>
                            <div className="col-sm-12 col-md-1 col-lg-2 mt-3 mt-md-0" style={{ marginTop: 75 }}>
                                <a href="portals.aspx" className="btn viewMore btn-sm">
                                    View More <i className="bi bi-arrow-right" />
                                </a>
                            </div>
                        </div>
                    </section>
                </div>
            </section>

            <section id="icon-boxes" className="icon-boxes py-5 bg-white">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12 col-lg-8 d-flex align-items-stretch mb-5 mb-lg-0">
                            <div className="row newsSection position-relative w-100">
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 newsBox">
                                            <img src={news} alt="news" className="mb-2" />
                                            <h5>News</h5>
                                        </div>
                                    </a>
                                </div>
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 circularsBox">
                                            <img src={circulars} alt="news" className="mb-2" />
                                            <h5>Circulars</h5>
                                        </div>
                                    </a>
                                </div>
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 achievementsBox">
                                            <img src={achievements} alt="news" className="mb-2" />
                                            <h5>Achievements</h5>
                                        </div>
                                    </a>
                                </div>
                                <div className="col-md-12 col-lg-6 mb-4">
                                    <a href={links.login}>
                                        <div className="box bg-white shadow-lg text-center p-3 h-100 pressBox">
                                            <img src={press} alt="news" className="mb-2" />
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
                            <div className="icon-box bg-sky w-100 p-3">
                                <h4 className="text-white text-uppercase">परीक्षा परिणाम कक्षा-5 और 8, सत्र-2026</h4>
                                <div id="carouselExampleFade" className="carousel slide carousel-fade" data-bs-ride="carousel">
                                    <div className="carousel-inner" id="corona_carousel">
                                        <div className="carousel-item active">
                                            <a href="https://rajshaladarpan.rajasthan.gov.in/Class5th_8thExam/Home/Result.aspx" target="_blank" rel="noreferrer">
                                                <img id="imgactivity1" className="img-fluid" src={resultImage} alt="result" />
                                            </a>
                                        </div>
                                    </div>
                                    <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleFade" data-bs-slide="prev">
                                        <span className="carousel-control-prev-icon" aria-hidden="true" />
                                        <span className="visually-hidden">Previous</span>
                                    </button>
                                    <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleFade" data-bs-slide="next">
                                        <span className="carousel-control-next-icon" aria-hidden="true" />
                                        <span className="visually-hidden">Next</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="clients" className="clients py-4">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-sm-12 col-md-8 col-lg-9">
                            <div className="clients-slider swiper-container overflow-hidden">
                                <div className="swiper-wrapper align-items-center">
                                    {clientLinks.map((client, index) => (
                                        <div className="swiper-slide shadow-md" key={`${String(client.href)}-${index}`}>
                                            <a href={client.href} target="_blank" rel="noreferrer">
                                                <img src={client.image} className="img-fluid" alt="" />
                                            </a>
                                        </div>
                                    ))}
                                </div>
                                <div className="swiper-pagination" />
                            </div>
                        </div>
                        <div className="col-sm-12 col-md-4 col-lg-3 mt-3 mt-md-0" data-aos="zoom-in">
                            <a href="/calendar.aspx">
                                <img src={calendar} className="img-fluid shadow-lg calendar" alt="" />
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
