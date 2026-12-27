import { createGlassThemePages } from '../shared/glass-pages';
import type { TenantThemeManifest } from '../types';
import manifest from './theme.json';

const sunrisePages = createGlassThemePages(manifest as TenantThemeManifest);

export default sunrisePages;
