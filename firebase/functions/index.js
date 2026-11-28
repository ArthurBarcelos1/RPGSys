const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");
const { HttpsError, onCall } = require("firebase-functions/v2/https");

initializeApp();

exports.loginWithCredentials = onCall(
  {
    cors: [
      "http://127.0.0.1:5500",
      "http://localhost:5500",
      "https://rpgsys-ae4bc.web.app",
      "https://rpgsys-ae4bc.firebaseapp.com",
    ],
  },
  async (request) => {
    const name = typeof request.data?.name === "string"
      ? request.data.name.trim().replace(/\s+/g, " ")
      : "";
    const password = typeof request.data?.password === "string"
      ? request.data.password
      : "";

    if (!name || !password) {
      throw new HttpsError("invalid-argument", "Nome e senha são obrigatórios.");
    }

    const snapshot = await getFirestore()
      .collection("users")
      .where("name", "==", name)
      .get();
    const matchingUser = snapshot.docs.find((userDoc) => {
      const profile = userDoc.data();
      return profile
      && typeof profile.password === "string"
        && profile.password === password;
    });
    if (!matchingUser) {
      throw new HttpsError("unauthenticated", "Credenciais inválidas.");
    }

    const profile = matchingUser.data();
    if (profile.badge !== "player" && profile.badge !== "dm") {
      throw new HttpsError("failed-precondition", "Badge inválido no cadastro.");
    }

    const customToken = await getAuth().createCustomToken(matchingUser.id, {
      badge: profile.badge,
    });
    return { customToken };
  }
);

