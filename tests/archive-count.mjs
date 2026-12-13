import {existsSync} from 'node:fs';
// La seule absence tolérée est la liste historique 8690687.
export const expectedMissing=existsSync(new URL('../data/catalogue-archives/tmdb/8690687.json',import.meta.url))?[]:[8690687];
export const retained=262-expectedMissing.length;
