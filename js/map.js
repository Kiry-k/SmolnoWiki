const mapViewport = document.getElementById("mapViewport");
const mapCanvas = document.getElementById("mapCanvas");
const mapPins = document.getElementById("mapPins");

const infoCard = document.getElementById("infoCard");
const infoTag = document.getElementById("infoTag");
const infoTitle = document.getElementById("infoTitle");
const infoText = document.getElementById("infoText");
const infoClose = document.getElementById("infoClose");

const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const resetBtn = document.getElementById("resetBtn");

const points = [
  {
    id: "center",
    x: 48.0,
    y: 47.0,
    isCenter: true,
    tag: "ЦЕНТР ВОДОЁМА",
    title: "Озеро Смолино",
    text: "Слабосолёный водоём хлоридно-натриевого типа в южной части Челябинска. В 1961 году объявлен памятником природы Челябинской области."
  },
  {
    id: "north-shore",
    x: 50.0,
    y: 14.5,
    tag: "СЕВЕРНЫЙ БЕРЕГ · НОВОРОССИЙСКАЯ УЛ.",
    title: "Курортная полоса",
    text: "В начале XX века северное и северо-восточное побережье у Новороссийской улицы было популярным бальнеологическим курортом."
  },
  {
    id: "west-shore",
    x: 37.5,
    y: 34.0,
    tag: "ЗАПАДНЫЙ БЕРЕГ · ЛОКОМОТИВ (5 КМ)",
    title: "Мастерская 1925 года",
    text: "Во время сильного обмеления в 1925 году на оголившихся участках берега нашли кремневые скребки, ножи и заготовки первобытных людей."
  },
  {
    id: "east-shore",
    x: 61.5,
    y: 44.5,
    tag: "ВОСТОЧНЫЙ БЕРЕГ · ЛЕНИНСКИЙ РАЙОН",
    title: "Стоянки и курганы",
    text: "Археологи исследовали на берегах Смолино курганы эпохи бронзы и стоянки каменного века."
  },
  {
    id: "south-shore",
    x: 45.5,
    y: 80.5,
    tag: "ЮЖНЫЙ БЕРЕГ",
    title: "Прибрежные заросли",
    text: "Озеро работает как «зелёный коридор» для перелётных птиц: в тростниках гнездятся малая выпь и редкие для города виды куликов."
  },
  {
    id: "perm-sea",
    x: 53.0,
    y: 31.0,
    tag: "ГЕОЛОГИЯ · 3 МЛН ЛЕТ",
    title: "Осколок Пермского моря",
    text: "Десятки миллионов лет назад здесь плескалось древнее Пермское море. Смолино — крупнейший из водоёмов Южного Урала, сохранивших воды этого океана."
  },
  {
    id: "tectonic-fault",
    x: 44.0,
    y: 61.0,
    tag: "ФЕНОМЕН ОЗЕРА · ЦИКЛ 70 ЛЕТ",
    title: "Тектонический разлом",
    text: "Озеро лежит на стыке уральских гранитов и западно-сибирских известняков. Из-за подвижек земной коры раз в 70 лет вода сменяется с горько-солёной на пресную."
  },
  {
    id: "smolino-village",
    x: 33.5,
    y: 56.0,
    tag: "ПОСЁЛОК СМОЛИНО · ТОПОНИМИКА",
    title: "Загадки старых названий",
    text: "Древние племена звали его Ирендик («рыжее»), Паллас в 1770 году — Горьким, а современное имя озеро получило от трёх братьев-казаков Смолиных."
  },
  {
    id: "sukhomesovo-bay",
    x: 62.0,
    y: 65.0,
    tag: "ЮГО-ВОСТОЧНЫЙ БЕРЕГ · СУХОМЕСОВО",
    title: "Карась и возвращение раков",
    text: "Залив славится весенним клёвом карася по последнему льду, а появление здесь раков стало главным признаком того, что озеро оправилось после кризиса 80-х."
  },
  {
    id: "vysokaya-gora",
    x: 52.5,
    y: 86.0,
    tag: "ЮЖНАЯ ЧАСТЬ · РЕЛЬЕФ",
    title: "Высокая гора",
    text: "Почти все берега Смолино пологие и песчаные, и лишь на юге возвышается заметный холм, который местные жители издавна называют Высокой горой."
  }
];

function selectPoint(point, buttonEl) {
  document.querySelectorAll(".map-pin").forEach((pin) => {
    pin.classList.toggle("is-active", pin === buttonEl);
  });
  infoTag.textContent = point.tag;
  infoTitle.textContent = point.title;
  infoText.textContent = point.text;
  infoCard.classList.remove("is-hidden");
}

points.forEach((point) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = point.isCenter ? "map-pin map-pin--center is-active" : "map-pin";
  btn.style.left = `${point.x}%`;
  btn.style.top = `${point.y}%`;
  btn.title = point.title;
  btn.setAttribute("aria-label", point.title);
  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    selectPoint(point, btn);
  });
  mapPins.appendChild(btn);
});

infoClose.addEventListener("click", () => {
  infoCard.classList.add("is-hidden");
});

let scale = 1;
let translateX = 0;
let translateY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;

function clampTranslation() {
  const rect = mapViewport.getBoundingClientRect();
  const minX = rect.width * (1 - scale);
  const minY = rect.height * (1 - scale);
  translateX = Math.min(0, Math.max(minX, translateX));
  translateY = Math.min(0, Math.max(minY, translateY));
}

function applyTransform() {
  clampTranslation();
  mapCanvas.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
}

function zoomAt(factor, originX, originY) {
  const nextScale = Math.min(3.2, Math.max(1, scale * factor));
  const ratio = nextScale / scale;
  translateX = originX - (originX - translateX) * ratio;
  translateY = originY - (originY - translateY) * ratio;
  scale = nextScale;
  applyTransform();
}

zoomInBtn.addEventListener("click", () => {
  const rect = mapViewport.getBoundingClientRect();
  zoomAt(1.25, rect.width / 2, rect.height / 2);
});

zoomOutBtn.addEventListener("click", () => {
  const rect = mapViewport.getBoundingClientRect();
  zoomAt(0.8, rect.width / 2, rect.height / 2);
});

resetBtn.addEventListener("click", () => {
  scale = 1;
  translateX = 0;
  translateY = 0;
  applyTransform();
});

mapViewport.addEventListener("wheel", (event) => {
  event.preventDefault();
  const rect = mapViewport.getBoundingClientRect();
  const factor = event.deltaY < 0 ? 1.15 : 0.87;
  zoomAt(factor, event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });

mapViewport.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".map-pin")) {
    return;
  }
  isDragging = true;
  startX = event.clientX - translateX;
  startY = event.clientY - translateY;
  mapViewport.classList.add("is-dragging");
});

window.addEventListener("pointermove", (event) => {
  if (!isDragging) {
    return;
  }
  translateX = event.clientX - startX;
  translateY = event.clientY - startY;
  applyTransform();
});

window.addEventListener("pointerup", () => {
  isDragging = false;
  mapViewport.classList.remove("is-dragging");
});

window.addEventListener("resize", applyTransform);
