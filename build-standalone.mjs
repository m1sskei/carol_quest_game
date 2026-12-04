import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const get=name=>readFile(new URL(name,root),'utf8');
let html=await get('src/shell.html');
const css=await get('src/style.css');
const files=['songs','charts','highlight','arcade','lyrics','pitch','audio','maps','art','progression','exhibit','game'];
let js='';
for(const file of files){
 const source=await get(`src/${file}.js`);
 js+=`\n/* ${file}.js */\n`+source.replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')+'\n';
}
html=html.replace('<link rel="stylesheet" href="src/style.css">',()=>`<style>${css}</style>`)
 .replace('<script type="module" src="src/game.js"></script>',()=>`<script type="module">${js}</script>`);
await writeFile(new URL('CAROL_QUEST_PLAY.html',root),html);
console.log('Standalone game built.');

let workshop=await get('chart-tool.html');
let workshopDeps='';
for(const file of ['songs','pitch']){
 const source=await get(`src/${file}.js`);
 workshopDeps+='\n'+source.replace(/^export /gm,'')+'\n';
}
workshop=workshop.replace(/<script type="module">\s*import[^\n]+\nimport[^\n]+\n/,()=>'<script type="module">'+workshopDeps);
await writeFile(new URL('CHART_WORKSHOP.html',root),workshop);
