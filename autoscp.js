export function autoScp(ns, serverArray, scriptNameShare, scpSource, verbose) {
  let successCount = 0;
  
  for(let i = 0; i < serverArray.length; i++) {
    let scpDestination = serverArray[i];

    if(scpDestination == scpSource) {
      continue;
    }

    if(scpDestination == "home") {
      ns.tprintf("skipped scp - you might overwrite important files at home");
      continue;
    }
    
    if( ns.scp(scriptNameShare, scpDestination, scpSource) ){
      successCount++;
    }
  }

  if(verbose) {
    ns.tprintf("%s -> autoScp(serverArray[%i], scriptNameShare=%s, scpSource=%s, verbose=%s) = successCount = %i", 
      ns.getScriptName(), serverArray.length, scriptNameShare, scpSource, verbose, successCount
    );
  }
  return successCount;
}

/** @param {NS} ns */
export async function main(ns) {
  // don't add a posibility to call this from terminal, will result in fuck-up inevitably
}