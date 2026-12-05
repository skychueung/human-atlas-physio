// Read-only guard for the expansion loop. Report discrepancies; never restore or rewrite the originals.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root=new URL('../',import.meta.url),sha=b=>createHash('sha256').update(b).digest('hex');
const protectedFiles={
  'curriculum415/queue.json':'c5c2349b1148913c8fc1f1075a0430309afc812b0f023d4ed61e667b06acb8e7',
  'curriculum415/lesson04-oxygen.md':'0154e5f0378920cc8495144575ca247f8556907c1cda6e8027ea8301df533669',
  'output/playwright/oxygen-lesson04/acceptance.json':'c0c213f8d66ab005b3f2eb6dcfddfbc548aa9f1470954c84eb8eaf1484dd0f7f',
  'app/lesson/oxygenTimeline.ts':'9af3ac05acaa8eae482d3a3dd7fc94ac232c1938eef71683175f10b2b0ffcdd8',
  'app/lesson/oxygenAnatomy.ts':'0f44b927d5646fbdf3af41ba6521a3038809e7dba0655a4ed7431df5250749e7',
  'app/lesson/oxygenFlow.ts':'1b8ffaed1c102acf14c4efef379c905b8ee9b96ef72df8a12eee80778bdf7502',
  'app/lesson/OxygenHUD.tsx':'cb954da3b220f4ea7004e630cad4a03b6573d3e72a01bc9a7e046939bbfafb8f',
  'app/lesson/oxygen.css':'6f5fe2b61c3553cd342b892a6dc9f597dbc72d5b7504999c8c461f8338e1e3ae',
};
const staticBundle={
  'index.html':'654f0b6c0b556dbb4c1e8d10ac5a0a80147b0914962d7aa59d41fecba1cab85d',
  'assets/index-DhZu-yaW.js':'23a99b80af10df16dc168927b58412987f11ff76ef248a7e73f6eef43982d29d',
  'assets/index-B1HCmQDw.css':'a7318f70b49e4b31906d755616508aee659646e304b91d6ce5d428c3a7a2a3b9',
};
for(const [path,digest] of Object.entries(protectedFiles))assert.equal(sha(await readFile(new URL(path,root))),digest,path);
for(const [path,digest] of Object.entries(staticBundle)){
  const disk=await readFile(new URL('dist/'+path,root));assert.equal(sha(disk),digest,path);
  const url='http://127.0.0.1:3016/'+(path==='index.html'?'':path);
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(7000)});
  assert.equal(response.status,200,url);assert.ok(disk.equals(Buffer.from(await response.arrayBuffer())),`3016 returned different bytes for ${path}`);
}
console.log('Protected: original queue, lesson 04 sources and records; 3016 serves the original HTML, JS and CSS byte for byte.');
