queryString = new URLSearchParams(window.location.search);

let email = queryString.get("email");
let token = queryString.get("token");

chrome.storage.sync.set({email});
chrome.storage.sync.set({token});
