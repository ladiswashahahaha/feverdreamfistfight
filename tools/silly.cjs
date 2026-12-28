// Gives Florida Man, Laggy Guy and the Mall Cop their badly pasted parts. Touches only their pictures and
// those entries in js/atlas.js. Run: node tools/silly.cjs tools/plain [cop]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const root=path.join(__dirname,'..'),b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'silly.html'));
const file=path.join(root,'js/atlas.js');let src=fs.readFileSync(file,'utf8');const A=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1)),before=src.slice(0,src.indexOf('{'));
const first=JSON.parse(fs.readFileSync(path.join(__dirname,'heads.json')));
const JOBS=[['florida','head'],['floridarun','head'],['laggy','head'],['cop','head'],['cop','wF','copwheel']],only=process.argv.slice(3),sheets={};
for(const [k,part,look=k] of JOBS){if(only.length&&!only.includes(k))continue;const i=A[k].findIndex(e=>e[0]==part);const r=await p.evaluate(([k,o,e])=>silly(k,o,e),[look,sheets[k]||'data:image/png;base64,'+fs.readFileSync(path.join(process.argv[2],k+'.png'),'base64'),first[look]]);sheets[k]=r.png;A[k][i]=r.entry}
for(const k in sheets)fs.writeFileSync(path.join(root,'art',k+'.png'),Buffer.from(sheets[k].split(',')[1],'base64'));
fs.writeFileSync(file,before+JSON.stringify(A).replace(/\]\],/g,']],\n')+';\n');await b.close()})()
