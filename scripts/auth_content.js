// Content script that runs on https://myclipboard.io/token/firefox/
// Reads the OAuth token and email from the page and stores them in extension storage.

let authDiv = document.querySelector("#myclipboard-auth");
if (authDiv) {
  let email = authDiv.dataset.email;
  let token = authDiv.dataset.token;

  if (email && token) {
    chrome.storage.sync.set({ email, token }, () => {
      // Replace page content with success message
      document.querySelector("#myclipboard-auth").closest(".container").innerHTML =
        '<h3>You Are Logged In!</h3><p class="text-muted">You may close this tab.</p>';
    });
  }
}
