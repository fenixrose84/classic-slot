const gameEl = document.querySelector(".game")
const reelsEl = document.querySelector(".reels");
const messageEl = document.querySelector(".message");

const items = ["images/7.png", "images/bar.png", "images/clover.png", "images/diamond.png"];

const totalReels = 3;
const stepSize = 50;
const rate = 0.1;
const max = 7;
const offsetY = 1;

let reels = getReels();
let stepCount = 0;

let isPlaying = false;

document.addEventListener("DOMContentLoaded", function () {
  displayReels();
  displayMessage(reels);
});

function getReels() {
  const reels = Array.from({ length: totalReels }, (_, i) => ({ items: Array.from({ length: max }, (_, i) => getArrayItem(items)) }));
  return reels;
}

function displayReels() {
  reelsEl.innerHTML = reels
    .map(
      (reel, i) => `
      <div class="reel">
        <div class="items"></div>
      </div>
    `
    )
    .join("");

  Array.from(reelsEl.children).forEach((el, i) => displayReelItems(i));
}

function displayReelItems(index) {
  const reelEl = reelsEl.children[index];
  const itemsEl = reelEl.children[0];
  const reel = reels[index];

  itemsEl.innerHTML = reel.items
    .map(
      (item, i) => `
            <div class="item" style="top: ${stepSize * i - offsetY * stepSize}px;">
              <img src="${item}" />
            </div>
          `
    )
    .join("");
}

function updateReelEl(index) {
  const reelEl = reelsEl.children[index];
  const itemsEl = reelEl.children[0];
  const reel = reels[index];
}

async function spinReel(index) {
  const reelEl = reelsEl.children[index];
  const itemsEl = reelEl.children[0];
  const reel = reels[index];

  const step = 10 + 5 * index;

  itemsEl.style.transition = null;
  itemsEl.style.transform = null;

  displayReelItems(index);

  const resultItems = Array.from({ length: step }, (_, i) => getArrayItem(items));
  reel.items = [...reel.items, ...resultItems].slice(-max);

  await sleep(200);

  itemsEl.style.transition = `transform ${rate * step}s ease-out`;

  const initialY = itemsEl.children.length * stepSize;
  for (let i = 0; i < step; i++) {
    setTimeout(() => {
      const item = resultItems[i];
      itemsEl.insertAdjacentHTML(
        "beforeend",
        `
        <div class="item" style="top: ${initialY + stepSize * i - offsetY * stepSize}px;">
          <img src="${item}" />
        </div>
      `
      );

      if (itemsEl.children.length > max) itemsEl.children[0].remove();
    }, 1000 * rate * i);
  }

  itemsEl.style.transform = `translateY(${step * stepSize * -1}px)`;

  await sleep(1000 * rate * step);
}

function displayMessage(content) {
  if (typeof content === "string") {
    messageEl.innerHTML = content;
  } else {
    messageEl.innerHTML = `
      <div class="items">
        ${content.map((reel) => `<img src="${reel.items[1 + offsetY]}" />`).join("")}
      </div>
    `;
  }
}

async function play() {
  if (isPlaying) return;
  isPlaying = true;

  // Create a master promise for ALL reels
  const spinReelsTask = (async () => {
    const promises = [];
    for (let i = 0; i < 3; i++) {
      promises.push(spinReel(i));
      await sleep(250); // stagger start times
    }
    await Promise.all(promises);
  })();

  animate(spinReelsTask);
  displayMessage("GOOD LUCK");

  // Wait until all reels finish before continuing
  await spinReelsTask;

  displayMessage(reels);

  const targetItem = reels[0].items[1 + offsetY];
  const isWin = reels.every((reel) => reel.items[1 + offsetY] === targetItem);
  if (isWin) launchConfetti()

  isPlaying = false;
}

async function animate(spinReelsTask) {
  gameEl.classList.toggle("playing", isPlaying);

  await spinReelsTask;

  const targetItem = reels[0].items[1 + offsetY];
  const isWin = reels.every((reel) => reel.items[1 + offsetY] === targetItem);

  await sleep(200);
  gameEl.classList.toggle("playing", false);
  gameEl.classList.toggle("win", isWin);

  await sleep(1000)
  gameEl.classList.toggle("win", false);
}

function launchConfetti() {
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
  });
}

document.addEventListener("keydown", function (event) {
  if (event.key === " ") {
    event.preventDefault();
    play();
  }
});
