function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function waitForElement(selector) {
    const doc = eval("document");
    let el = doc.querySelector(selector);
    while (!el) {
        await sleep(1000);
        el = doc.querySelector(selector);
    }
    return el;
}

export async function runTerminalCommand(command) {
    const terminalInput = await waitForElement('#terminal-input');
    terminalInput.value = command;

    const handler = Object.keys(terminalInput)[1];
    terminalInput[handler].onChange({target:terminalInput});
    terminalInput[handler].onKeyDown({keyCode:13,preventDefault:()=>null});
    terminalInput.dispatchEvent(new KeyboardEvent('keydown', {
        bubbles: true, cancelable: true, keyCode: 13
    }));
    terminalInput.dispatchEvent(new KeyboardEvent('keyup', {
        bubbles: true, cancelable: true, keyCode: 13
    }));
}

/** @param {NS} ns */
export async function main(ns) {

}