import aura from './aura';
import colourtrend from './colourtrend';
import crest from './crest';
import edura from './edura';
import forest from './forest';
import halo from './halo';
import lavender from './lavender';
import nova from './nova';
import ocean from './ocean';
import prism from './prism';
import rose from './rose';
import royal from './royal';
import samsunDark from './samsun-dark';
import shalaDarpan from './shala-darpan';
import sunrise from './sunrise';
import type { TenantThemeManifest, TenantThemeModule } from './types';

export const tenantThemes: TenantThemeModule[] = [
    ocean,
    samsunDark,
    crest,
    colourtrend,
    shalaDarpan,
    sunrise,
    aura,
    nova,
    halo,
    forest,
    royal,
    prism,
    lavender,
    edura,
    rose,
];

export function resolveTenantTheme(key?: string): TenantThemeModule {
    return (
        tenantThemes.find((theme) => theme.manifest.key === key) ??
        tenantThemes[0]
    );
}

export function tenantThemeManifests(): TenantThemeManifest[] {
    return tenantThemes.map((theme) => theme.manifest);
}
