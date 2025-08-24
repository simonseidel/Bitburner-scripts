import {createServerList, createServerTree} from 'serverdata.js'
import {getAttackTargetCount} from 'autoattack.js'
import {autoKill} from 'autokill.js'

/** @param {NS} ns */
export async function main(ns) {
  const verbose = false;
  const thisScriptName = ns.getScriptName();

  ns.disableLog("ALL");

  // kills old duplicate(s)!
  autoKill(ns, [ns.getHostname()], thisScriptName, verbose);

  while(true) {
    ns.printf("%s -> recreating server list...", thisScriptName);
    await createServerList(ns, true, "home", "", verbose);
    await ns.sleep(10*1000);

    ns.printf("%s -> recreating server tree...", thisScriptName);
    await createServerTree(ns, true, "home", "", "", verbose);
    await ns.sleep(10*1000);

    const attackTargetCount = getAttackTargetCount(ns);
    if(attackTargetCount > 0) {
      ns.tprintf("%s -> found %i potential attack target(s)!", thisScriptName, attackTargetCount);
    }
    await ns.sleep(10*1000);
  }
}