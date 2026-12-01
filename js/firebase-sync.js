import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  ref,
  set,
  get,
  push,
  onValue,
  onDisconnect,
  serverTimestamp,
  query as rtdbQuery,
  limitToLast,
} from "firebase/database";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { auth, rtdb, firestore } from "./firebase-config.js";

const SHEET_ID_KEY = "dnd5e_player_sheet_id_v1";

let currentUid = null;
let mySheetId = "";
let assignedPlayerEmail = "";
let isReady = false;
let sessionActive = false;
let sessionStateReady = false;
let sheetSyncStarted = false;
let isApplyingRemote = false;
let hasLoadedRollHistory = false;
const seenRollIds = new Set();
let rtdbDebounceTimer = null;
let hasLoadedWeather = false;
let weatherAnimationTimer = null;
let campaignSavingThrows = null;
let savingOverlayTimer = null;

const elStatusPill = document.getElementById("mp-status-pill");
const elErrorBox = document.getElementById("mp-error-banner");
const elSheetWrapper = document.querySelector(".sheet-wrapper");
const elSessionOverlay = document.getElementById("session-lock-overlay");
const elSessionTitle = document.getElementById("session-lock-title");
const elSessionMessage = document.getElementById("session-lock-message");
const elBtnLogout = document.getElementById("mp-btn-logout");

elBtnLogout?.addEventListener("click", async () => {
  if (!window.confirm("Deseja realmente sair da sua conta?")) return;
  elBtnLogout.disabled = true;
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Erro ao sair da conta:", err);
    window.alert(`Não foi possível sair da conta: ${err?.message || err}`);
    elBtnLogout.disabled = false;
  }
});

function setStatus(text, mode = "offline") {
  if (!elStatusPill) return;
  elStatusPill.textContent = text;
  elStatusPill.className = `mp-status-pill ${mode}`;
}

function showError(msg) {
  if (!elErrorBox) return;
  if (!msg) {
    elErrorBox.hidden = true;
    elErrorBox.textContent = "";
    return;
  }
  elErrorBox.textContent = msg;
  elErrorBox.hidden = false;
}

function renderSessionLock(message = "") {
  const canEdit = sessionStateReady && sessionActive && isReady;
  if (elSheetWrapper) {
    elSheetWrapper.inert = !canEdit || campaignSavingThrows?.enabled === true;
  }
  if (elSessionOverlay) elSessionOverlay.hidden = canEdit;

  if (canEdit) {
    setStatus("Online • Tempo Real", "player");
    showError("");
    return;
  }

  if (!sessionStateReady) {
    if (elSessionTitle) elSessionTitle.textContent = "Verificando sessão...";
    if (elSessionMessage) {
      elSessionMessage.textContent = message || "Aguarde enquanto confirmamos o estado da sessão com o Firebase.";
    }
    setStatus("Verificando sessão...", "offline");
  } else if (!sessionActive) {
    if (elSessionTitle) elSessionTitle.textContent = "Sessão não está ativa";
    if (elSessionMessage) {
      elSessionMessage.textContent = message || "A ficha ficará bloqueada até o Mestre iniciar a sessão.";
    }
    setStatus("Sessão não ativa", "offline");
  } else {
    if (elSessionTitle) elSessionTitle.textContent = "Conectando à sessão...";
    if (elSessionMessage) {
      elSessionMessage.textContent = message || "Carregando e sincronizando sua ficha com o Firebase.";
    }
    setStatus("Sessão ativa • carregando ficha", "offline");
  }
}

function showWeatherAnimation(weather) {
  const overlay = document.getElementById("weather-overlay");
  const icon = document.getElementById("weather-icon");
  const title = document.getElementById("weather-title");
  const detail = document.getElementById("weather-detail");
  if (!overlay || !icon || !title || !detail) return;

  const content = {
    dawn: { icon: "☀", title: "Amanhecer", detail: "A luz surge no horizonte" },
    dusk: { icon: "☾", title: "Anoitecer", detail: "As sombras tomam conta" },
    rain: { icon: "☂", title: "Chuva", detail: "A chuva começa a cair" },
    storm: { icon: "ϟ", title: "Tempestade", detail: "Uma tempestade desaba" },
  };
  const event = content[weather?.type];
  if (!event) return;

  clearTimeout(weatherAnimationTimer);
  overlay.hidden = false;
  overlay.dataset.weather = weather.type;
  overlay.classList.remove("is-visible");
  void overlay.offsetWidth;
  icon.textContent = event.icon;
  title.textContent = event.title;
  detail.textContent = event.detail;
  overlay.classList.add("is-visible");

  weatherAnimationTimer = setTimeout(() => {
    overlay.classList.remove("is-visible");
    setTimeout(() => {
      overlay.hidden = true;
    }, 280);
  }, 6000);
}

function renderSavingThrows(saving) {
  const overlay = document.getElementById("saving-overlay");
  if (!overlay) return;

  const savingEnabled = saving?.enabled === true;
  const enabled = sessionActive && savingEnabled;
  const canEdit = sessionStateReady && sessionActive && isReady;
  if (elSheetWrapper) elSheetWrapper.inert = !canEdit || savingEnabled;
  clearTimeout(savingOverlayTimer);
  if (enabled) {
    overlay.classList.remove("is-visible");
    overlay.hidden = false;
    void overlay.offsetWidth;
    requestAnimationFrame(() => {
      if (!overlay.hidden && sessionActive && campaignSavingThrows?.enabled === true) {
        overlay.classList.add("is-visible");
      }
    });
  } else {
    overlay.classList.remove("is-visible");
    if (!overlay.hidden) {
      savingOverlayTimer = setTimeout(() => {
        overlay.hidden = true;
      }, 500);
    }
    return;
  }

  overlay.querySelectorAll(".saving-row").forEach((row) => {
    const resultKey = row.dataset.savingResult;
    const results = saving[resultKey] || [];
    row.querySelectorAll(".saving-circle").forEach((circle, index) => {
      const activeClass = resultKey === "successes" ? "is-success" : "is-failure";
      circle.classList.toggle(activeClass, results[index] === true);
    });
  });
}

function sanitizeSheetForCloud(sheetState) {
  const payload = structuredClone(sheetState);
  if (
    typeof payload.avatar !== "string" ||
    (payload.avatar && !payload.avatar.startsWith("https://res.cloudinary.com/dvosyomdy/image/upload/"))
  ) {
    delete payload.avatar;
  }
  return payload;
}

function pushToCloud(localState) {
  if (!isReady || !sessionActive || !currentUid || !mySheetId) return;

  const payload = {
    ...sanitizeSheetForCloud(localState),
    ownerUid: currentUid,
    assignedPlayerUid: currentUid,
    assignedPlayerEmail,
    updatedAt: Date.now(),
  };

  clearTimeout(rtdbDebounceTimer);
  rtdbDebounceTimer = setTimeout(async () => {
    if (!sessionActive) return;
    try {
      await set(ref(rtdb, `campaign/sheets/${mySheetId}`), payload);
      setStatus("Online • Tempo Real", "player");
      showError("");
    } catch (err) {
      console.error("Erro ao sincronizar RTDB:", err);
      setStatus("Erro de sincronização", "offline");
      showError(`Erro ao salvar no Realtime Database: ${err?.message || err}`);
    }
  }, 120);
}

async function startPlayerSheetSync() {
  if (sheetSyncStarted || !sessionActive || !currentUid || !mySheetId) return;
  sheetSyncStarted = true;
  const sheetRef = ref(rtdb, `campaign/sheets/${mySheetId}`);
  try {
    const rtdbSnap = await get(sheetRef);
    let initial = rtdbSnap.exists() ? rtdbSnap.val() : null;
    if (!rtdbSnap.exists()) {
      try {
        const fsSnap = await getDoc(doc(firestore, "sheets", mySheetId));
        if (fsSnap.exists()) initial = sanitizeSheetForCloud(fsSnap.data());
      } catch (err) {
        console.warn("Não foi possível carregar a cópia da ficha no Firestore:", err);
        showError(`Aviso: não foi possível ler a cópia da ficha no Firestore: ${err?.message || err}`);
      }

      if (!initial && window.rpgSheet) {
        initial = sanitizeSheetForCloud(window.rpgSheet.getCloudPayload());
      }
      if (!sessionActive) {
        sheetSyncStarted = false;
        return;
      }

      const payload = {
        ...initial,
        ownerUid: currentUid,
        updatedAt: Date.now(),
      };
      await set(sheetRef, payload);
      initial = payload;
    }

    if (!sessionActive) {
      sheetSyncStarted = false;
      return;
    }

    if (initial && window.rpgSheet) {
      isApplyingRemote = true;
      try {
        window.rpgSheet.applyRemoteState(initial);
      } finally {
        isApplyingRemote = false;
      }
    }

    onValue(
      sheetRef,
      (snap) => {
        if (!snap.exists() || !window.rpgSheet) return;
        isApplyingRemote = true;
        try {
          window.rpgSheet.applyRemoteState(snap.val(), { flashVitality: true });
        } finally {
          isApplyingRemote = false;
        }
      },
      (err) => {
        console.error("Erro ao receber atualizações da ficha:", err);
        isReady = false;
        sheetSyncStarted = false;
        renderSessionLock(`Não foi possível sincronizar a ficha: ${err?.message || err}`);
        showError(`Erro ao receber atualizações da ficha: ${err?.message || err}`);
      }
    );

    isReady = true;
    renderSessionLock();
  } catch (err) {
    sheetSyncStarted = false;
    console.error("Erro ao conectar ficha:", err);
    isReady = false;
    if (err?.code === "PERMISSION_DENIED") {
      const message = "O Realtime Database bloqueou o acesso à ficha. Confirme se as regras publicadas permitem edição durante uma sessão ativa e se o banco pertence ao projeto correto.";
      renderSessionLock(message);
      showError(message);
    } else {
      const message = `Erro ao conectar ao Firebase: ${err?.message || err}`;
      renderSessionLock(message);
      showError(message);
    }
  }
}

async function initPlayerSync(uid, email) {
  currentUid = uid;
  const assignments = await getDocs(
    query(collection(firestore, "sheets"), where("assignedPlayerUid", "==", uid))
  );
  if (assignments.size > 1) {
    throw new Error("Há mais de uma ficha atribuída a esta conta. Peça ao Mestre para corrigir as atribuições.");
  }
  const assignment = assignments.docs[0];
  mySheetId = assignment?.id || uid;
  assignedPlayerEmail = assignment?.get("assignedPlayerEmail") || email || "";
  localStorage.setItem(SHEET_ID_KEY, mySheetId);

  const presRef = ref(rtdb, `campaign/presence/${uid}`);
  set(presRef, { online: true, sheetId: mySheetId, lastSeen: serverTimestamp() })
    .catch((err) => {
      console.error("Erro ao atualizar presença:", err);
      showError(`Erro ao atualizar presença no Firebase: ${err?.message || err}`);
    });
  onDisconnect(presRef)
    .set({ online: false, sheetId: mySheetId, lastSeen: serverTimestamp() })
    .catch((err) => {
      console.error("Erro ao configurar presença offline:", err);
      showError(`Erro ao configurar presença offline: ${err?.message || err}`);
    });

  onValue(
    ref(rtdb, "campaign/session/active"),
    (snap) => {
      sessionStateReady = true;
      sessionActive = snap.val() === true;
      renderSessionLock();
      renderSavingThrows(campaignSavingThrows);
      if (sessionActive) {
        startPlayerSheetSync();
      } else {
        clearTimeout(rtdbDebounceTimer);
      }
    },
    (err) => {
      console.error("Erro ao verificar estado da sessão:", err);
      sessionStateReady = false;
      sessionActive = false;
      renderSessionLock(`Não foi possível verificar se a sessão está ativa: ${err?.message || err}`);
      renderSavingThrows(campaignSavingThrows);
      showError(`Erro ao verificar sessão no Firebase: ${err?.message || err}`);
    }
  );

  onValue(
    ref(rtdb, "campaign/weatherEvent"),
    (snap) => {
      const weather = snap.val();
      if (!hasLoadedWeather) {
        hasLoadedWeather = true;
        return;
      }
      if (weather && sessionActive) showWeatherAnimation(weather);
    },
    (err) => {
      console.error("Erro ao sincronizar clima:", err);
      showError(`Erro ao sincronizar o clima da campanha: ${err?.message || err}`);
    }
  );

  onValue(
    ref(rtdb, `campaign/savingThrows/${currentUid}`),
    (snap) => {
      campaignSavingThrows = snap.val();
      renderSavingThrows(campaignSavingThrows);
    },
    (err) => {
      console.error("Erro ao sincronizar salvaguardas:", err);
      showError(`Erro ao sincronizar as salvaguardas da campanha: ${err?.message || err}`);
    }
  );

  onValue(
    rtdbQuery(ref(rtdb, "campaign/rolls"), limitToLast(30)),
    (snap) => {
      const rolls = snap.val() || {};
      const entries = Object.entries(rolls);
      if (!hasLoadedRollHistory) {
        for (const [rollId] of entries) seenRollIds.add(rollId);
        hasLoadedRollHistory = true;
        return;
      }

      for (const [rollId, roll] of entries) {
        if (seenRollIds.has(rollId)) continue;
        seenRollIds.add(rollId);
        if (sessionActive && roll?.uid !== currentUid) {
          window.dispatchEvent(new CustomEvent("rpg:remote-roll", { detail: roll }));
        }
      }
    },
    (err) => {
      console.error("Erro ao receber rolagens da campanha:", err);
      showError(`Erro ao sincronizar rolagens dos jogadores: ${err?.message || err}`);
    }
  );
}

window.addEventListener("rpg:change", (event) => {
  if (isApplyingRemote) return;
  const localState = event.detail?.state || event.detail;
  if (!localState) return;
  pushToCloud(localState);
});

window.addEventListener("rpg:roll", async (event) => {
  if (!isReady || !sessionActive || !currentUid) return;
  const { label, total, detailText } = event.detail || {};
  const s = window.rpgSheet?.getState();
  const author = s?.identity?.personagem || s?.identity?.jogador || "Jogador";
  try {
    await push(ref(rtdb, "campaign/rolls"), {
      uid: currentUid,
      sheetId: mySheetId,
      author,
      label: String(label || "Teste"),
      total: Number(total) || 0,
      detailText: String(detailText || ""),
      timestamp: Date.now(),
    });
  } catch (err) {
    console.error("Erro ao registrar rolagem:", err);
    showError(`Erro ao registrar rolagem no Firebase: ${err?.message || err}`);
  }
});

setStatus("Conectando...", "offline");

onAuthStateChanged(auth, (user) => {
  if (user) {
    getDoc(doc(firestore, "users", user.uid))
      .then((userSnapshot) => {
        const badge = userSnapshot.data()?.badge;
        if (badge !== "player") {
          window.location.replace(badge === "dm" ? "mestre.html" : "index.html");
          return;
        }
        if (!isReady) {
          initPlayerSync(user.uid, user.email || "").catch((err) => {
            console.error("Erro ao localizar ficha atribuída:", err);
            showError(`Não foi possível localizar sua ficha: ${err?.message || err}`);
          });
        }
      })
      .catch((err) => {
        console.error("Erro ao consultar perfil do jogador:", err);
        showError(`Erro ao consultar seu perfil no Firestore: ${err?.message || err}`);
      });
    return;
  }
  window.location.replace("index.html");
});
