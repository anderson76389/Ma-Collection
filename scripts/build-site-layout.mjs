import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const names=[
  "accueil.css",
  "studio-avance.css",
  "studio-workspace.css",
  "studio-visual-parity.css",
  "studio-cinema-canvas.css",
  "accueil-visual-parity.css",
  "site-tools-navigation.css",
  "profile-suite.css",
  "custom-folders.css",
  "profile-editor.css",
  "profile-canvas.css",
  "accueil-cinematique.css",
  "ma-art-logos-mobile.css",
  "boutons-visuel.css",
  "barre-liquid-glass.css",
  "boutons-anti-debordement.css",
  "theme-kovelyx-violet.css",
  "preview-layout-fix.css",
  "studio-art-picker.css",
  "accueil-outils.css"
];
const files=names.map(n=>[n,readFileSync(new URL('styles/'+n,root),'utf8')]);
for(const [n,css] of files)if(/^\s*@(import|charset|namespace)\b/m.test(css))throw Error('CSS non concaténable : '+n);
const bundle="/* Généré par scripts/build-site-layout.mjs — ne pas modifier directement. */\n"+files.map(([n,css])=>"\n/* === "+n+" === */\n"+css.trimEnd()+"\n").join("");
let hash=2166136261;
for(let i=0;i<bundle.length;i++)hash=Math.imul(hash^bundle.charCodeAt(i),16777619)>>>0;
const version=hash.toString(16).padStart(8,'0');
const cssURL=new URL('site-layout.bundle.css',root),htmlURL=new URL('index.html',root);
const html=readFileSync(htmlURL,'utf8');
const pattern=/href="site-layout\.bundle\.css\?v=[a-f0-9]{8}"/;
if(!pattern.test(html))throw Error('Lien CSS groupé manquant');
const nextHtml=html.replace(pattern,'href="site-layout.bundle.css?v='+version+'"');
if(process.argv.includes('--check')){
 if(readFileSync(cssURL,'utf8')!==bundle||nextHtml!==html)throw Error('CSS groupé obsolète : exécuter node scripts/build-site-layout.mjs');
 console.log('SITE_LAYOUT_BUNDLE_OK',names.length,'feuilles dans une seule ressource');
}else{
 writeFileSync(cssURL,bundle);
 writeFileSync(htmlURL,nextHtml);
}
