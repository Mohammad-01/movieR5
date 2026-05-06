const player = document.getElementById("player");
const loader = document.getElementById("loader");
const channelsDiv = document.getElementById("channels");

let channels = [];
let currentIndex = 0;
let isFull = false;

/* =========================
   🔥 Load M3U (Arabic IPTV)
========================= */
async function loadM3U() {
  try {
    const res = await fetch("https://iptv-org.github.io/iptv/languages/ara.m3u");
    const data = await res.text();

    parseM3U(data);
    renderChannels();

    if (channels.length > 0) {
      play(channels[0].url);
    }

  } catch (err) {
    console.error("M3U ERROR:", err);
  }
}

/* =========================
   📦 Parse M3U
========================= */
function parseM3U(data) {

  const lines = data.split("\n");

  channels = [];

  let current = null;

  for (let line of lines) {

    line = line.trim();

    if (line.startsWith("#EXTINF")) {

      const name = line.split(",").pop() || "Unknown";

      const logo = line.match(/tvg-logo="([^"]*)"/i)?.[1] || "";
      const group = line.match(/group-title="([^"]*)"/i)?.[1] || "Arabic";

      current = {
        name,
        logo,
        group
      };

    } else if (line.startsWith("http")) {

      if (current) {
        current.url = line;
        channels.push(current);
        current = null;
      }
    }
  }

  console.log("TOTAL CHANNELS:", channels.length);
}

/* =========================
   📺 Render Channels
========================= */
function renderChannels() {

  channelsDiv.innerHTML = "";

  channels.forEach((ch, index) => {

    const div = document.createElement("div");

    div.className = `
      p-3 rounded-xl cursor-pointer transition
      bg-white/5 hover:bg-white/10
    `;

    if (index === currentIndex) {
      div.classList.add("bg-red-600");
    }

    div.innerHTML = `
      <div class="font-bold text-sm">${ch.name}</div>
      <div class="text-xs text-gray-400">${ch.group}</div>
    `;

    div.onclick = () => {
      currentIndex = index;
      play(ch.url);
      renderChannels();
    };

    channelsDiv.appendChild(div);
  });
}

/* =========================
   🎬 Play Channel
========================= */
function play(url) {

  if (!url) return;

  loader.style.display = "flex";

  player.src = url;

  setTimeout(() => {
    loader.style.display = "none";
  }, 1800);
}

/* =========================
   ⛶ Full Screen
========================= */
function toggleFullScreen() {

  isFull = !isFull;

  if (isFull) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

/* =========================
   ⌨️ Remote Control (TV Style)
========================= */
document.addEventListener("keydown", (e) => {

  if (e.key === "ArrowDown") {
    currentIndex = Math.min(currentIndex + 1, channels.length - 1);
    update();
  }

  if (e.key === "ArrowUp") {
    currentIndex = Math.max(currentIndex - 1, 0);
    update();
  }

  if (e.key === "Enter") {
    play(channels[currentIndex].url);
  }

  if (e.key === "Escape") {
    document.exitFullscreen();
  }
});

/* =========================
   🔥 Update UI
========================= */
function update() {
  renderChannels();
}

/* =========================
   🚀 START
========================= */
window.onload = () => {
  loadM3U();
};