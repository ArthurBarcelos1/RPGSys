import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, firestore } from "./firebase-config.js";

const form = document.getElementById("login-form");
const emailInput = document.getElementById("login-email");
const passwordInput = document.getElementById("login-password");
const submitButton = document.getElementById("login-submit");
const errorBox = document.getElementById("login-error");
let submitting = false;

function showError(message) {
  errorBox.textContent = message;
}

async function redirectByBadge(user) {
  console.info("[login] Autenticação concluída; consultando users/" + user.uid);
  const userSnapshot = await getDoc(doc(firestore, "users", user.uid));
  if (!userSnapshot.exists()) {
    throw new Error(`Documento users/${user.uid} não encontrado no Firestore.`);
  }

  const badge = userSnapshot.get("badge");
  console.info("[login] Badge lida do Firestore:", badge);
  if (badge === "dm") {
    window.location.replace("mestre.html");
  } else if (badge === "player") {
    window.location.replace("player.html");
  } else {
    throw new Error(`Badge inválida em users/${user.uid}: esperado "dm" ou "player".`);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitting = true;
  submitButton.disabled = true;
  showError("Autenticando...");

  const login = emailInput.value.trim();
  const password = passwordInput.value;

  if (!login) {
    showError("Informe seu usuário ou e-mail.");
    submitting = false;
    submitButton.disabled = false;
    return;
  }

  const email = login.includes("@") ? login : `${login}@gmail.com`;

  try {
    console.info("[login] Enviando credenciais ao Firebase Authentication.");
    const credential = await signInWithEmailAndPassword(auth, email, password);
    showError("Autenticado. Consultando seu perfil...");
    await redirectByBadge(credential.user);
  } catch (error) {
    const messages = {
      "auth/invalid-credential": "E-mail ou senha incorretos.",
      "auth/invalid-login-credentials": "E-mail ou senha incorretos.",
      "auth/invalid-email": "Informe um e-mail válido.",
      "auth/too-many-requests": "Muitas tentativas. Aguarde e tente novamente.",
      "auth/operation-not-allowed": "Ative o provedor E-mail/senha no Firebase Authentication.",
      "auth/network-request-failed": "Não foi possível conectar ao Firebase. Verifique sua conexão.",
      "permission-denied": "Firestore negou a leitura do seu perfil. Publique firebase/rules/firestore.rules.",
    };
    console.error("[login] Falha ao autenticar ou carregar o perfil:", error);
    showError(messages[error.code] || error.message || "Não foi possível entrar. Verifique o e-mail, a senha e a conexão.");
  } finally {
    submitting = false;
    submitButton.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (!user || submitting) return;
  redirectByBadge(user).catch((error) => {
    console.error("[login] Falha ao consultar o perfil salvo:", error);
    showError(error.message || "Não foi possível consultar o perfil da sua conta no Firestore.");
  });
});
