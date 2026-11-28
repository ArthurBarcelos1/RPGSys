const campaignTab = document.getElementById("dm-tab-campaign");
const diceTab = document.getElementById("dm-tab-dice");
const campaignPanel = document.getElementById("dm-campaign-panel");
const dicePanel = document.getElementById("dm-dice-panel");

function activateMasterPanel(panelName) {
  const showDice = panelName === "dice";
  campaignPanel.hidden = showDice;
  dicePanel.hidden = !showDice;
  campaignTab.classList.toggle("active", !showDice);
  diceTab.classList.toggle("active", showDice);
  campaignTab.setAttribute("aria-selected", String(!showDice));
  diceTab.setAttribute("aria-selected", String(showDice));
}

campaignTab.addEventListener("click", () => activateMasterPanel("campaign"));
diceTab.addEventListener("click", () => activateMasterPanel("dice"));

const dieChoices = Array.from(document.querySelectorAll(".dm-die-choice"));
const dieImage = document.getElementById("dm-die-image");
const dieLabel = document.getElementById("dm-die-label");
const diceTotal = document.getElementById("dm-dice-total");
const diceDetail = document.getElementById("dm-dice-detail");
const diceCount = document.getElementById("dm-dice-count");
const diceModifier = document.getElementById("dm-dice-modifier");
const rollButton = document.getElementById("dm-btn-roll");
const resetRollButton = document.getElementById("dm-btn-reset-roll");
const syncStatus = document.getElementById("dm-dice-sync-status");

let selectedFaces = 20;
let isRolling = false;

function clampDiceCount(value) {
  return Math.max(1, Math.min(20, Math.trunc(Number(value) || 1)));
}

function updateRollButton() {
  const count = clampDiceCount(diceCount.value);
  diceCount.value = String(count);
  rollButton.textContent = `Rolar ${count}d${selectedFaces}`;
}

for (const choice of dieChoices) {
  choice.addEventListener("click", () => {
    selectedFaces = Number(choice.dataset.dieFaces);
    dieImage.src = choice.dataset.dieImage;
    dieImage.alt = `Dado de ${selectedFaces} faces`;
    dieLabel.textContent = `D${selectedFaces}`;
    for (const button of dieChoices) {
      const selected = button === choice;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    updateRollButton();
  });
}

document.querySelectorAll("[data-dice-count-change]").forEach((button) => {
  button.addEventListener("click", () => {
    diceCount.value = String(clampDiceCount(
      Number(diceCount.value) + Number(button.dataset.diceCountChange)
    ));
    updateRollButton();
  });
});

diceCount.addEventListener("input", updateRollButton);

rollButton.addEventListener("click", async () => {
  if (isRolling) return;

  const count = clampDiceCount(diceCount.value);
  const modifier = Math.trunc(Number(diceModifier.value) || 0);
  diceCount.value = String(count);
  diceModifier.value = String(Math.max(-100, Math.min(100, modifier)));
  if (Math.abs(modifier) > 100) {
    diceDetail.textContent = "O modificador deve estar entre -100 e 100.";
    return;
  }

  const rolls = Array.from(
    { length: count },
    () => Math.floor(Math.random() * selectedFaces) + 1
  );
  const subtotal = rolls.reduce((sum, value) => sum + value, 0);
  const total = subtotal + modifier;
  const modifierText = modifier === 0
    ? ""
    : ` ${modifier > 0 ? "+" : "−"} ${Math.abs(modifier)}`;
  const label = `Rolagem do Mestre (${count}d${selectedFaces}${modifierText})`;
  const detailText = `${count}d${selectedFaces}: [${rolls.join(" + ")}]${modifierText} = ${total}`;

  isRolling = true;
  rollButton.disabled = true;
  diceTotal.textContent = "…";
  diceDetail.textContent = "Os dados estão rolando...";
  dieImage.classList.remove("is-rolling");
  void dieImage.offsetWidth;
  dieImage.classList.add("is-rolling");

  window.dispatchEvent(new CustomEvent("rpg:roll", {
    detail: { label, total, detailText },
  }));

  await new Promise((resolve) => window.setTimeout(resolve, 850));
  diceTotal.textContent = String(total);
  diceDetail.textContent = detailText;
  dieImage.classList.remove("is-rolling");
  isRolling = false;
  rollButton.disabled = false;
});

resetRollButton.addEventListener("click", () => {
  if (isRolling) return;
  diceTotal.textContent = "—";
  diceDetail.textContent = "Escolha um dado para começar.";
});

updateRollButton();
