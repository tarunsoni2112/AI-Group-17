/**
 * Instahyre Auto Apply - Console Script
 * ------------------------------------
 * Paste this file's contents into the browser DevTools console on Instahyre.
 * It will look for "Apply" buttons in open job modals and click them.
 *
 * IMPORTANT:
 * - Use responsibly and review Instahyre's Terms of Service.
 * - You are responsible for any actions taken by this script.
 */

(() => {
  if (window.InstahyreAutoApply?.isRunning) {
    console.warn("InstahyreAutoApply is already running.");
    return;
  }

  const config = {
    applyButtonText: ["apply", "apply now"],
    notInterestedText: ["not interested"],
    clickDelayMs: 800,
    pollIntervalMs: 1200,
    stopAfterClicks: 50,
    debug: true,
  };

  let clickCount = 0;
  let isRunning = false;
  let timerId = null;
  let observer = null;

  const log = (...args) => {
    if (config.debug) console.log("[InstahyreAutoApply]", ...args);
  };

  const normalize = (text) =>
    text
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

  const matchesText = (el, list) => {
    const text = normalize(el.textContent || "");
    return list.some((item) => text === item || text.includes(item));
  };

  const visibleButtonEls = () =>
    Array.from(document.querySelectorAll("button, a"))
      .filter((el) => el.offsetParent !== null)
      .filter((el) => el.textContent && normalize(el.textContent).length);

  const findApplyButton = () =>
    visibleButtonEls().find((el) => matchesText(el, config.applyButtonText));

  const findNotInterested = () =>
    visibleButtonEls().find((el) => matchesText(el, config.notInterestedText));

  const clickApplyOnce = () => {
    if (clickCount >= config.stopAfterClicks) {
      log("Reached stopAfterClicks limit. Stopping.");
      stop();
      return;
    }

    const applyButton = findApplyButton();
    if (applyButton) {
      log("Clicking Apply button:", applyButton);
      applyButton.click();
      clickCount += 1;
      return;
    }

    const notInterested = findNotInterested();
    if (notInterested) {
      log("Apply button not found. Clicking Not Interested to move on.");
      notInterested.click();
    }
  };

  const startObserver = () => {
    observer = new MutationObserver(() => {
      if (timerId) return;
      timerId = setTimeout(() => {
        timerId = null;
        clickApplyOnce();
      }, config.clickDelayMs);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  };

  const start = () => {
    log("Starting InstahyreAutoApply...");
    clickApplyOnce();
    startObserver();
    isRunning = true;
  };

  const stop = () => {
    if (timerId) clearTimeout(timerId);
    if (observer) observer.disconnect();
    timerId = null;
    observer = null;
    isRunning = false;
    log("Stopped InstahyreAutoApply.");
  };

  window.InstahyreAutoApply = {
    start,
    stop,
    config,
    get clickCount() {
      return clickCount;
    },
    get isRunning() {
      return isRunning;
    },
  };

  start();
})();
