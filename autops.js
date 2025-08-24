import {fetchServers} from 'serverdata.js'

export function autoPs(ns, serverResult) {
  let psCount = 0;

  for(let i = 0; i < serverResult.length; i++) {
    let thisHostName = serverResult[i];
    
    const ps = ns.ps(thisHostName);
    for(const script of ps) {
      ns.tprintf("pid %i at %s -> %s --t %i args: [%s]", script.pid, thisHostName, script.filename, script.threads, script.args)
      psCount ++;
    }
  }
  ns.tprintf("psCount = %i", psCount);
  return psCount;
}
/** @param {NS} ns */
export async function main(ns) {
  let serverResult = fetchServers(ns, "--all", true);
  autoPs(ns, serverResult);
}