import type { TenantThemeManifest, TenantThemeModule } from '../types';
import HomeHero from './home-hero';
import HomeTestimonials from './home-testimonials';
import Navigation from './navigation';
import PreviewCard from './preview';
import Shell from './shell';
import pages from './pages';
import manifest from './theme.json';
import './assets/css/custom.css';
import './assets/js/custom.js';

const themeManifest = manifest as TenantThemeManifest;

const theme: TenantThemeModule = {
    manifest: themeManifest,
    Shell,
    Navigation,
    HomeHero,
    PreviewCard,
    HomeTestimonials,
    pages,
};

export default theme;
