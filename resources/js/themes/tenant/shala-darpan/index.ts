import PreviewCard from '../ocean/theme-preview-card';
import type { TenantThemeManifest, TenantThemeModule } from '../types';
import HomeHero from './home-hero';
import HomeSections from './home-sections';
import Navigation from './navigation';
import Shell from './shell';
import './assets/css/animate.min.css';
import './assets/css/aos.css';
import './assets/css/bootstrap-icons.css';
import './assets/css/bootstrap.min.css';
import './assets/css/boxicons.min.css';
import './assets/css/responsive.css';
import './assets/css/style.css';
import './assets/css/swiper-bundle.min.css';
import './theme.css';
import './theme-behavior';
import manifest from './theme.json';

const themeManifest = manifest as TenantThemeManifest;

const theme: TenantThemeModule = {
    manifest: themeManifest,
    Shell,
    Navigation,
    HomeHero,
    HomeSections,
    PreviewCard,
};

export default theme;
