// Run with Node 24. Each route is appended to a private copy of the game
// module in memory. No test hooks are included in the browser entry point.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const here=new URL('.',import.meta.url);
const root=fs.existsSync(new URL('../game.js',here))?new URL('../',here):new URL('../dist/',here);
const source=fs.readFileSync(new URL('game.js',root),'utf8');
const renderer='renderer=new T.WebGLRenderer({canvas,context:gl});';
assert(source.includes(renderer),'Update test renderer stub to match game startup');
const code=source.replaceAll("from './","from '"+root.href)
 .replace(renderer,'renderer={setPixelRatio(){},setSize(){}};');
const globals={};
globalThis.Image=class {decode(){return Promise.resolve()}};globalThis.fetch=async url=>({json:()=>JSON.parse(fs.readFileSync(url))});
const stub=new Proxy(function(){return stub},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:stub,set:()=>true});
const testCopy={querySelector:()=>null};
globalThis.document={getElementById:id=>id==='copy'?testCopy:stub,createElement:()=>({getContext:()=>stub,style:{}}),addEventListener:(name,fn)=>inputs[name]=fn,exitPointerLock:()=>{}};
globalThis.matchMedia=()=>({matches:false});globalThis.inputs={};globalThis.addEventListener=(name,fn)=>inputs[name]=fn;
globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.devicePixelRatio=1;
globalThis.localStorage={getItem:k=>globals[k],setItem:(k,v)=>globals[k]=v};
globalThis.requestAnimationFrame=globalThis.cancelAnimationFrame=()=>{};
globalThis.assert=assert;
for(const route of process.argv.includes('--profile')?['bench']:['town','crypt','bell','candle','press','roads','lock','items']){
 for(const k of Object.keys(globals))delete globals[k];
 const path=new URL('tests/'+route+'.js',here);
 const script=code+'\n'+fs.readFileSync(path,'utf8')+'\n//# sourceURL=mercy-'+route+'.mjs';
 await import('data:text/javascript;base64,'+Buffer.from(script).toString('base64'));
}
