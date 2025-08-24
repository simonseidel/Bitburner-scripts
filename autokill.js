import {fetchServers} from 'serverdata.js'

/** 
Kills all
*/
export function autoKill(ns, serverArray, scriptNameToKill, verbose) {
  const myPid = ns.getRunningScript().pid;
  const myScriptName = ns.getScriptName();
  const isScriptKill = (scriptNameToKill.length > 0) ? true : false;
  let killCount = 0;

  for(let i = 0; i < serverArray.length; i++) {
    let thisHostName = serverArray[i];

    const ps = ns.ps(thisHostName);
    for(const script of ps) {
      if(isScriptKill && script.filename != scriptNameToKill) {
        continue;
      }

      if(script.pid == myPid) {
        if(verbose) {
          ns.tprintf("skipped killing this killscript");
        }
        continue; // don't KYS
      }
    
      if(ns.kill(script.pid)) {
        killCount ++;
      }
    }
  }
  
  if(verbose) {
    ns.tprintf("%s -> autoKill(serverArray[%i], scriptNameToKill=%s, verbose=%s) = killCount %i", 
      myScriptName, serverArray.length, scriptNameToKill, verbose, killCount
    );
  }
  return killCount;
}

/** @param {NS} ns */
export async function main(ns) {
  const verbose = true;

  let scriptNameToKill = "";
  if(ns.args.length >= 1) {
    scriptNameToKill = ns.args[0];
  }

  let serverArray = fetchServers(ns, "--all", verbose);
  autoKill(ns, serverArray, scriptNameToKill, verbose);
}
