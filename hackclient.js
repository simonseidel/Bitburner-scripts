export async function hackTarget(ns, targetHostname, moneyRatio, securityDelta) {
  const thisScriptName = ns.getScriptName();
  let myHostname = ns.getHostname();

  if( !ns.serverExists(targetHostname) ) {
    return;
  }

  ns.tprintf("%s -> myHostname=%s | targetHostname=%s | moneyRatio=%f | securityDelta=%f", thisScriptName, myHostname, targetHostname, moneyRatio, securityDelta);

  const serverMaxMoney = ns.getServerMaxMoney(targetHostname);
  const serverMinSecurityLvl = ns.getServerMinSecurityLevel(targetHostname);

  while(true){
    let serverMoneyAvailable = ns.getServerMoneyAvailable(targetHostname);
    let serverMoneyRatio = serverMoneyAvailable / serverMaxMoney;
    let serverSecurityLvl = ns.getServerSecurityLevel(targetHostname);
    let serverSecurityDelta = serverSecurityLvl - serverMinSecurityLvl;
 
    let weakenCondition = (serverSecurityDelta > securityDelta) ? true : false;
    let growCondition = (serverMoneyRatio < moneyRatio) ? true : false;

    ns.printf("serverMoneyRatio %f %s moneyRatio %f", serverMoneyRatio, serverMoneyRatio > moneyRatio ? ">" : "<=", moneyRatio);
    ns.printf("serverSecurityDelta %f %s securityDelta %f", serverSecurityDelta, serverSecurityDelta > securityDelta ? ">" : "<=", securityDelta);

    if(weakenCondition) {
      await ns.weaken(targetHostname);
    } else if(growCondition) {
      await ns.grow(targetHostname);
    } else {
      await ns.hack(targetHostname);
    }
  }
}

/** @param {NS} ns */
export async function main(ns) { 
  let targetHostname = "";
  let thresholdMoneyRatio = 1.0;
  let thresholdSecurityDelta = 0.0;

  if(ns.args.length >= 1) {
    targetHostname = ns.args[0];
  }
  if(ns.args.length >= 2) {
    thresholdMoneyRatio = ns.args[1];
  }
  if(ns.args.length >= 3) {
    thresholdSecurityDelta = ns.args[2];
  }

  await hackTarget(ns, targetHostname, thresholdMoneyRatio, thresholdSecurityDelta);
}