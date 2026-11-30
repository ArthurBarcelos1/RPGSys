import {
  ref,
  set,
  get,
  update,
  remove,
  push,
  onValue,
  serverTimestamp,
  query as rtdbQuery,
  limitToLast,
} from "firebase/database";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  getDoc,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, rtdb, firestore } from "./firebase-config.js";

let currentUid = null;
let isReady = false;
let sessionActive = false;
let sessionStateAvailable = false;
let isChangingSession = false;
let isApplyingRemote = false;
let activeSheetId = "";
let campaignSheets = {};
let campaignPresence = {};
let campaignRolls = [];
let campaignSavingThrows = {};
let rtdbDebounceTimer = null;
let firestoreDebounceTimer = null;
let playerAccounts = [];
let playerAccountsLoaded = false;
let assignmentPickerSheetId = "";
let selectedPlayerUid = "";

const elStatusPill = document.getElementById("dm-status-pill");
const elErrorBox = document.getElementById("dm-error-banner");
const elPlayersList = document.getElementById("dm-players-list");
const elPlayersCount = document.getElementById("dm-players-count");
const elRollsFeed = document.getElementById("dm-rolls-feed");
const elEditingBanner = document.getElementById("dm-editing-banner");
const elEditingName = document.getElementById("dm-editing-name");
const elSheetPlaceholder = document.getElementById("dm-sheet-placeholder");
const elSheetCard = document.getElementById("sheet-card");
const elBtnNewSheet = document.getElementById("dm-btn-new-sheet");
const elBtnClearRolls = document.getElementById("dm-btn-clear-rolls");
const elBtnSessionLock = document.getElementById("dm-btn-session-lock");
const elBtnLogout = document.getElementById("dm-btn-logout");
const elSessionStatus = document.getElementById("dm-session-status");
const elDiceSyncStatus = document.getElementById("dm-dice-sync-status");
const elRollsCount = document.getElementById("dm-rolls-count");
const elWeatherButtons = document.querySelectorAll(".dm-weather-btn");
const elPlayerPrev = document.getElementById("dm-player-prev");
const elPlayerNext = document.getElementById("dm-player-next");
const WEATHER_EVENTS = {
  dawn: "Amanhecer",
  dusk: "Anoitecer",
  rain: "Chuva",
  storm: "Tempestade",
};

function updatePlayerCarouselButtons() {
  if (!elPlayersList) return;
  if (elPlayerPrev) elPlayerPrev.disabled = elPlayersList.scrollLeft <= 2;
  if (elPlayerNext) {
    elPlayerNext.disabled =
      elPlayersList.scrollLeft + elPlayersList.clientWidth >= elPlayersList.scrollWidth - 2;
  }
}

elPlayerPrev?.addEventListener("click", () => {
  elPlayersList.scrollBy({ left: -Math.max(220, elPlayersList.clientWidth * 0.85), behavior: "smooth" });
});

elPlayerNext?.addEventListener("click", () => {
  elPlayersList.scrollBy({ left: Math.max(220, elPlayersList.clientWidth * 0.85), behavior: "smooth" });
});

elPlayersList?.addEventListener("scroll", updatePlayerCarouselButtons, { passive: true });

function setStatus(text, mode = "offline") {
  if (elStatusPill) {
    elStatusPill.textContent = text;
    elStatusPill.className = `mp-status-pill ${mode}`;
  }
  if (elDiceSyncStatus) {
    elDiceSyncStatus.textContent = text;
    elDiceSyncStatus.className = `dm-dice-sync-status ${mode}`;
  }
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

function renderSessionControl() {
  if (elSessionStatus) {
    if (!sessionStateAvailable) {
      elSessionStatus.textContent = "Estado da sessão indisponível";
    } else {
      elSessionStatus.textContent = sessionActive
        ? "Sessão ativa • edição liberada"
        : "Sessão encerrada • fichas bloqueadas";
    }
  }
  if (elBtnSessionLock) {
    elBtnSessionLock.textContent = sessionActive ? "Encerrar sessão" : "Iniciar sessão";
    elBtnSessionLock.setAttribute("aria-pressed", String(sessionActive));
    elBtnSessionLock.disabled = !isReady || !sessionStateAvailable || isChangingSession;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

function computeCAFromSheet(s) {
  const desScore = Number(s?.attributes?.des) || 0;
  const desMod = desScore === 0 ? 0 : Math.floor((desScore - 10) / 2);
  const armorName = s?.details?.armadura || "";
  let maxDes = Infinity;
  if (["Cota de Anéis", "Cota de Malha", "Cota de Talas", "Armadura de Placas"].includes(armorName)) maxDes = 0;
  else if (["Gibão de Peles", "Camisão de Malha", "Brunea", "Peitoral", "Meia-Armadura"].includes(armorName)) maxDes = 2;
  const effectiveDes = maxDes === 0 ? 0 : Math.min(desMod, maxDes);
  return (Number(s?.defense?.base) || 0) + effectiveDes + (Number(s?.defense?.escudo) || 0) + (Number(s?.defense?.outros) || 0);
}

async function saveToFirestore(sheetId, payload) {
  try {
    await setDoc(
      doc(firestore, "sheets", sheetId),
      {
        ...sanitizeSheetForCloud(payload),
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  } catch (err) {
    console.error("Erro ao salvar no Firestore:", err);
    showError(`Erro ao sincronizar ficha com o Firestore: ${err?.message || err}`);
  }
}

function applySheetToEditor(sheetId) {
  const sheet = campaignSheets[sheetId];
  if (!sheet || !window.rpgSheet) return;

  activeSheetId = sheetId;
  elSheetCard.hidden = false;
  elSheetPlaceholder.hidden = true;

  const charName = sheet.identity?.personagem || "Sem Nome";
  const playerName = sheet.identity?.jogador ? ` (${sheet.identity.jogador})` : "";
  elEditingName.textContent = `${charName}${playerName}`;
  elEditingBanner.hidden = false;

  isApplyingRemote = true;
  try {
    window.rpgSheet.applyRemoteState(sheet);
  } finally {
    isApplyingRemote = false;
  }

  renderPlayersList();
}

function clearEditorSelection() {
  activeSheetId = "";
  elSheetCard.hidden = true;
  elSheetPlaceholder.hidden = false;
  elEditingBanner.hidden = true;
}

function pushSelectedSheetToCloud(localState) {
  if (!isReady || !activeSheetId) return;
  const existing = campaignSheets[activeSheetId];
  const payload = {
    ...sanitizeSheetForCloud(localState),
    ownerUid: existing?.ownerUid || currentUid,
    ...(existing?.assignedPlayerUid
      ? {
          assignedPlayerUid: existing.assignedPlayerUid,
          assignedPlayerEmail: existing.assignedPlayerEmail || "",
        }
      : {}),
    updatedAt: Date.now(),
  };

  campaignSheets[activeSheetId] = payload;
  const charName = payload.identity?.personagem || "Sem Nome";
  const playerName = payload.identity?.jogador ? ` (${payload.identity.jogador})` : "";
  elEditingName.textContent = `${charName}${playerName}`;
  renderPlayersList();

  clearTimeout(rtdbDebounceTimer);
  rtdbDebounceTimer = setTimeout(async () => {
    try {
      await set(ref(rtdb, `campaign/sheets/${activeSheetId}`), payload);
    } catch (err) {
      showError(`Erro ao salvar ficha no RTDB: ${err?.message || err}`);
    }
  }, 120);

  clearTimeout(firestoreDebounceTimer);
  firestoreDebounceTimer = setTimeout(() => {
    saveToFirestore(activeSheetId, payload);
  }, 900);
}

async function adjustPlayerHP(sheetId, delta) {
  const sheet = campaignSheets[sheetId];
  if (!sheet) return;
  const nextCurrent = (Number(sheet.resources?.pv?.current) || 0) + delta;

  const updated = structuredClone(sheet);
  updated.resources = updated.resources || {};
  updated.resources.pv = updated.resources.pv || { current: 0, max: 0 };
  updated.resources.pv.current = nextCurrent;
  updated.updatedAt = Date.now();

  campaignSheets[sheetId] = updated;
  if (sheetId === activeSheetId && window.rpgSheet) {
    isApplyingRemote = true;
    try {
      window.rpgSheet.applyRemoteState(updated);
    } finally {
      isApplyingRemote = false;
    }
  }
  renderPlayersList();

  await update(ref(rtdb, `campaign/sheets/${sheetId}/resources/pv`), { current: nextCurrent });
  await saveToFirestore(sheetId, updated);
}

async function createNewSheet() {
  if (!isReady || !window.rpgSheet) {
    throw new Error("Aguarde a conexão com o Firebase antes de criar uma ficha.");
  }
  const sheetId = `npc_${Date.now().toString(36)}`;
  const payload = {
    ...sanitizeSheetForCloud(window.rpgSheet.createEmptyState()),
    ownerUid: currentUid,
    updatedAt: Date.now(),
  };
  await set(ref(rtdb, `campaign/sheets/${sheetId}`), payload);
  await saveToFirestore(sheetId, payload);
  campaignSheets[sheetId] = payload;
  applySheetToEditor(sheetId);
}

async function deleteSheet(sheetId, charName) {
  if (!confirm(`Excluir a ficha "${charName}" permanentemente?`)) return;
  await remove(ref(rtdb, `campaign/sheets/${sheetId}`));
  try {
    await deleteDoc(doc(firestore, "sheets", sheetId));
  } catch (err) {
    console.error("Ficha removida do RTDB, mas não do Firestore:", err);
    showError(`Ficha removida do Realtime Database, mas falhou ao remover do Firestore: ${err?.message || err}`);
  }
  if (activeSheetId === sheetId) {
    clearEditorSelection();
  }
}

function isSheetOwnerOnline(ownerUid) {
  if (!ownerUid) return false;
  return Boolean(campaignPresence[ownerUid]?.online);
}

function getAssignedPlayerUid(sheet) {
  return sheet?.assignedPlayerUid
    || (sheet?.ownerUid && sheet.ownerUid !== currentUid ? sheet.ownerUid : "");
}

async function loadPlayerAccounts() {
  if (playerAccountsLoaded) return;
  const accountsSnapshot = await getDocs(collection(firestore, "playerAccounts"));
  playerAccounts = accountsSnapshot.docs
    .map((accountDoc) => ({
      uid: accountDoc.id,
      email: accountDoc.get("email"),
    }))
    .filter((account) => typeof account.email === "string" && account.email.length > 0)
    .sort((a, b) => a.email.localeCompare(b.email));
  playerAccountsLoaded = true;
}

async function assignSheetToPlayer(sheetId, playerUid) {
  const account = playerAccounts.find((entry) => entry.uid === playerUid);
  const sheet = campaignSheets[sheetId];
  if (!account || !sheet) {
    throw new Error("Não foi possível localizar a ficha ou a conta selecionada.");
  }

  const [assignedSnapshot, legacyOwnerSnapshot] = await Promise.all([
    getDocs(query(collection(firestore, "sheets"), where("assignedPlayerUid", "==", playerUid))),
    getDocs(query(collection(firestore, "sheets"), where("ownerUid", "==", playerUid))),
  ]);
  const otherSheets = new Map();
  for (const snapshot of [assignedSnapshot, legacyOwnerSnapshot]) {
    for (const sheetDoc of snapshot.docs) {
      if (sheetDoc.id !== sheetId) otherSheets.set(sheetDoc.id, sheetDoc.data());
    }
  }

  if (otherSheets.size && !window.confirm(
    `Esta conta já possui ${otherSheets.size} outra(s) ficha(s). ` +
    "A atribuição vai deixá-las sem jogador, mas elas serão preservadas. Continuar?"
  )) {
    return;
  }

  const updatedAt = Date.now();
  const updates = {};
  const batch = writeBatch(firestore);

  for (const [otherSheetId, otherSheet] of otherSheets) {
    const unassignedSheet = {
      ...otherSheet,
      ownerUid: currentUid,
      assignedPlayerUid: "",
      assignedPlayerEmail: "",
      updatedAt,
    };
    updates[otherSheetId] = unassignedSheet;
    batch.set(doc(firestore, "sheets", otherSheetId), unassignedSheet, { merge: true });
  }

  const assignedSheet = {
    ...sheet,
    ownerUid: playerUid,
    assignedPlayerUid: playerUid,
    assignedPlayerEmail: account.email,
    updatedAt,
  };
  updates[sheetId] = assignedSheet;
  batch.set(doc(firestore, "sheets", sheetId), assignedSheet, { merge: true });

  await batch.commit();
  campaignSheets = { ...campaignSheets, ...updates };
  renderPlayersList();
  await update(ref(rtdb, "campaign/sheets"), updates);
  assignmentPickerSheetId = "";
  selectedPlayerUid = "";
  showError("");
}

function renderPlayersList() {
  if (!elPlayersList) return;
  elPlayersList.innerHTML = "";

  const entries = Object.entries(campaignSheets);
  if (elPlayersCount) elPlayersCount.textContent = String(entries.length);

  if (!entries.length) {
    elPlayersList.innerHTML = '<div class="mp-empty">Nenhum jogador conectado ainda. Assim que um jogador abrir a ficha, ele aparecerá aqui em tempo real.</div>';
    requestAnimationFrame(updatePlayerCarouselButtons);
    return;
  }

  entries.sort(([, a], [, b]) => {
    const na = (a.identity?.personagem || "zzz").toLowerCase();
    const nb = (b.identity?.personagem || "zzz").toLowerCase();
    return na.localeCompare(nb);
  });

  for (const [sheetId, sheet] of entries) {
    const card = document.createElement("div");
    const isSelected = sheetId === activeSheetId;
    card.className = `mp-player-card${isSelected ? " active-sheet" : ""}`;

    const assignedPlayerUid = getAssignedPlayerUid(sheet);
    const assignedPlayerEmail = sheet.assignedPlayerEmail
      || playerAccounts.find((account) => account.uid === assignedPlayerUid)?.email
      || "";
    const isOnline = assignedPlayerUid && isSheetOwnerOnline(assignedPlayerUid);
    const charName = sheet.identity?.personagem || "Sem Nome";
    const playerName = sheet.identity?.jogador || "Sem Jogador";
    const cls = sheet.identity?.classe || "Sem Classe";
    const race = sheet.identity?.raca || "Sem Raça";
    const lvl = sheet.status?.nivel || 0;
    const pvCur = sheet.resources?.pv?.current ?? 0;
    const pvMax = sheet.resources?.pv?.max ?? 0;
    const pvPct = pvMax > 0 ? Math.max(0, Math.min(100, (pvCur / pvMax) * 100)) : 0;
    const ca = computeCAFromSheet(sheet);
    const ini = sheet.defense?.iniciativa ?? 0;

    card.innerHTML = `
      <div class="mp-player-top">
        <div class="mp-player-title">
          <span class="mp-online-dot ${isOnline ? "on" : "off"}" title="${isOnline ? "Online" : "Offline"}"></span>
          <strong>${escapeHtml(charName)}</strong>
        </div>
        <span class="mp-player-meta">${escapeHtml(playerName)}</span>
      </div>

      <div class="mp-player-sub">${escapeHtml(race)} • ${escapeHtml(cls)} Nv. ${lvl}</div>
      <div class="mp-sheet-assignment${assignedPlayerUid ? " assigned" : ""}">
        ${assignedPlayerUid
          ? `Jogador: ${escapeHtml(assignedPlayerEmail || "atribuído")}`
          : "Ficha sem jogador atribuído"}
      </div>

      <div class="mp-player-stats">
        <div class="mp-hp-bar">
          <div class="mp-hp-fill" style="width: ${pvPct}%"></div>
          <span>PV: ${pvCur} / ${pvMax}</span>
        </div>
        <span class="mp-stat-tag">CA ${ca}</span>
        <span class="mp-stat-tag">INI ${ini >= 0 ? `+${ini}` : ini}</span>
      </div>
    `;

    const actions = document.createElement("div");
    actions.className = "mp-player-actions";

    for (const delta of [-5, -1, 1, 5]) {
      const hpBtn = document.createElement("button");
      hpBtn.type = "button";
      hpBtn.className = "tool-btn small-btn";
      hpBtn.textContent = delta > 0 ? `+${delta}` : `${delta}`;
      hpBtn.title = `${delta > 0 ? "Curar" : "Dano"} ${Math.abs(delta)} PV`;
      hpBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        adjustPlayerHP(sheetId, delta).catch((err) => {
          console.error("Erro ao atualizar PV:", err);
          showError(`Erro ao atualizar PV no Firebase: ${err?.message || err}`);
        });
      });
      actions.appendChild(hpBtn);
    }

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "tool-btn small-btn primary-btn";
    editBtn.textContent = isSelected ? "Editando" : "Abrir Ficha";
    editBtn.addEventListener("click", () => applySheetToEditor(sheetId));
    actions.appendChild(editBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "tool-btn small-btn danger";
    delBtn.textContent = "Excluir";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteSheet(sheetId, charName).catch((err) => {
        console.error("Erro ao excluir ficha:", err);
        showError(`Erro ao excluir ficha: ${err?.message || err}`);
      });
    });
    actions.appendChild(delBtn);

    const assignBtn = document.createElement("button");
    assignBtn.type = "button";
    assignBtn.className = "tool-btn small-btn primary-btn";
    assignBtn.textContent = "Atribuir ficha ao jogador";
    assignBtn.addEventListener("click", async (event) => {
      event.stopPropagation();
      if (assignmentPickerSheetId === sheetId) {
        assignmentPickerSheetId = "";
        selectedPlayerUid = "";
        renderPlayersList();
        return;
      }

      assignmentPickerSheetId = sheetId;
      selectedPlayerUid = "";
      renderPlayersList();
      try {
        await loadPlayerAccounts();
        renderPlayersList();
      } catch (err) {
        console.error("Erro ao carregar contas de jogadores:", err);
        showError(`Não foi possível listar os e-mails dos jogadores: ${err?.message || err}`);
        assignmentPickerSheetId = "";
        renderPlayersList();
      }
    });
    actions.appendChild(assignBtn);

    if (assignedPlayerUid) {
      actions.appendChild(createSavingThrowsControls(assignedPlayerUid));
    }

    if (assignmentPickerSheetId === sheetId) {
      const picker = document.createElement("div");
      picker.className = "mp-assignment-picker";

      if (!playerAccountsLoaded) {
        const loading = document.createElement("span");
        loading.className = "mp-assignment-empty";
        loading.textContent = "Carregando contas...";
        picker.appendChild(loading);
      } else if (!playerAccounts.length) {
        const empty = document.createElement("span");
        empty.className = "mp-assignment-empty";
        empty.textContent = "Adicione os e-mails dos jogadores à coleção playerAccounts no Firestore.";
        picker.appendChild(empty);
      } else {
        const select = document.createElement("select");
        select.setAttribute("aria-label", "E-mail do jogador");
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Selecione o e-mail...";
        select.appendChild(placeholder);
        for (const account of playerAccounts) {
          const option = document.createElement("option");
          option.value = account.uid;
          option.textContent = account.email;
          option.selected = account.uid === selectedPlayerUid;
          select.appendChild(option);
        }
        select.addEventListener("change", () => {
          selectedPlayerUid = select.value;
          confirmBtn.disabled = !selectedPlayerUid;
        });
        picker.appendChild(select);

        const confirmBtn = document.createElement("button");
        confirmBtn.type = "button";
        confirmBtn.className = "tool-btn small-btn primary-btn";
        confirmBtn.textContent = "Confirmar";
        confirmBtn.disabled = !selectedPlayerUid;
        confirmBtn.addEventListener("click", () => {
          assignSheetToPlayer(sheetId, selectedPlayerUid).catch((err) => {
            console.error("Erro ao atribuir ficha:", err);
            showError(`Não foi possível atribuir a ficha: ${err?.message || err}`);
          });
        });
        picker.appendChild(confirmBtn);
      }

      actions.appendChild(picker);
    }

    card.appendChild(actions);
    elPlayersList.appendChild(card);
  }
  requestAnimationFrame(updatePlayerCarouselButtons);
}

function renderRollsFeed() {
  if (!elRollsFeed) return;
  if (elRollsCount) elRollsCount.textContent = String(campaignRolls.length);
  elRollsFeed.innerHTML = "";
  if (!campaignRolls.length) {
    elRollsFeed.innerHTML = '<div class="mp-empty">Nenhuma rolagem registrada ainda.</div>';
    return;
  }

  const ordered = [...campaignRolls].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  for (const r of ordered) {
    const item = document.createElement("div");
    item.className = "mp-roll-item";
    const time = r.timestamp ? new Date(r.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "--:--";
    item.innerHTML = `
      <span class="mp-roll-time">[${time}]</span>
      <strong class="mp-roll-author">${escapeHtml(r.author || "Jogador")}</strong>
      <span class="mp-roll-label">${escapeHtml(r.label || "Teste")}:</span>
      <strong class="mp-roll-total">${r.total}</strong>
      <span class="mp-roll-detail">${escapeHtml(r.detailText || "")}</span>
    `;
    elRollsFeed.appendChild(item);
  }
}

async function hydrateFromFirestore() {
  try {
    const snap = await getDocs(collection(firestore, "sheets"));
    for (const d of snap.docs) {
      const rtdbSnap = await get(ref(rtdb, `campaign/sheets/${d.id}`));
      if (!rtdbSnap.exists()) {
        await set(ref(rtdb, `campaign/sheets/${d.id}`), sanitizeSheetForCloud(d.data()));
      }
    }
  } catch (err) {
    console.warn("Aviso ao carregar Firestore:", err);
    showError(`Erro ao importar fichas do Firestore: ${err?.message || err}`);
  }
}

async function initMaster(uid) {
  currentUid = uid;
  showError("");
  await hydrateFromFirestore();

  onValue(
    ref(rtdb, "campaign/presence"),
    (snap) => {
      campaignPresence = snap.val() || {};
      renderPlayersList();
    },
    (err) => showError(`Erro ao ler presença: ${err?.message || err}`)
  );

  onValue(
    ref(rtdb, "campaign/sheets"),
    (snap) => {
      const previousSheets = campaignSheets;
      campaignSheets = snap.val() || {};
      for (const [sheetId, sheet] of Object.entries(campaignSheets)) {
        if (sheet?.updatedAt && sheet.updatedAt !== previousSheets[sheetId]?.updatedAt) {
          saveToFirestore(sheetId, sheet);
        }
      }
      if (activeSheetId && campaignSheets[activeSheetId]) {
        applySheetToEditor(activeSheetId);
      } else if (!activeSheetId) {
        const firstId = Object.keys(campaignSheets)[0];
        if (firstId) applySheetToEditor(firstId);
        else clearEditorSelection();
      } else {
        clearEditorSelection();
      }
      renderPlayersList();
    },
    (err) => showError(`Erro ao ler fichas: ${err?.message || err}`)
  );

  onValue(
    ref(rtdb, "campaign/session/active"),
    (snap) => {
      sessionStateAvailable = true;
      sessionActive = snap.val() === true;
      renderSessionControl();
    },
    (err) => {
      console.error("Erro ao sincronizar estado da sessão:", err);
      sessionStateAvailable = false;
      renderSessionControl();
      showError(`Erro ao ler estado da sessão no Firebase: ${err?.message || err}`);
    }
  );

  onValue(
    ref(rtdb, "campaign/weatherEvent"),
    (snap) => {
      const weather = snap.val();
      elWeatherButtons.forEach((button) => {
        button.classList.toggle("active", Boolean(weather?.type && button.dataset.weather === weather.type));
      });
    },
    (err) => showError(`Erro ao sincronizar clima: ${err?.message || err}`)
  );

  onValue(
    ref(rtdb, "campaign/savingThrows"),
    (snap) => {
      campaignSavingThrows = snap.val() || {};
      renderPlayersList();
    },
    (err) => showError(`Erro ao sincronizar salvaguardas: ${err?.message || err}`)
  );

  onValue(
    rtdbQuery(ref(rtdb, "campaign/rolls"), limitToLast(30)),
    (snap) => {
      const data = snap.val() || {};
      campaignRolls = Object.values(data);
      renderRollsFeed();
    },
    (err) => {
      console.error("Erro ao sincronizar rolagens:", err);
      setStatus("Erro ao sincronizar rolagens", "offline");
      showError(`Erro ao sincronizar rolagens do Firebase: ${err?.message || err}`);
    }
  );

  isReady = true;
  setStatus("Mestre Online • Tempo Real", "master");
  renderSessionControl();
  renderPlayersList();
}

window.addEventListener("rpg:change", (event) => {
  if (isApplyingRemote) return;
  const localState = event.detail?.state || event.detail;
  if (!localState) return;
  pushSelectedSheetToCloud(localState);
});

window.addEventListener("rpg:roll", async (event) => {
  if (!isReady || !currentUid) {
    showError("A rolagem foi feita localmente, mas ainda não há conexão com o Firebase para sincronizá-la.");
    return;
  }
  const { label, total, detailText } = event.detail || {};
  const active = campaignSheets[activeSheetId];
  const author = active?.identity?.personagem ? `Mestre (${active.identity.personagem})` : "Mestre";
  try {
    await push(ref(rtdb, "campaign/rolls"), {
      uid: currentUid,
      author,
      label: String(label || "Teste"),
      total: Number(total) || 0,
      detailText: String(detailText || ""),
      timestamp: Date.now(),
    });
  } catch (err) {
    console.error("Erro ao sincronizar rolagem do Mestre:", err);
    showError(`Não foi possível salvar a rolagem no Realtime Database: ${err?.message || err}`);
  }
});

elBtnNewSheet?.addEventListener("click", () => {
  createNewSheet().catch((err) => showError(err?.message || "Erro ao criar ficha."));
});

elBtnClearRolls?.addEventListener("click", async () => {
  if (!isReady) {
    showError("Aguarde a conexão com o Firebase antes de limpar o histórico.");
    return;
  }
  try {
    await remove(ref(rtdb, "campaign/rolls"));
    showError("");
  } catch (err) {
    console.error("Erro ao limpar rolagens:", err);
    showError(`Erro ao limpar rolagens no Firebase: ${err?.message || err}`);
  }
});

elBtnSessionLock?.addEventListener("click", async () => {
  if (!isReady || !sessionStateAvailable || isChangingSession) return;
  isChangingSession = true;
  renderSessionControl();
  try {
    await set(ref(rtdb, "campaign/session/active"), !sessionActive);
    showError("");
  } catch (err) {
    console.error("Erro ao alterar estado da sessão:", err);
    showError(`Não foi possível ${sessionActive ? "encerrar" : "iniciar"} a sessão no Firebase: ${err?.message || err}`);
  } finally {
    isChangingSession = false;
    renderSessionControl();
  }
});

function normalizeSavingMarks(values) {
  return [0, 1, 2].map((index) => values?.[index] === true);
}

function createSavingThrowsControls(uid) {
  const saving = campaignSavingThrows[uid] || {};
  const enabled = saving.enabled === true;
  const successes = normalizeSavingMarks(saving.successes);
  const failures = normalizeSavingMarks(saving.failures);
  const controls = document.createElement("div");
  controls.className = "mp-saving-controls";

  const controlHeader = document.createElement("div");
  controlHeader.className = "mp-saving-controls-header";
  const toggleLabel = document.createElement("label");
  toggleLabel.className = "saving-toggle mp-saving-toggle";
  const toggleText = document.createElement("span");
  toggleText.textContent = "Salvaguardas";
  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.checked = enabled;
  toggle.disabled = !isReady;
  toggle.setAttribute("aria-label", `Ativar salvaguardas para ${uid}`);
  toggle.addEventListener("change", async (event) => {
    event.stopPropagation();
    if (!isReady) return;

    try {
      await set(ref(rtdb, `campaign/savingThrows/${uid}`), {
        enabled: toggle.checked,
        successes: successes.length === 3 ? successes : [false, false, false],
        failures: failures.length === 3 ? failures : [false, false, false],
        timestamp: Date.now(),
      });
      showError("");
    } catch (err) {
      console.error("Erro ao alterar salvaguardas:", err);
      showError(`Não foi possível alterar as salvaguardas: ${err?.message || err}`);
      renderPlayersList();
    }
  });
  toggleLabel.append(toggleText, toggle);

  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "tool-btn small-btn saving-reset-btn";
  reset.textContent = "Zerar";
  reset.title = "Zerar os marcadores deste jogador, mesmo com as salvaguardas desativadas";
  reset.disabled = !isReady;
  reset.addEventListener("click", async (event) => {
    event.stopPropagation();
    try {
      await set(ref(rtdb, `campaign/savingThrows/${uid}`), {
        enabled: toggle.checked,
        successes: [false, false, false],
        failures: [false, false, false],
        timestamp: Date.now(),
      });
      showError("");
    } catch (err) {
      console.error("Erro ao resetar salvaguardas:", err);
      showError(`Não foi possível resetar as salvaguardas: ${err?.message || err}`);
      renderPlayersList();
    }
  });
  controlHeader.append(toggleLabel, reset);
  controls.appendChild(controlHeader);

  if (enabled) {
    const hint = document.createElement("span");
    hint.className = "saving-board-hint";
    hint.textContent = "Clique nos círculos para marcar o resultado.";
    controls.appendChild(hint);

    const board = document.createElement("div");
    board.className = "saving-board";
    for (const [result, values, label] of [
      ["successes", successes, "Sucesso"],
      ["failures", failures, "Falha"],
    ]) {
      const row = document.createElement("div");
      row.className = "saving-row";
      row.setAttribute("aria-label", label);
      const rowLabel = document.createElement("span");
      rowLabel.className = "saving-row-label";
      rowLabel.textContent = result === "successes" ? "SUCESSOS" : "FALHAS";
      row.appendChild(rowLabel);
      for (let index = 0; index < 3; index += 1) {
        const circle = document.createElement("button");
        circle.type = "button";
        circle.disabled = !isReady;
        circle.className = `saving-circle saving-master-circle${values[index] === true ? ` is-${result === "successes" ? "success" : "failure"}` : ""}`;
        circle.setAttribute("aria-label", `${label} ${index + 1}`);
        circle.title = `${label} ${index + 1}`;
        circle.addEventListener("click", async (event) => {
          event.stopPropagation();
          if (!isReady) return;
          try {
            await set(ref(rtdb, `campaign/savingThrows/${uid}/${result}/${index}`), values[index] !== true);
            showError("");
          } catch (err) {
            console.error("Erro ao marcar salvaguarda:", err);
            showError(`Não foi possível marcar a salvaguarda: ${err?.message || err}`);
            renderPlayersList();
          }
        });
        row.appendChild(circle);
      }
      board.appendChild(row);
    }
    controls.appendChild(board);
  }
  return controls;
}

elWeatherButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    if (!isReady) {
      showError("Aguarde a conexão com o Firebase antes de alterar o clima.");
      return;
    }

    const type = button.dataset.weather;
    if (!WEATHER_EVENTS[type]) return;

    elWeatherButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    try {
      await set(ref(rtdb, "campaign/weatherEvent"), {
        type,
        label: WEATHER_EVENTS[type],
        timestamp: Date.now(),
      });
      showError("");
    } catch (err) {
      console.error("Erro ao alterar o clima:", err);
      showError(`Não foi possível alterar o clima no Firebase: ${err?.message || err}`);
    }
  });
});

elBtnLogout?.addEventListener("click", async () => {
  if (!window.confirm("Deseja realmente sair da sua conta?")) return;
  elBtnLogout.disabled = true;
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Erro ao sair da conta:", err);
    showError(`Não foi possível sair da conta: ${err?.message || err}`);
    elBtnLogout.disabled = false;
  }
});

setStatus("Conectando...", "offline");

onAuthStateChanged(auth, (user) => {
  if (user) {
    getDoc(doc(firestore, "users", user.uid))
      .then((userSnapshot) => {
        const badge = userSnapshot.data()?.badge;
        if (badge !== "dm") {
          window.location.replace(badge === "player" ? "player.html" : "index.html");
          return;
        }
        if (!isReady) initMaster(user.uid);
      })
      .catch((err) => {
        console.error("Erro ao consultar perfil do Mestre:", err);
        showError(`Erro ao consultar seu perfil no Firestore: ${err?.message || err}`);
      });
    return;
  }
  window.location.replace("index.html");
});

