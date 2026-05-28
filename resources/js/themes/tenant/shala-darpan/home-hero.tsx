import * as React from 'react';
import ministerCm from './assets/img/minister-cm.png';
import ministerEm from './assets/img/minister-em.png';
import bannerImage from './assets/img/banner.jpg';
import mygovBanner from './assets/img/mygov-examutsav.jpg';
import newGif from './images/new.gif';
import {
    pickLocalizedValue,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';

function toTickerItems(slides: TenantThemeHomeHeroProps['slides']) {
    const items = (Array.isArray(slides) ? slides : [])
        .map((slide) => pickLocalizedValue('en', slide.title_en, slide.title_hi))
        .filter(Boolean) as string[];

    return items.length > 0
        ? items
        : [
              'New Hindi Medium Section creation in MGGS Schools',
              'Detail Advertisment for PMShree School_28-04-2026',
              'Praveshotsav 2026-27 guideline to field',
              'Click here ==> Download, Verify and Print the Holistic Progress Report and Marksheets thru Shala Darpan Portal for Pre-Primary, 1-4, 6,7,9 and 11.',
          ];
}

export default function ShalaDarpanThemeHomeHero({
    slides = [],
}: TenantThemeHomeHeroProps) {
    const [activeMinisterIndex, setActiveMinisterIndex] = React.useState(0);
    const [activeHeroIndex, setActiveHeroIndex] = React.useState(0);
    const tickerItems = toTickerItems(slides);

    React.useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveMinisterIndex((value) => (value + 1) % 2);
        }, 5000);

        return () => window.clearInterval(timer);
    }, []);

    React.useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveHeroIndex((value) => (value + 1) % 2);
        }, 5000);

        return () => window.clearInterval(timer);
    }, []);

    const ministerSlides = [
        {
            image: ministerCm,
            title: 'Shri Bhajan Lal Sharma',
            subtitle: "Hon'ble Chief Minister",
            meta: 'Government of Rajasthan',
        },
        {
            image: ministerEm,
            title: 'Shri Madan Dilawar',
            subtitle: "Hon'ble Education Minister (Pri. & Sec. Edu., Sanskrit Edu.) -",
            meta: 'Government of Rajasthan',
        },
    ];

    const heroSlides = [
        {
            href: 'https://innovateindia1.mygov.in/',
            image: mygovBanner,
            alt: 'sliderbannerpage2',
        },
        {
            href: '#',
            image: bannerImage,
            alt: 'sliderbannerpage2',
        },
    ];

    return (
        <section>
            <div id="topbar" className="d-flex align-items-center topbar py-2 topbarDefault">
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12 col-md-12 col-lg-4">
                            <label className="switch">
                                <input type="checkbox" id="switch-theme" />
                                <span className="slider round" />
                            </label>
                            <div id="chcp_font_size" className="input-group d-inline">
                                <div className="btn-group">
                                    <button id="btn-decrease" className="btn btn-primary btn-sm" type="button">
                                        A-
                                    </button>
                                    <button id="btn-orig" className="btn btn-primary btn-sm" type="button">
                                        A
                                    </button>
                                    <button id="btn-increase" className="btn btn-primary btn-sm" type="button">
                                        A+
                                    </button>
                                </div>
                            </div>

                            <a href="javascript:void(0)" id="hrefOnlineUsers" className="text-underline link-info mx-2">
                                <u>Click Here To See</u>
                            </a>
                            <strong className="text-warning">
                                Online Users :
                                <span id="lblOnlineUsers" className="fw-bold" style={{ display: 'none' }} />
                            </strong>
                        </div>

                        <div className="col-sm-12 col-md-12 col-lg-8">
                            <div className="parent">
                                <span>
                                    <i className="bi bi-bell-fill" />
                                </span>
                            </div>
                            <div className="ticker__viewport pl-3">
                                <ul className="ticker__list" data-ticker="list">
                                    <marquee
                                        behavior="scroll"
                                        scrollAmount={4}
                                        onMouseOver={(event) => {
                                            const marquee = event.currentTarget as HTMLMarqueeElement;
                                            marquee.stop();
                                        }}
                                        onMouseOut={(event) => {
                                            const marquee = event.currentTarget as HTMLMarqueeElement;
                                            marquee.start();
                                        }}
                                    >
                                        {tickerItems.map((item, index) => (
                                            <li key={`${item}-${index}`} className="ticker__item" data-ticker="item">
                                                <img className="img-fluid newImg" src={newGif} alt="new" />
                                                <a
                                                    href={slides[index % Math.max(slides.length, 1)]?.primary_href ?? '#'}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    {item}
                                                </a>
                                            </li>
                                        ))}
                                    </marquee>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <section className="container">
                <div className="row">
                    <div className="col-md-12 col-lg-8">
                        <div className="leftBannerbgcolor d-flex">
                            <div className="leftBannercolor flex-shrink-0 col-md-12 col-lg-6 carousel slide carousel-fade" id="ministerSlider" data-bs-ride="carousel">
                                <div className="carousel-indicators">
                                    <button
                                        type="button"
                                        data-bs-target="#ministerSlider"
                                        data-bs-slide-to="0"
                                        className={activeMinisterIndex === 0 ? 'active' : ''}
                                        aria-current={activeMinisterIndex === 0 ? 'true' : undefined}
                                        aria-label="Slide 1"
                                        onClick={() => setActiveMinisterIndex(0)}
                                    />
                                    <button
                                        type="button"
                                        data-bs-target="#ministerSlider"
                                        data-bs-slide-to="1"
                                        className={activeMinisterIndex === 1 ? 'active' : ''}
                                        aria-label="Slide 2"
                                        onClick={() => setActiveMinisterIndex(1)}
                                    />
                                </div>

                                <div className="carousel-inner">
                                    {ministerSlides.map((slide, index) => (
                                        <div
                                            key={slide.title}
                                            className={`carousel-item ${index === activeMinisterIndex ? 'active' : ''}`}
                                        >
                                            <img
                                                src={slide.image}
                                                alt={slide.title}
                                                className="img-fluid"
                                            />
                                            <h5 className="yellowTxt mb-0">{slide.title}</h5>
                                            <p className="white-text">{slide.subtitle}</p>
                                            <p className="white-text">
                                                <strong>{slide.meta}</strong>
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    className="carousel-control-prev"
                                    type="button"
                                    data-bs-target="#ministerSlider"
                                    data-bs-slide="prev"
                                    onClick={() =>
                                        setActiveMinisterIndex((value) => (value === 0 ? 1 : 0))
                                    }
                                >
                                    <span className="carousel-control-prev-icon" aria-hidden="true" />
                                    <span className="visually-hidden">Previous</span>
                                </button>
                                <button
                                    className="carousel-control-next"
                                    type="button"
                                    data-bs-target="#ministerSlider"
                                    data-bs-slide="next"
                                    onClick={() =>
                                        setActiveMinisterIndex((value) => (value === 0 ? 1 : 0))
                                    }
                                >
                                    <span className="carousel-control-next-icon" aria-hidden="true" />
                                    <span className="visually-hidden">Next</span>
                                </button>
                            </div>

                            <div
                                id="heroCarousel"
                                data-bs-interval="5000"
                                className="carousel carousel-fade col-md-12 col-lg-6"
                                data-bs-ride="carousel"
                            >
                                <div className="carousel-indicators">
                                    <button
                                        type="button"
                                        data-bs-target="#heroCarousel"
                                        data-bs-slide-to="0"
                                        className={activeHeroIndex === 0 ? 'active' : ''}
                                        aria-current={activeHeroIndex === 0 ? 'true' : undefined}
                                        aria-label="Slide 1"
                                        onClick={() => setActiveHeroIndex(0)}
                                    />
                                    <button
                                        type="button"
                                        data-bs-target="#heroCarousel"
                                        data-bs-slide-to="1"
                                        className={activeHeroIndex === 1 ? 'active' : ''}
                                        aria-label="Slide 2"
                                        onClick={() => setActiveHeroIndex(1)}
                                    />
                                </div>
                                <div className="carousel-inner h-100">
                                    {heroSlides.map((slide, index) => (
                                        <div
                                            key={slide.alt}
                                            className={`carousel-item ${index === activeHeroIndex ? 'active' : ''}`}
                                        >
                                                <a
                                                    href={slide.href}
                                                    target={index === 0 ? '_blank' : undefined}
                                                    rel={index === 0 ? 'noreferrer' : undefined}
                                                    onClick={(event) => {
                                                        if (slide.href === '#') {
                                                            event.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    <img
                                                        src={slide.image}
                                                        alt={slide.alt}
                                                        className="img-fluid d-block w-100"
                                                    />
                                                </a>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </section>
    );
}
