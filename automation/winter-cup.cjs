'use strict';
// Keep the cup out of the league calendar, BET, and MVP ballots.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
function read(path) {
 return JSON.parse(execFileSync(process.platform==='win32'?'curl.exe':'curl',
  ['-4','-fsSL','--connect-timeout','6','--max-time','14','--retry','1','https://api-mf.rfs.ru/client/'+path],
  {maxBuffer:8e6,timeout:31000,windowsHide:true}));
}
const {update}=require(require('node:path').resolve('js/winter-data.js'));
async function main() {
 const path='winter-cup.json';
 const current=JSON.parse(fs.readFileSync(path));
 const next=await update(current,read);
 if(JSON.stringify(current)!==JSON.stringify(next)){
  fs.writeFileSync(path+'.tmp',JSON.stringify(next,null,2)+'\n');
  fs.renameSync(path+'.tmp',path);
 }
}
main().catch(e=>{console.warn(e.message);process.exitCode=1});
