import type { TenantThemeManifest, TenantThemeModule } from '../types';
import './assets/css/custom.css';
import './assets/js/custom.js';
import HomeHero from './home-hero';
import HomeSections from './home-sections';
import HomeTestimonials from './home-testimonials';
import Navigation from './navigation';
import pages from './pages';
import PreviewCard from './preview';
import Shell from './shell';
import manifest from './theme.json';

const themeManifest = manifest as TenantThemeManifest;

const theme: TenantThemeModule = {
    manifest: themeManifest,
    Shell,
    Navigation,
    HomeHero,
    HomeSections,
    HomeTestimonials,
    PreviewCard,
    pages,
};

export default theme;
