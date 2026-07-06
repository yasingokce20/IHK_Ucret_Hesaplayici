document.addEventListener("DOMContentLoaded", () => {
  const durumEl = document.getElementById("durum");
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab) return;
    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        func: () => !!document.querySelector("table.htCore.table-hover")
      },
      (results) => {
        const sayfadaMac = results?.[0]?.result === true;
        if (sayfadaMac) {
          durumEl.textContent = "✓ Aktif — Görev sayfasındasınız";
          durumEl.className = "status aktif";
        } else {
          durumEl.textContent = "— Görev sayfasında değilsiniz";
          durumEl.className = "status pasif";
        }
      }
    );
  });
});
