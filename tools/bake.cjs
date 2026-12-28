// Draws every fighter part and packs them into art/*.png plus js/atlas.js.
// Run a web server in the repo on port 8123 first (python3 -m http.server 8123), then:
// node tools/bake.cjs (needs Playwright with Chromium)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
// The pictures in art/ have been edited by hand since, and this would paint over them.
if(!process.argv.includes('--paint-over-art')){console.log('Stopped: this would overwrite the hand-made pictures in art/. Add --paint-over-art if you really mean it.');process.exit(1)}
(async()=>{const root=path.join(__dirname,'..'),b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/tools/bake.html');const out={};
for(const k of await p.evaluate(()=>Object.keys(RIGS))){const r=await p.evaluate(k=>bake(k),k);fs.writeFileSync(path.join(root,'art',k+'.png'),Buffer.from(r.png.split(',')[1],'base64'));out[k]=r.parts}
fs.writeFileSync(path.join(root,'js/atlas.js'),'// Made by tools/bake.cjs. [name, parent, jointX, jointY, sheetX, sheetY, w, h, drawX, drawY]\nexport const ATLAS='+JSON.stringify(out).replace(/\]\],/g,']],\n')+';\n');for(const k of await p.evaluate(()=>Object.keys(STAGE)))fs.writeFileSync(path.join(root,'art',k+'.webp'),Buffer.from((await p.evaluate(k=>bakeStage(k),k)).split(',')[1],'base64'));await b.close()})()
