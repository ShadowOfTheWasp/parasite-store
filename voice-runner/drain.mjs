import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

// The workflow has already claimed its first job before installing inference.
const root=path.dirname(new URL(import.meta.url).pathname);
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'voice-drain-'));
const claimOutput=path.join(scratch,'claim-output');
const deadline=Date.now()+35*60*1000;
try{
 for(let count=0;count<12;count++){
  const rendered=spawnSync(process.execPath,[path.join(root,'queue.mjs'),'run'],{stdio:'inherit'});
  if(rendered.error||rendered.signal)throw new Error('Render process was interrupted.');
  if(Date.now()>=deadline||count===11)break;
  fs.writeFileSync(claimOutput,'',{mode:0o600});
  const claimed=spawnSync(process.execPath,[path.join(root,'queue.mjs'),'claim'],{stdio:'inherit',env:{...process.env,GITHUB_OUTPUT:claimOutput}});
  if(claimed.status!==0)throw new Error('Could not check for another waiting render.');
  if(!fs.readFileSync(claimOutput,'utf8').includes('has_job=true'))break;
 }
}finally{
 fs.rmSync(scratch,{recursive:true,force:true});
}
