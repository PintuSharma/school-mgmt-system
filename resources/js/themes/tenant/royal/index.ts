import manifest from './theme.json';
import Shell from './shell';
import Navigation from './navigation';
import HomeHero from './home-hero';
import PreviewCard from './preview';
import type { TenantThemeModule } from '../types';

const theme: TenantThemeModule = {
    manifest,
    Shell,
    Navigation,
    HomeHero,
    PreviewCard,
};

export default theme;
