chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id === undefined || !tab.url) return;

  const url = new URL(tab.url);
  const isDevinci =
    url.hostname === "devinci.fr" ||
    url.hostname.endsWith(".devinci.fr");

  if (url.protocol !== "https:" || !isDevinci) return;

  const tabId = tab.id;
  const css = {
    files: ["styles/focus-mode.css"],
    target: { tabId },
  };

  const isEnabled = (await chrome.action.getBadgeText({ tabId })) === "ON";

  if (isEnabled) {
    await chrome.scripting.removeCSS(css);
  } else {
    await chrome.scripting.insertCSS(css);
  }

  await chrome.action.setBadgeText({ tabId, text: isEnabled ? "OFF" : "ON" });
});