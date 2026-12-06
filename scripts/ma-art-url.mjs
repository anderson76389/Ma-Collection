/** Adresses Ma-Art : ancien Worker accepté à l'import, diffusion statique par défaut. */
export const MA_ART_LEGACY='https://ma-art.mailpromahe.workers.dev/';
export const MA_ART_STATIC='https://ma-art-images-static.mailpromahe.workers.dev/';
const MEDIA_PATH=/^media\/[a-z0-9.-]+\/[a-f0-9]{24}\.(?:png|jpe?g|webp|gifv?|avif|svg|bmp|mp4|webm|bin)$/i;
export function normalizeMaArtUrl(value){
  if(typeof value!=='string'||!value.startsWith(MA_ART_LEGACY))return value;
  const path=value.slice(MA_ART_LEGACY.length);
  return MEDIA_PATH.test(path)?MA_ART_STATIC+path:value;
}
