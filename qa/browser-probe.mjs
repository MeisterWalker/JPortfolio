import {Browser} from '../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
try{const b=await Browser.launch({extraArgs:['--disable-crashpad','--disable-breakpad','--disable-crash-reporter','--noerrdialogs']});console.log('Browser available');await b.close();}catch(e){console.error(e.message);process.exitCode=1;}
