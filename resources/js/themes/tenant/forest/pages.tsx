import { createGlassThemePages } from '../shared/glass-pages';
import type { TenantThemeManifest } from '../types';
import manifest from './theme.json';

const forestPages = createGlassThemePages(manifest as TenantThemeManifest);

export default forestPages;
