import {getHostPath} from 'serverdata.js'
import {runTerminalCommand} from 'terminalcmd.js'

/**
1. find the path of a server.
2. follows / auto-connects the path to the target host
*/
export async function autoConnect(ns, targetHostname, verbose) {
  const startMs = Date.now();
  let fullPath = getHostPath(ns, targetHostname, verbose);

  if(fullPath.length == 0) {
    return;
  }

  for(let i = 0; i < fullPath.length; i++) {
    let pathPart = fullPath[i];
    await runTerminalCommand("connect" + " " + pathPart);
  }

  if(verbose) {
    const endMs = Date.now();

    ns.tprintf("%s -> autoConnect(targetHostname=%s, verbose=%s) -> executed in %i ms",
      ns.getScriptName(), targetHostname, verbose, endMs - startMs
    );
  }
}

/** @param {NS} ns */
export async function main(ns) {
  let targetHostname = "";
  if(ns.args.length >= 1) {
    targetHostname = ns.args[0];
  }

  await autoConnect(ns, targetHostname, true);
}