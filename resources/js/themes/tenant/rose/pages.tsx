import { createGlassThemePages } from '../shared/glass-pages';
import type { TenantThemeManifest } from '../types';
import manifest from './theme.json';

const rosePages = createGlassThemePages(manifest as TenantThemeManifest);

export default rosePages;
