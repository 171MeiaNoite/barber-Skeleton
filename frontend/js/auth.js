const cadastroForm = document.getElementById("cadastroForm");

const loginForm = document.getElementById("loginForm");

const API_URL = "http://localhost:3001/api";

function limparNumero(valor) {

  if (!valor) return "";

  return valor.replace(/\D/g, "");

}

// ========================
// CADASTRO
// ========================

if (cadastroForm) {

  cadastroForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const formData = new FormData(cadastroForm);

    const user = {

      name: formData.get("name"),

      phone: limparNumero(
        formData.get("phone")
      ),

      cpf: limparNumero(
        formData.get("cpf")
      ),

      password: formData.get("password"),

    };

    try {

      const res = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(user),
        }
      );

      const data = await res.json();

      if (!res.ok) {

        alert(
          data.error || "Erro ao cadastrar"
        );

        return;
      }

      alert("Conta criada 🔥");

      window.location.href = "./login.html";

    } catch (error) {

      console.log(error);

      alert("Erro no servidor");

    }

  });

}

// ========================
// LOGIN
// ========================

if (loginForm) {

  loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const formData = new FormData(loginForm);

    const loginData = {

      login: limparNumero(
        formData.get("login")
      ),

      password: formData.get("password"),

    };

    try {

      const res = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(loginData),
        }
      );

      const data = await res.json();

      if (!res.ok) {

        alert(
          data.error || "Erro no login"
        );

        return;
      }

      localStorage.setItem(
        "shok_token",
        data.token
      );

      localStorage.setItem(
        "shok_user",
        JSON.stringify(data.user)
      );

      alert("Login realizado 🔥");

      window.location.href =
        "./usuario.html";

    } catch (error) {

      console.log(error);

      alert("Erro no servidor");

    }

  });

}