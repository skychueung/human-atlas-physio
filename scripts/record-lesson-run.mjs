// Persist the raw JSON returned by a local Playwright CLI run-code command alongside its own screenshots.
// Usage from project root: ... --raw run-code --filename scripts/validate-tidal-breath.js | node scripts/record-lesson-run.mjs tidal-breath-lesson09
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const lesson=process.argv[2];
if(!lesson||!/^[a-z0-9]+(?:-[a-z0-9]+)*-lesson\d+$/.test(lesson))throw Error('Expected a numbered lesson directory');
const raw=readFileSync(0,'utf8');let report;
try{report=JSON.parse(raw);}catch{throw Error('CLI returned no JSON report: '+raw.slice(0,500));}
if(!new RegExp(`^output/playwright/${lesson}/(desktop|touch)-[0-9]+$`).test(report.dir)||!['passed','failed'].includes(report.status))throw Error('Unexpected report or evidence directory');
writeFileSync(resolve(report.dir,'acceptance.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(report.dir,report.status,report.failure??'',report.pointer??'',report.regressions??[]);
if(report.status!=='passed')process.exitCode=1;
