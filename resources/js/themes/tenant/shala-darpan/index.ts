import type { TenantThemeManifest, TenantThemeModule } from '../types';
import HomeHero from './home-hero';
import HomeSections from './home-sections';
import Navigation from './navigation';
import PreviewCard from './preview';
import Shell from './shell';
import pages from './pages';
import './assets/css/animate.min.css';
import './assets/css/aos.css';
import './assets/css/bootstrap-icons.css';
import './assets/css/bootstrap.min.css';
import './assets/css/boxicons.min.css';
import './assets/css/responsive.css';
import './assets/css/style.css';
import './assets/css/swiper-bundle.min.css';
import './assets/css/custom.css';
import './assets/js/custom.js';
import manifest from './theme.json';

const themeManifest = manifest as TenantThemeManifest;

const theme: TenantThemeModule = {
    manifest: themeManifest,
    Shell,
    Navigation,
    HomeHero,
    HomeSections,
    PreviewCard,
    pages,
};

export default theme;
