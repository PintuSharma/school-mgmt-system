import PreviewCard from '../ocean/theme-preview-card';
import type { TenantThemeManifest, TenantThemeModule } from '../types';
import HomeHero from './home-hero';
import HomeSections from './home-sections';
import Navigation from './navigation';
import Shell from './shell';
import './animate.min.css';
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
