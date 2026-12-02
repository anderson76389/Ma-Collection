// Comportements communs aux deux espaces Studio, sans dépendance externe.
export function createSearchRender({delay=90,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 let timer=null;
 return (element,render)=>{
   // Certains navigateurs tactiles déclenchent input avant de stabiliser le focus.
   const doc=element?.ownerDocument;
   if(doc&&doc.activeElement===doc.body)element.focus({preventScroll:true});
   if(timer!==null)clearTimer(timer);
   timer=setTimer(()=>{
     timer=null;
     if(element?.isConnected)render();
   },delay);
 };
}

// Un rafraîchissement du même écran ne doit pas faire perdre le clavier,
// le curseur ni la position de défilement. Les changements de page, eux,
// repartent en haut et n'essayent pas de restaurer un ancien contrôle.
export function captureView(body){
 const top=body.scrollTop,left=body.scrollLeft,active=body.ownerDocument.activeElement;
 const inside=active&&body.contains(active);
 const attrs=inside?[...active.attributes].filter(a=>a.name.startsWith('data-')||a.name==='id'||a.name==='name').map(a=>[a.name,a.value]):[];
 const tag=inside?active.tagName.toLowerCase():'';
 const type=inside?active.getAttribute('type'):null;
 const start=inside&&typeof active.selectionStart==='number'?active.selectionStart:null;
 const end=inside&&typeof active.selectionEnd==='number'?active.selectionEnd:null;
 return ()=>{
   if(attrs.length&&active&&!active.isConnected){
     const replacement=[...body.querySelectorAll(tag)].find(el=>!el.disabled&&el.getAttribute('type')===type&&attrs.every(([k,v])=>el.getAttribute(k)===v));
     if(replacement){
       replacement.focus({preventScroll:true});
       if(start!==null&&end!==null&&typeof replacement.setSelectionRange==='function'){
         try{replacement.setSelectionRange(start,end);}catch{}
       }
     }
   }
   body.scrollTop=top;body.scrollLeft=left;
 };
}

// Annuler uniquement notre transition précédente, jamais une autre animation
// du composant. Pas de délai avant les clics, de lecture de layout ou de timer.
const screenAnimations=new WeakMap();
export function animateScreen(body,{translate=true}={}){
 if(!body)return;
 screenAnimations.get(body)?.cancel();
 screenAnimations.delete(body);
 if(typeof body.animate!=='function'||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
 const from={opacity:.9},to={opacity:1};
 if(translate){from.transform='translateY(5px)';to.transform='translateY(0)';}
 const animation=body.animate([from,to],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
 screenAnimations.set(body,animation);
 return animation;
}

// Les scripts historiques utilisent le même mouvement, sans créer de
// ressource supplémentaire. Le fondu seul préserve les barres fixes.
if(typeof window!=='undefined'){
 window.MaCollectionMotion=Object.freeze({
  screen:body=>animateScreen(body,{translate:false})
 });
}

// Ne jamais détacher le champ de recherche actif : sur mobile, même un
// focus() immédiat sur un nouvel élément peut fermer le clavier virtuel.
// On remplace seulement ses voisins et les résultats, avec le même HTML
// produit par le renderer. Si la structure change, le rendu normal reprend.
export function renderView(body,markup){
 const doc=body.ownerDocument,active=doc.activeElement;
 if(!active||!body.contains(active)||!active.matches('input[type="search"]')){
   body.innerHTML=markup;return;
 }
 const keys=[...active.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name,a.value]);
 if(!keys.length){body.innerHTML=markup;return;}
 const template=doc.createElement('template');template.innerHTML=markup;
 const next=[...template.content.querySelectorAll('input[type="search"]')].find(el=>keys.every(([k,v])=>el.getAttribute(k)===v));
 if(!next){body.innerHTML=markup;return;}
 const pairs=[];
 let old=active,fresh=next;
 while(old!==body&&fresh!==template.content&&old&&fresh){
   if(old.tagName!==fresh.tagName){body.innerHTML=markup;return;}
   pairs.push([old,fresh]);old=old.parentNode;fresh=fresh.parentNode;
 }
 if(old!==body||fresh!==template.content){body.innerHTML=markup;return;}
 pairs.push([body,template.content]);
 // Descendre depuis la racine sans jamais déplacer l'ancêtre du champ.
 for(let i=pairs.length-1;i>0;i--){
   const [parent,newParent]=pairs[i],[child,newChild]=pairs[i-1];
   const before=[],after=[];let passed=false;
   for(const node of [...newParent.childNodes]){
     if(node===newChild){passed=true;continue;}
     (passed?after:before).push(node);
   }
   for(const node of [...parent.childNodes])if(node!==child)node.remove();
   child.before(...before);child.after(...after);
   if(child!==active){
     for(const a of [...child.attributes])if(!newChild.hasAttribute(a.name))child.removeAttribute(a.name);
     for(const a of [...newChild.attributes])if(child.getAttribute(a.name)!==a.value)child.setAttribute(a.name,a.value);
   }
 }
}
