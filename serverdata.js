/**
Returns a count of how many port exploits the player has
*/
function playerNumportCount(ns) {
  let numportsCount = 0;
  if(ns.fileExists("SQLInject.exe")) {
    numportsCount++;
  }
  if(ns.fileExists("HTTPWorm.exe")) {
    numportsCount++;
  }
  if(ns.fileExists("BruteSSH.exe")) {
    numportsCount++;
  }
  if(ns.fileExists("FTPCrack.exe")){
    numportsCount++;
  }
  if(ns.fileExists("relaySMTP.exe")){
    numportsCount++;
  }
  return numportsCount;
}

/**
fetch servers from textfile, and filter out according to flag
*/
export function fetchServers(ns, flagString, verbose){
  const serverListFile = "serverlist.txt";
  const playerNumports = playerNumportCount(ns);
  const playerHackLvl = ns.getHackingLevel();
  const purchasedServerCache = ns.getPurchasedServers();

  let serverOutput = [];
  let boolOnlyMyServers = false;
  let boolOnlyNotMyServers = false;
  let boolOnlyHackable = false;
  let boolOnlyAttackable = false;
  let boolOnlyHosts = false;
  let boolOnlyShare = false;

  if(flagString == "--all") {

  } else if(flagString == "--my") {
    boolOnlyMyServers = true;
  } else if(flagString == "--notmy") {
    boolOnlyNotMyServers = true;
  } else if(flagString == "--hack") {
    boolOnlyHackable = true;
  } else if(flagString == "--attack") {
    boolOnlyAttackable = true;
  } else if(flagString == "--host") {
    boolOnlyHosts = true;
  } else if(flagString == "--share") {
    boolOnlyShare = true;
  } else {
    ns.tprintf("%s -> fetchServers -> flagString %s unknown!", ns.getScriptName(), flagString);
    return serverOutput;  
  }

  const serverInput = ns.read(serverListFile).trimEnd().split("\n");
  
  for(let i=0; i < serverInput.length; i++) {
    const hostName = serverInput[i];
    if( !ns.serverExists(hostName) ) {
      continue;
    } 

    let serverIsMine = (hostName == "home") ? true : false;
    for(let srv=0; srv < purchasedServerCache.length; srv++){
      if(serverIsMine) {
        break;
      }
      serverIsMine = (purchasedServerCache[srv] == hostName) ? true : false;
    }
    
    const serverMaxMoney = ns.getServerMaxMoney(hostName);
    const serverRequiredHack = ns.getServerRequiredHackingLevel(hostName);
    const serverHasRoot = ns.hasRootAccess(hostName);
    const serverMaxRam = ns.getServerMaxRam(hostName);
    const serverBackdoor = ns.getServer(hostName).backdoorInstalled
    const serverNumports = ns.getServerNumPortsRequired(hostName);
  
    if( boolOnlyMyServers && !serverIsMine ){
      continue; // not my server, skip
    }

    if( boolOnlyNotMyServers && serverIsMine) {
      continue; // my server, skip
    }

    if(boolOnlyHackable) {
      // hackable = nuked AND hacking level enough AND can grow money

      if(!serverHasRoot || playerHackLvl < serverRequiredHack || serverMaxMoney == 0 ) {
        continue; // not nuked OR not high enough level to hack OR zero money
      } 
    }

    if(boolOnlyAttackable) { 
      // attackable = possible to nuke OR backdoor
      if(serverIsMine) {
        continue;
      }

      if(
        (serverHasRoot || (!serverHasRoot && playerNumports < serverNumports)) &&
        (serverBackdoor || (!serverBackdoor && playerHackLvl < serverRequiredHack))
      ) {
        continue;
      }
    }
  
    if(boolOnlyHosts) {
      if(!serverIsMine || !serverHasRoot || serverMaxRam == 0) {
        continue; // not my server OR no root OR zero RAM
      }
    }

    if(boolOnlyShare) {
      // share = servers suitable for sharing RAM memory
      // target: a non-purchased server that has been nuked and has RAM memory

      if(serverIsMine || !serverHasRoot || serverMaxRam == 0) {
        continue;
      }
    }
    serverOutput.push(hostName);
  }
  serverOutput = serverOutput.sort();

  if(verbose) {
    ns.tprintf("%s -> fetchServers(flagString=%s, verbose=%s) =\n\tserverOutput.length = %i\n\tserverOutput = [%s...]\n ", 
      ns.getScriptName(), flagString, verbose, serverOutput.length, serverOutput.toString().slice(0, 50)
    );
  }
  return serverOutput;
}

/** 
Takes a string of servernames, and returns a string of servernames in sorted order according to flag 
*/
export function sortServers(ns, unsortedServers, sortBy, boolDescending, verbose) {
  let sortedServers = [];
  let boolSortByMoney = false;
  let boolSortByRam = false;
  const idxInvalid = -1;

  if(sortBy == "--money") {
    boolSortByMoney = true;
  } else if(sortBy == "--ram") {
    boolSortByRam = true;
  } else {
    return sortedServers;
  }

  let idx = 0, savedValue = 0, savedIdx = idxInvalid;
  while(unsortedServers.length > 0) {
    while(idx < unsortedServers.length) {
      let hostName = unsortedServers[idx];

      if(boolSortByMoney) {
        let serverMaxMoney = ns.getServerMaxMoney(hostName);
        if(
          (boolDescending && serverMaxMoney > savedValue) ||
          (!boolDescending && serverMaxMoney < savedValue) ||
          savedIdx == idxInvalid
        ) {
          savedValue = serverMaxMoney;
          savedIdx = idx;
        }
      } else if(boolSortByRam) {
        let serverMaxRam = ns.getServerMaxRam(hostName);
        if(
          (boolDescending && serverMaxRam > savedValue) ||
          (!boolDescending && serverMaxRam < savedValue) || 
          savedIdx == idxInvalid     
        ) {
          savedValue = serverMaxRam;
          savedIdx = idx;
        }
      }
      idx ++;
    }

    if(savedIdx == idxInvalid) {
      break; // no value was saved this time, break the loop.
    }

    sortedServers.push(unsortedServers[savedIdx]); // adds element to the end of sorted servers
    unsortedServers.splice(savedIdx, 1); // removes the same element from the unsorted servers
    idx = 0, savedValue = 0, savedIdx = idxInvalid; // reset temporary variables to continue running the loop
  }
  if(verbose) {
    ns.tprintf("%s -> sortServers(unsortedServers, verbose=%s) =\n\tsortedServers.length = %i\n\tsortedServers = [%s...]\n ", 
      ns.getScriptName(), verbose, sortedServers.length, sortedServers.toString().slice(0, 50)
    );
  }
  return sortedServers;
}

/**
creates a servertable in a textfile, and prints it out if verbose=true
*/
export async function createServerTable(ns, flagString, verbose) {
  const tableFilePath = "servertable.txt";
  const hackThreadsMoney = 1000000;
  const playerHackLvl = ns.getHackingLevel();
  const playerNumports = playerNumportCount(ns);

  // get servers
  const serverCache = fetchServers(ns, flagString, verbose);

  // wipe server table file
  let fileWriteCache = "SERVER TABLE\n";
  ns.write(tableFilePath, fileWriteCache, "w");

  for(let i=0; i < serverCache.length; i++) {
    let hostName = serverCache[i];
    let serverHandle = ns.getServer(hostName);
    let serverBaseSecurity = ns.getServerBaseSecurityLevel(hostName);
    let serverMinSecurity = ns.getServerMinSecurityLevel(hostName);
    let serverSecurity = ns.getServerSecurityLevel(hostName);
    let serverMoney = ns.getServerMoneyAvailable(hostName);
    let serverMaxMoney = ns.getServerMaxMoney(hostName);
    let serverGrowth = ns.getServerGrowth(hostName);
    let serverRequiredHack = ns.getServerRequiredHackingLevel(hostName);
    let serverNumPortsRequired = ns.getServerNumPortsRequired(hostName);
    let serverUsedRam = ns.getServerUsedRam(hostName);
    let serverMaxRam = ns.getServerMaxRam(hostName);
    let serverHasRoot = ns.hasRootAccess(hostName);
    let serverIsBackdoored = serverHandle.backdoorInstalled;
    let serverHackThreads = ns.hackAnalyzeThreads(hostName, hackThreadsMoney);
    let serverHackTime = Math.floor(ns.getHackTime(hostName) / 1000);
    let serverGrowTime = Math.floor(ns.getGrowTime(hostName) / 1000);
    let serverWeakTime = Math.floor(ns.getWeakenTime(hostName) / 1000);
  
    fileWriteCache = ns.sprintf("%s\n", hostName);
    ns.write(tableFilePath, fileWriteCache, "a");
    fileWriteCache = ns.sprintf("\tSECURITY\n\t\tBase %i / Max %i / Now %i\n", serverBaseSecurity, serverMinSecurity, serverSecurity);
    ns.write(tableFilePath, fileWriteCache, "a");
    if(serverMaxMoney > 0) {
      fileWriteCache = ns.sprintf("\tMONEY\n\t\t$NOW %s / $MAX %s / +$%s\n", ns.formatNumber(serverMoney), ns.formatNumber(serverMaxMoney), ns.formatNumber(serverGrowth));
      ns.write(tableFilePath, fileWriteCache, "a");   
      fileWriteCache = ns.sprintf("\tHack Threads @ $%s\n\t\t%f\n", ns.formatNumber(hackThreadsMoney), serverHackThreads);
      ns.write(tableFilePath, fileWriteCache, "a"); 
      fileWriteCache = ns.sprintf("\tTime (s)\n\t\tHack %s / Grow %s / Weak %s\n", ns.formatNumber(serverHackTime), ns.formatNumber(serverGrowTime), ns.formatNumber(serverWeakTime));
      ns.write(tableFilePath, fileWriteCache, "a");  
    }
    fileWriteCache = ns.sprintf("\tHACKING\n\t\tYou %i %s Server %i\n", playerHackLvl, playerHackLvl >= serverRequiredHack ? ">=" : "<", serverRequiredHack);
    ns.write(tableFilePath, fileWriteCache, "a"); 
    fileWriteCache = ns.sprintf("\tACCESS\n\t\tROOT %s / BACKDOOR %s\n", serverHasRoot ? true : false, serverIsBackdoored ? true : false);
    ns.write(tableFilePath, fileWriteCache, "a");
    fileWriteCache = ns.sprintf("\tNumports Required\n\t\tYou %i %s Server %i\n", playerNumports, playerNumports >= serverNumPortsRequired ? ">=" : "<", serverNumPortsRequired);
    ns.write(tableFilePath, fileWriteCache, "a"); 

    if(serverMaxRam > 0) {
      fileWriteCache = ns.sprintf("\tRAM\n\t\tUsed %s / Max %s\n", ns.formatRam(serverUsedRam), ns.formatRam(serverMaxRam));
      ns.write(tableFilePath, fileWriteCache, "a");
    }
    ns.write(tableFilePath, "\n", "a");
  }

  if(verbose) {
    for(let secondsLeft = 5; secondsLeft > 0; secondsLeft--) {
      ns.tprintf("printing result in %i second(s)...", secondsLeft);
      await ns.sleep(1000);
    }
    ns.tprintf( ns.read(tableFilePath) );

    ns.tprintf("%s -> createServerTable(flagString=%s, verbose=%s) -> %i entries written to %s", 
      ns.getScriptName(), flagString, verbose, serverCache.length, tableFilePath
    );
  }
}

/**
create a list!
**/
export async function createServerList(ns, firstRun, hostnameToScan, excludeHostname, verbose) {
  const serverListFile = "serverlist.txt";

  if( !ns.serverExists(hostnameToScan) ) {
    return;
  }

  if(firstRun) {
    ns.write(serverListFile, hostnameToScan + "\n", "w"); //wipe file, clean slate.
  }

  const scanResult = ns.scan(hostnameToScan);

  for(let i = 0; i < scanResult.length; i++){
    const thisServerName = scanResult[i];
    if(thisServerName == excludeHostname) {
      continue;
    }

    ns.write(serverListFile, thisServerName + "\n", "a"); // append hostname of server
    await createServerList(ns, false, thisServerName, hostnameToScan, verbose);
  }

  if(firstRun && verbose) {
    for(let secondsLeft = 5; secondsLeft > 0; secondsLeft--) {
      ns.tprintf("printing result in %i second(s)...", secondsLeft);
      await ns.sleep(1000);
    }

    ns.tprintf( ns.read(serverListFile) );
  }
}

/**
this does something 
**/
export async function createServerTree(ns, firstRun, hostToScan, excludeHost, hostPath, verbose){
  const treeFile = "servertree.txt";
  let outputHostPath = hostPath;

  if( !ns.serverExists(hostToScan)){
    return;
  }

  if(firstRun) {
    ns.write(treeFile, hostToScan + "\n", "w");
  }

  let scanResult = ns.scan(hostToScan);
  outputHostPath = outputHostPath.concat(hostToScan + "/");

  for(let i = 0; i < scanResult.length; i++){
    let thisServerName = scanResult[i];
    if(thisServerName == excludeHost) {
      continue;
    }

    ns.write(treeFile, outputHostPath + thisServerName + "\n", "a"); // append line
    createServerTree(ns, false, thisServerName, hostToScan, outputHostPath, verbose);
  }

  if(firstRun && verbose) {
    for(let secondsLeft = 5; secondsLeft > 0; secondsLeft--) {
      ns.tprintf("printing result in %i second(s)...", secondsLeft);
      await ns.sleep(1000);
    }

    ns.tprintf( ns.read(treeFile) );
  }
  return;
}

/**
this does something 
*/
export function getHostPath(ns, hostToFind, verbose){
  const fileName = "servertree.txt";
  const fileCache = ns.read(fileName).trimEnd().split("\n");
  let returnPath = [];

  for(let i = 0; i < fileCache.length; i++){
    const thisLineString = fileCache[i];
    const thisServerString = thisLineString.split("/").pop();
  
    if(thisServerString == hostToFind) {
      returnPath = thisLineString.split("/");
      break;
    }
  }

  if(verbose) {
    ns.tprintf("%s -> getHostPath(hostToFind=%s, verbose=%s) = returnPath = [%s]", 
      ns.getScriptName(), hostToFind, verbose, returnPath.toString()
    );
  }
  return returnPath;
}

/** @param {NS} ns */
export async function main(ns) { 
  if(ns.args.length >= 1 && ns.args[0] == "createtable") {
    let flagString = "";
    if(ns.args.length >= 2) {
      flagString = ns.args[1];
    }
    await createServerTable(ns, flagString, true);
  } else if(ns.args.length >= 1 && ns.args[0] == "createlist") {
    await createServerList(ns, true, "home", "", true);
  } else if(ns.args.length >= 1 && ns.args[0] == "createtree") {
    await createServerTree(ns, true, "home", "", "", true);
  } else if(ns.args.length >= 1 && ns.args[0] == "getpath") {
    let hostToFind = "";
    if(ns.args.length >= 2) {
      hostToFind = ns.args[1];
    }
    getHostPath(ns, hostToFind, true);
  }
}