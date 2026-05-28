import ministerEm from './assets/img/minister-em.png';
import heroBg from './img/hero-bg.jpg';
import type { TenantThemeHomeHeroProps } from '../types';

export default function ShalaDarpanThemeHomeHero(_: TenantThemeHomeHeroProps) {
    const minister = {
        image: ministerEm,
        title: 'Shri Madan Dilawar',
        subtitle: "Hon'ble Education Minister (Pri. & Sec. Edu., Sanskrit Edu.)",
        meta: 'Government of Rajasthan',
    };

    return (
        <section className="hero-wrap">
            <div className="container-fluid px-0">
                <div className="d-flex flex-column flex-lg-row">
                    <div className="hero-minister col-lg-3 d-flex flex-column justify-content-center align-items-center text-center px-3 px-lg-4 py-4 py-lg-5">
                        <img
                            src={minister.image}
                            alt={minister.title}
                            className="img-fluid hero-minister-photo"
                        />
                        <h5 className="mt-3 mb-1 text-warning fw-bold hero-minister-title">
                            {minister.title}
                        </h5>
                        <div className="hero-minister-subtitle">
                            {minister.subtitle}
                        </div>
                        <div className="hero-minister-meta mt-1">
                            {minister.meta}
                        </div>
                        <div className="mini-dots" aria-hidden="true">
                            <span />
                            <span />
                        </div>
                    </div>

                    <div className="hero-banner col-lg-9 overflow-hidden">
                        <img
                            src={heroBg}
                            alt="Integrated ShalaDarpan banner"
                            className="w-100 h-100"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
