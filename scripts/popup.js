let copyBtn = document.querySelector("#copy-btn");
let copyIcon = document.querySelector("#copy-icon");
let refreshBtn = document.querySelector("#refresh-btn");
let refreshIcon = document.querySelector("#refresh-icon");
let pasteBtn = document.querySelector("#paste-btn");
let pasteInput = document.querySelector("#paste-input");
let pasteForm = document.querySelector("#paste-form");
let clipboardContents = document.querySelector("#clipboard-contents");

new ClipboardJS("#copy-btn");
if (!ClipboardJS.isSupported()) {
  copyBtn.hidden = true;
}

function openLoginPage() {
  let loginPageURL = "https://myclipboard.io/email/?oauth=firefox";
  chrome.tabs.create({ url: loginPageURL });
}

function updateClipboard() {
  chrome.storage.sync.get(["email", "token"], (creds) => {
    if (!creds.email || !creds.token) {
      openLoginPage();
    }
    let ajax = new XMLHttpRequest();
    ajax.onreadystatechange = () => {
      if (ajax.readyState == 4) {
        if (ajax.status == 401) {
          // Reprompt for creds if incorrect
          openLoginPage();
        } else if (ajax.status == 200) {
          clipboardContents.innerHTML = JSON.parse(ajax.responseText)[
            "contents"
          ];
          clipboardContents.innerHTML = urlify(clipboardContents.innerHTML);
        } else if (ajax.status == 429) {
          // Rate limiting
          clipboardContents.innerHTML =
            "You have made too many requests. Please wait a minute before trying again.";
        } else {
          // Internet connection error or server error
          clipboardContents.innerHTML =
            "Error Loading: Check Internet Connection";
        }
      }
    };
    ajax.open("POST", "https://myclipboard.io/api/clipboard/read/", true);
    form = new FormData();

    form.append("email", creds.email);
    form.append("token", creds.token);
    ajax.send(form);
  });
}

function showCopiedMessage() {
  if (copyIcon.className === "bi bi-check") {
    copyIcon.className = "bi bi-clipboard";
  } else {
    copyIcon.className = "bi bi-check";
    setTimeout(showCopiedMessage, 1500);
  }
}

copyBtn.addEventListener("click", () => {
  showCopiedMessage();
});

pasteBtn.addEventListener("click", () => {
  chrome.storage.sync.get(["email", "token"], (creds) => {
    // update clipboard
    let contents = pasteInput.value;

    let ajax = new XMLHttpRequest();
    ajax.onreadystatechange = () => {
      if (ajax.readyState == 4 && ajax.status == 200) {
        location.reload();
      }
    };

    ajax.open("POST", "https://myclipboard.io/api/clipboard/set/", true);
    let form = new FormData();

    form.append("email", creds.email);
    form.append("token", creds.token);
    form.append("contents", contents);
    ajax.send(form);
  });
});

function urlify(text) {
  // from https://stackoverflow.com/questions/3809401/what-is-a-good-regular-expression-to-match-a-url
  var urlRegex = new RegExp(
    /(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})/gi,
  );

  return text.replace(urlRegex, (url) => {
    return (
      '<a href="' + url + '" target="_blank" rel="noopener">' + url + "</a>"
    );
  });
}

// Fill the paste input with local device clipboard contents from service worker
function setPasteInput() {
  pasteInput.focus();
  // trigger the paste action
  document.execCommand("paste");
  // read the clipboard contents from the dummyPasteDiv
  let clipboardContents = pasteInput.innerText;
  console.log(clipboardContents);
}

// Reload on reload button
refreshBtn.addEventListener("click", () => {
  refreshIcon.className = "bi bi-check";
  location.reload();
});

// Show cloud contents
updateClipboard();
setPasteInput();
