document.querySelector("#logout").addEventListener("click", () => {
    logout();
});

function logout() {
    logoutMessage = document.querySelector("#logout-message");
    chrome.storage.sync.set({email: "", token: ""}, () => {
        logoutMessage.hidden = false;
    });
}