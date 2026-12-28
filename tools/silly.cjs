// Gives Florida Man and Laggy Guy their badly pasted heads. Touches only their three pictures and
// their head entries in js/atlas.js. Run: node tools/silly.cjs tools/plain
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const root=path.join(__dirname,'..'),b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'silly.html'));
const file=path.join(root,'js/atlas.js');let src=fs.readFileSync(file,'utf8');const A=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1)),before=src.slice(0,src.indexOf('{'));
const first=JSON.parse(fs.readFileSync(path.join(__dirname,'heads.json')));
for(const k of ['florida','floridarun','laggy']){const i=A[k].findIndex(e=>e[0]=='head');const r=await p.evaluate(([k,o,e])=>silly(k,o,e),[k,'data:image/png;base64,'+fs.readFileSync(path.join(process.argv[2],k+'.png'),'base64'),first[k]]);fs.writeFileSync(path.join(root,'art',k+'.png'),Buffer.from(r.png.split(',')[1],'base64'));A[k][i]=r.entry}
fs.writeFileSync(file,before+JSON.stringify(A).replace(/\]\],/g,']],\n')+';\n');await b.close()})()
