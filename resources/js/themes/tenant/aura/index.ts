import type { TenantThemeManifest, TenantThemeModule } from '../types';
import HomeHero from './home-hero';
import HomeSections from './home-sections';
import HomeTestimonials from './home-testimonials';
import Navigation from './navigation';
import PreviewCard from './preview';
import Shell from './shell';
import pages from './pages';
import manifest from './theme.json';
import './assets/css/custom.css';

const themeManifest = manifest as TenantThemeManifest;

const theme: TenantThemeModule = {
    manifest: themeManifest,
    Shell,
    Navigation,
    HomeHero,
    PreviewCard,
    HomeSections,
    HomeTestimonials,
    pages,
};

export default theme;
