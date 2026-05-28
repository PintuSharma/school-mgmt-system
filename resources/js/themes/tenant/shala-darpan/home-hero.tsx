import ministerCm from './assets/img/minister-cm.png';
import ministerEm from './assets/img/minister-em.png';
import heroBg from './img/hero-bg.jpg';
import bookImage from './assets/img/book.png';
import * as React from 'react';
import type { TenantThemeHomeHeroProps } from '../types';

export default function ShalaDarpanThemeHomeHero({
    slides = [],
}: TenantThemeHomeHeroProps) {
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
            subtitle: "Hon'ble Education Minister (Pri. & Sec. Edu., Sanskrit Edu.)",
            meta: 'Government of Rajasthan',
        },
    ];
    const [activeMinisterIndex, setActiveMinisterIndex] = React.useState(0);

    React.useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveMinisterIndex((value) => (value + 1) % ministerSlides.length);
        }, 4500);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <section className="hero-wrap">
            <div className="container-fluid px-0">
                <div className="d-flex flex-column flex-lg-row">
                    <div className="hero-minister col-lg-3 p-4 p-lg-5 text-center">
                        <div className="mx-auto" style={{ maxWidth: 170 }}>
                            <img
                                src={ministerSlides[activeMinisterIndex].image}
                                alt={ministerSlides[activeMinisterIndex].title}
                                className="img-fluid"
                                style={{ maxWidth: 120, marginBottom: 14 }}
                            />
                            <h5 className="mb-1 text-warning fw-bold">
                                {ministerSlides[activeMinisterIndex].title}
                            </h5>
                            <div className="fs-6 text-white">
                                {ministerSlides[activeMinisterIndex].subtitle}
                            </div>
                            <div className="fs-6 text-white mt-1">
                                {ministerSlides[activeMinisterIndex].meta}
                            </div>
                        </div>
                        <div className="mini-dots" aria-hidden="true">
                            <span />
                            <span />
                        </div>
                    </div>

                    <div
                        className="hero-banner col-lg-9 position-relative overflow-hidden"
                        style={{
                            backgroundImage: `linear-gradient(90deg, rgba(7, 14, 76, 0.82), rgba(7, 14, 76, 0.32)), url(${heroBg})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    >
                        <div className="position-absolute top-0 end-0 p-3 p-lg-4">
                            <div className="rounded-circle bg-primary d-inline-flex align-items-center justify-content-center shadow-lg"
                                style={{ width: 160, height: 160, border: '10px solid #f0c21b', overflow: 'hidden' }}>
                                <img src={slides[0]?.image_url || heroBg} alt="" className="w-100 h-100" style={{ objectFit: 'cover' }} />
                            </div>
                        </div>

                        <div className="position-absolute bottom-0 start-0 p-4 p-lg-5" style={{ maxWidth: 640 }}>
                            <div className="d-inline-block bg-warning text-primary fw-bold px-4 py-2 fs-2" style={{ fontFamily: 'Georgia, serif' }}>
                                Integrated ShalaDarpan
                            </div>
                            <div className="mt-3 text-white fs-4" style={{ textShadow: '0 2px 6px rgba(0,0,0,.5)' }}>
                                Management Portal of Rajasthan School &amp; Staff
                            </div>
                            <img
                                src={bookImage}
                                alt=""
                                className="mt-4"
                                style={{ width: 150 }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
