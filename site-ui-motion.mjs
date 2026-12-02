// Comportements communs aux deux espaces Studio, sans dépendance externe.
export function createSearchRender({delay=90,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 let timer=null;
 return (element,render)=>{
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

export function animateScreen(body){
 for(const animation of body.getAnimations?.()||[])animation.cancel();
 if(typeof body.animate==='function'&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   body.animate([{opacity:.78,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:180,easing:'cubic-bezier(.16,1,.3,1)'});
 }
}
