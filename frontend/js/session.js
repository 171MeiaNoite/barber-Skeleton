const token = localStorage.getItem("shok_token");
const userRaw = localStorage.getItem("shok_user");

if (!token || !userRaw) {
  window.location.href = "./login.html";
}

const user = JSON.parse(userRaw);

const welcomeUser = document.getElementById("welcomeUser");

if (welcomeUser) {
  welcomeUser.textContent = `Olá ${user.name} 👋`;
}

function logout() {
  localStorage.removeItem("shok_token");
  localStorage.removeItem("shok_user");
  window.location.href = "./login.html";
}