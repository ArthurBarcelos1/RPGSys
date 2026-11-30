const campaignTab = document.getElementById("dm-tab-campaign");
const diceTab = document.getElementById("dm-tab-dice");
const weatherTab = document.getElementById("dm-tab-weather");
const campaignPanel = document.getElementById("dm-campaign-panel");
const dicePanel = document.getElementById("dm-dice-panel");
const weatherPanel = document.getElementById("dm-weather-panel");

function activateMasterPanel(panelName) {
  const showDice = panelName === "dice";
  const showWeather = panelName === "weather";
  campaignPanel.hidden = showDice || showWeather;
  dicePanel.hidden = !showDice;
  weatherPanel.hidden = !showWeather;
  campaignTab.classList.toggle("active", panelName === "campaign");
  diceTab.classList.toggle("active", showDice);
  weatherTab.classList.toggle("active", showWeather);
  campaignTab.setAttribute("aria-selected", String(panelName === "campaign"));
  diceTab.setAttribute("aria-selected", String(showDice));
  weatherTab.setAttribute("aria-selected", String(showWeather));
  if (showWeather) requestAnimationFrame(updateWeatherCarouselButtons);
}

campaignTab.addEventListener("click", () => activateMasterPanel("campaign"));
diceTab.addEventListener("click", () => activateMasterPanel("dice"));
weatherTab.addEventListener("click", () => activateMasterPanel("weather"));

const weatherActions = document.querySelector(".dm-weather-actions");
const weatherPrev = document.getElementById("dm-weather-prev");
const weatherNext = document.getElementById("dm-weather-next");

function updateWeatherCarouselButtons() {
  if (!weatherActions) return;
  if (weatherPrev) weatherPrev.disabled = weatherActions.scrollLeft <= 2;
  if (weatherNext) {
    weatherNext.disabled =
      weatherActions.scrollLeft + weatherActions.clientWidth >= weatherActions.scrollWidth - 2;
  }
}

weatherPrev?.addEventListener("click", () => {
  weatherActions.scrollBy({ left: -188, behavior: "smooth" });
});

weatherNext?.addEventListener("click", () => {
  weatherActions.scrollBy({ left: 188, behavior: "smooth" });
});

weatherActions?.addEventListener("scroll", updateWeatherCarouselButtons, { passive: true });
window.addEventListener("resize", updateWeatherCarouselButtons);
requestAnimationFrame(updateWeatherCarouselButtons);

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
