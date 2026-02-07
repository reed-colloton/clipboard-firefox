chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason == "install"){
    // Open onboarding page
    let newURL = "/templates/onboarding.html";
    chrome.tabs.create({ url: newURL });
  }
});
