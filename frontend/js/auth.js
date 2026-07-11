(function () {
  const TOKEN_KEY = "token";
  const USER_KEY = "user";

  function getStoredUser() {
    const user = localStorage.getItem(USER_KEY);
    if (!user) return null;

    try {
      return JSON.parse(user);
    } catch (error) {
      console.error("Invalid user data", error);
      return null;
    }
  }

  function updateAuthUI() {
    const user = getStoredUser();
    const usernameElements = [document.getElementById("username"), document.getElementById("settingsUsername")];
    const emailElements = [document.getElementById("userEmail"), document.getElementById("settingsEmail")];

    usernameElements.forEach((element) => {
      if (element) {
        element.textContent = user?.username || "User";
      }
    });

    emailElements.forEach((element) => {
      if (element) {
        element.textContent = user?.email || "";
      }
    });
  }

  function redirectToLogin() {
    const currentPage = window.location.pathname.split("/").pop();
    if (currentPage === "login.html" || currentPage === "register.html") {
      return;
    }

    window.location.replace("login.html");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      redirectToLogin();
      return;
    }

    updateAuthUI();
  });

  window.AuthModule = {
    getStoredUser,
    updateAuthUI,
    redirectToLogin,
  };
})();
