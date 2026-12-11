export const IMMUTABLE: string;
export const ASSETS_SRC: string;
export type VercelRoute = Record<string, unknown>;
export function patchVercelConfig<T extends { routes: VercelRoute[] }>(input: T): T;
