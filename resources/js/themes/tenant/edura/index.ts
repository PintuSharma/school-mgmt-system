import manifest from './theme.json';
import Shell from './shell';
import Navigation from './navigation';
import HomeHero from './home-hero';
import PreviewCard from './preview';
import HomeSections from './home-sections';
import './assets/css/custom.css';
import './assets/js/custom.js';
import type { TenantThemeManifest, TenantThemeModule } from '../types';

const themeManifest = manifest as TenantThemeManifest;

const theme: TenantThemeModule = {
    manifest: themeManifest,
    Shell,
    Navigation,
    HomeHero,
    PreviewCard,
    HomeSections,
};

export default theme;
