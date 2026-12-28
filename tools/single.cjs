// Packs the whole game into one file you can double-click.
// Run: node tools/single.cjs out.html (fetches esbuild through npx)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const root=path.join(__dirname,'..'),at=f=>path.join(root,f),b64=f=>fs.readFileSync(at(f)).toString('base64');
const type={png:'image/png',webp:'image/webp',mp3:'audio/mpeg',ttf:'font/ttf'},uri=f=>`data:${type[f.split('.').pop()]};base64,${b64(f)}`;
const files={};for(const d of ['art','sounds'])for(const f of fs.readdirSync(at(d)))files[`${d}/${f}`]=uri(`${d}/${f}`);
const js=execSync('npx -y esbuild@0.25.0 js/main.js --bundle --format=esm --minify --charset=utf8',{cwd:root,maxBuffer:1e8}).toString().replace(/<\/script/g,'<\\/script');
const css=fs.readFileSync(at('style.css'),'utf8').replace(/url\((fonts\/[^)]+)\)/g,(_,f)=>`url(${uri(f)})`);
const html=fs.readFileSync(at('index.html'),'utf8').replace(/<link rel="icon".*\n/,'').replace(/<link rel="stylesheet".*>/,()=>`<style>${css}</style>`).replace(/<script type="module".*<\/script>/,()=>`<script>window.FILES=${JSON.stringify(files)}</script><script type="module">${js}</script>`);
fs.writeFileSync(process.argv[2],html);
