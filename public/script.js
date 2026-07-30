const steps = [...document.querySelectorAll(".step")];
const progressDots = [...document.querySelectorAll(".progress-dot")];
const yesButton = document.querySelector("#yesButton");
const noButton = document.querySelector("#noButton");
const answerArea = document.querySelector("#answerArea");
const playfulMessage = document.querySelector("#playfulMessage");
const dateInput = document.querySelector("#dateInput");
const timeInput = document.querySelector("#timeInput");
const dateNext = document.querySelector("#dateNext");
const dateError = document.querySelector("#dateError");
const foodCards = [...document.querySelectorAll(".food-card")];
const foodNext = document.querySelector("#foodNext");
const copyButton = document.querySelector("#copyButton");
const restartButton = document.querySelector("#restartButton");
const toast = document.querySelector("#toast");
const floatingHearts = document.querySelector("#floatingHearts");
const saveStatus = document.querySelector("#saveStatus");
const databaseConfig = window.DATE_APP_CONFIG ?? {};

const state = {
  currentStep: 0,
  noAttempts: 0,
  selectedFood: "",
  submittedAnswers: new Set(),
  sendingAnswers: new Set(),
};

const noMessages = [
  "ای وای! فکر کنم دکمه اشتباه شد 😄",
  "یک بار دیگر از ته دل فکر کن... 🥺",
  "دکمهٔ «بلی» خیلی قشنگ‌تر است ❤️",
  "آخرین فرصت برای یک خاطرهٔ فوق‌العاده! ✨",
  "باشه، شوخی بس است؛ انتخابت محترم است 🌷",
];

function goToStep(index) {
  state.currentStep = index;
  steps.forEach((step, stepIndex) => {
    step.classList.toggle("is-active", stepIndex === index);
  });
  progressDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === index);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setMinimumDate() {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
  dateInput.min = localToday;
}

function moveNoButton() {
  state.noAttempts += 1;
  playfulMessage.textContent = noMessages[Math.min(state.noAttempts - 1, noMessages.length - 1)];

  if (state.noAttempts >= 5) {
    noButton.textContent = "نه، ممنون 🌷";
    noButton.style.position = "relative";
    noButton.style.left = "0";
    noButton.style.top = "0";
    noButton.dataset.canDecline = "true";
    return;
  }

  const areaRect = answerArea.getBoundingClientRect();
  const buttonRect = noButton.getBoundingClientRect();
  const maxX = Math.max(30, areaRect.width - buttonRect.width - 16);
  const maxY = Math.max(35, areaRect.height - buttonRect.height);
  const nextX = Math.random() * maxX - maxX / 2;
  const nextY = Math.random() * maxY - maxY / 4;

  noButton.style.position = "relative";
  noButton.style.left = `${nextX}px`;
  noButton.style.top = `${nextY}px`;
  yesButton.style.transform = `scale(${Math.min(1 + state.noAttempts * 0.06, 1.24)})`;
}

function declineGracefully() {
  playfulMessage.textContent = "هیچ مشکلی نیست؛ ممنون که صادق بودی 🌷";
  noButton.disabled = true;
  yesButton.style.transform = "scale(1)";
  yesButton.querySelector("span:first-child").textContent = "اگر نظرت تغییر کرد، بلی";
  submitResponse("no");
}

function burstHearts() {
  const colors = ["#e11d48", "#f43f5e", "#fb7185", "#be123c", "#ffffff"];
  for (let index = 0; index < 28; index += 1) {
    const heart = document.createElement("span");
    const angle = (Math.PI * 2 * index) / 28;
    const distance = 100 + Math.random() * 180;
    heart.className = "burst-heart";
    heart.textContent = "♥";
    heart.style.color = colors[index % colors.length];
    heart.style.fontSize = `${12 + Math.random() * 20}px`;
    heart.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    heart.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    heart.style.setProperty("--r", `${Math.random() * 180 - 90}deg`);
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 1600);
  }
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  try {
    return new Intl.DateTimeFormat("fa-AF", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return value;
  }
}

function finalizeInvitation() {
  document.querySelector("#summaryDate").textContent = formatDate(dateInput.value);
  document.querySelector("#summaryTime").textContent = timeInput.value;
  document.querySelector("#summaryFood").textContent = state.selectedFood;
  goToStep(3);
  burstHearts();
  submitResponse("yes");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

function setSaveStatus(status, message) {
  if (!saveStatus) return;
  saveStatus.className = `save-status is-${status}`;
  saveStatus.textContent = message;
}

async function submitResponse(answer) {
  if (state.sendingAnswers.has(answer) || state.submittedAnswers.has(answer)) return;

  const { supabaseUrl, supabasePublishableKey } = databaseConfig;
  if (!supabaseUrl || !supabasePublishableKey) {
    setSaveStatus("error", "اتصال ذخیره‌سازی تنظیم نشده است.");
    showToast("جواب ذخیره نشد؛ تنظیمات دیتابیس موجود نیست.");
    return;
  }

  state.sendingAnswers.add(answer);
  setSaveStatus("sending", "در حال فرستادن جواب شما...");

  const payload = {
    answer,
    selected_date: answer === "yes" ? dateInput.value : null,
    selected_time: answer === "yes" ? timeInput.value : null,
    selected_food: answer === "yes" ? state.selectedFood : null,
  };

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/date_responses`, {
      method: "POST",
      headers: {
        apikey: supabasePublishableKey,
        Authorization: `Bearer ${supabasePublishableKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Supabase returned ${response.status}: ${details}`);
    }

    state.sendingAnswers.delete(answer);
    state.submittedAnswers.add(answer);
    setSaveStatus("sent", "جواب شما با موفقیت فرستاده شد ✓");
    if (answer === "no") {
      playfulMessage.textContent = "جوابت ثبت شد؛ ممنون که صادق بودی 🌷";
    }
    showToast("جواب شما ثبت شد ❤️");
  } catch (error) {
    console.error("Could not save the invitation response.", error);
    state.sendingAnswers.delete(answer);
    setSaveStatus("error", "فرستادن جواب موفق نشد؛ لطفاً دوباره کوشش کن.");
    if (answer === "no") {
      playfulMessage.textContent = "جواب ذخیره نشد؛ صفحه را تازه کن و دوباره کوشش کن.";
    }
    showToast("جواب ذخیره نشد؛ لطفاً دوباره کوشش کن.");
  }
}

function resetInvitation() {
  state.noAttempts = 0;
  state.selectedFood = "";
  state.submittedAnswers.clear();
  state.sendingAnswers.clear();
  dateInput.value = "";
  timeInput.value = "";
  playfulMessage.textContent = "";
  dateError.textContent = "";
  noButton.disabled = false;
  noButton.dataset.canDecline = "false";
  noButton.textContent = "نه، فکر کنم...";
  noButton.removeAttribute("style");
  yesButton.removeAttribute("style");
  yesButton.querySelector("span:first-child").textContent = "بلی، با دل و جان";
  foodCards.forEach((card) => card.classList.remove("is-selected"));
  foodNext.disabled = true;
  setSaveStatus("sending", "در حال فرستادن جواب شما...");
  goToStep(0);
}

yesButton.addEventListener("click", () => {
  burstHearts();
  window.setTimeout(() => goToStep(1), 250);
});

noButton.addEventListener("mouseenter", () => {
  if (noButton.dataset.canDecline !== "true") moveNoButton();
});

noButton.addEventListener("click", () => {
  if (noButton.dataset.canDecline === "true") {
    declineGracefully();
  } else {
    moveNoButton();
  }
});

dateNext.addEventListener("click", () => {
  if (!dateInput.value || !timeInput.value) {
    dateError.textContent = "لطفاً تاریخ و وقت قرار را انتخاب کن ❤️";
    return;
  }
  dateError.textContent = "";
  goToStep(2);
});

[dateInput, timeInput].forEach((field) => {
  field.addEventListener("change", () => {
    if (dateInput.value && timeInput.value) dateError.textContent = "";
  });
});

foodCards.forEach((card) => {
  card.addEventListener("click", () => {
    foodCards.forEach((item) => item.classList.remove("is-selected"));
    card.classList.add("is-selected");
    state.selectedFood = card.dataset.food;
    foodNext.disabled = false;
  });
});

foodNext.addEventListener("click", finalizeInvitation);

document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => goToStep(Math.max(0, state.currentStep - 1)));
});

copyButton.addEventListener("click", async () => {
  const text = [
    "❤️ قرار ما قطعی شد!",
    `📅 تاریخ: ${document.querySelector("#summaryDate").textContent}`,
    `🕰️ وقت: ${timeInput.value}`,
    `🍽️ غذا: ${state.selectedFood}`,
    "منتظر یک خاطرهٔ قشنگ هستم ✨",
  ].join("\n");

  try {
    await navigator.clipboard.writeText(text);
    showToast("نتیجه کاپی شد ❤️");
  } catch {
    showToast("برای کاپی، کمی نگه‌دار و متن را انتخاب کن.");
  }
});

restartButton.addEventListener("click", resetInvitation);

function createFloatingHeart() {
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = "♥";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${10 + Math.random() * 17}px`;
  heart.style.animationDuration = `${8 + Math.random() * 8}s`;
  heart.style.opacity = `${0.12 + Math.random() * 0.2}`;
  floatingHearts.appendChild(heart);
  window.setTimeout(() => heart.remove(), 16500);
}

setMinimumDate();
window.setInterval(createFloatingHeart, 900);
for (let index = 0; index < 6; index += 1) {
  window.setTimeout(createFloatingHeart, index * 250);
}
