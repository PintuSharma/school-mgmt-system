import manifest from './theme.json';
import Shell from './shell';
import Navigation from './navigation';
import HomeHero from './home-hero';
import HomeSections from './home-sections';
import HomeTestimonials from './home-testimonials';
import PreviewCard from './preview';
import pages from './pages';
import './assets/css/custom.css';
import './assets/js/custom.js';
import type { TenantThemeManifest, TenantThemeModule } from '../types';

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
