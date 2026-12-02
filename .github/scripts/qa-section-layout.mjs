import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8877/';
try{
 for(const width of [320,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:width<500?740:900}});
  page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.MaCollectionStudio?.open&&window.MaCollectionProfileSuite?.open&&window.collectionData?.length>10);
  async function checkGroups(root,group,card,total,groupCount){
   const result=await page.locator(root).evaluate((el,{group,card})=>{
    const groups=[...el.querySelectorAll(group)];
    const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    return {viewport:innerWidth,overflow:el.scrollWidth-innerWidth,groups:groups.map(g=>({rect:rect(g),cards:[...g.querySelectorAll(card)].map(c=>({rect:rect(c),text:c.textContent.trim()}))}))};
   },{group,card});
   assert.equal(result.groups.length,groupCount,root+' rubriques');
   assert.equal(result.groups.reduce((n,g)=>n+g.cards.length,0),total,root+' outils');
   assert(result.overflow<=2,root+' débordement '+width);
   for(let i=0;i<result.groups.length;i++){
    const g=result.groups[i];assert(g.cards.length>0);
    assert(g.rect.left>=-2&&g.rect.right<=width+2,root+' groupe hors écran');
    if(i>0)assert(g.rect.top-result.groups[i-1].rect.bottom>=18,root+' rubriques trop serrées');
    for(let j=0;j<g.cards.length;j++){
     const a=g.cards[j].rect;
     assert(a.height>=70&&a.left>=-2&&a.right<=width+2,root+' carte hors écran '+JSON.stringify(a));
     for(let k=j+1;k<g.cards.length;k++){
      const b=g.cards[k].rect;
      const overlapX=Math.min(a.right,b.right)-Math.max(a.left,b.left);
      const overlapY=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
      assert(overlapX<=1||overlapY<=1,root+' cartes superposées');
     }
    }
   }
   return result.groups.map(g=>g.cards.length);
  }
  await page.evaluate(()=>window.MaCollectionStudio.open('accueil'));
  const root=page.locator('#mc-studio-root');
  await root.locator('.mc-studio-hub-group').first().waitFor();
  assert.deepEqual(await checkGroups('#mc-studio-root','.mc-studio-hub-group','.suite-tiles button',20,4),[6,3,5,6]);
  const actions=await root.locator('.mc-studio-hub-group .suite-tiles button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-hub-tab')||n.getAttribute('data-action')));
  assert.equal(actions.length,20);
  await root.locator('[data-action=close]').click();
  await root.waitFor({state:'hidden'});
  await page.evaluate(()=>window.MaCollectionProfileSuite.open('dashboard'));
  const suite=page.locator('#mc-profile-suite');
  await suite.locator('.mcps-dash-group').first().waitFor();
  await checkGroups('#mc-profile-suite','.mcps-dash-group','.mcps-tile',21,5);
  await suite.locator('.mcps-tile[data-suite-go=player]').click();
  await suite.locator('.mcps-choice').first().waitFor();
  const bounds=await suite.locator('.mcps-card').evaluateAll(cards=>cards.map(c=>{const r=c.getBoundingClientRect();return {left:r.left,right:r.right,w:innerWidth}}));
  assert(bounds.every(b=>b.left>=-2&&b.right<=b.w+2),'Panneau lecteur hors écran '+width);
  await suite.locator('[data-suite-close]').click();
  await suite.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('SECTION_LAYOUT_OK',width,'4 groupes Studio, 5 groupes profils, 41 outils');
  await page.close();
 }
}finally{await browser.close();}
