const player = document.getElementById("player");
const loader = document.getElementById("loader");
const playerBox = document.querySelector(".player-box");

/* روابط القنوات */
const channels = {
  91: "https://dlstreams.com/stream/stream-91.php",
  92: "https://dlstreams.com/stream/stream-92.php",
  93: "https://dlstreams.com/stream/stream-93.php",
  94: "https://dlstreams.com/stream/stream-94.php",
  95: "https://dlstreams.com/stream/stream-95.php",
  96: "https://dlstreams.com/stream/stream-96.php",
  97: "https://dlstreams.com/stream/stream-97.php",
  98: "https://dlstreams.com/stream/stream-98.php",
  99: "https://dlstreams.com/stream/stream-99.php",
};

let isMuted = false;
let isCinema = false;

/* =========================
   📺 Play Channel
========================= */
function play(id, btn){

  if (!channels[id]) return;

  // remove active
  document.querySelectorAll(".channels button")
    .forEach(b => b.classList.remove("active"));

  // set active
  if (btn) btn.classList.add("active");

  loader.style.display = "flex";

  player.src = channels[id];

  setTimeout(() => {
    loader.style.display = "none";
  }, 1200);
}

/* =========================
   ⛶ Full Screen (cinema mode)
========================= */
function toggleFullScreen(){

  isCinema = !isCinema;

  if(isCinema){
    playerBox.classList.add("fullscreen");
  } else {
    playerBox.classList.remove("fullscreen");
  }
}

/* =========================
   🔊 Mute
========================= */
function toggleMute(){
  isMuted = !isMuted;
  player.muted = isMuted;
}

/* =========================
   ⌨️ ESC Exit
========================= */
document.addEventListener("keydown", (e) => {
  if(e.key === "Escape"){
    playerBox.classList.remove("fullscreen");
    isCinema = false;
  }
});

/* =========================
   🚀 Default Channel
========================= */
window.onload = () => {
  const firstBtn = document.querySelector(".channels button");
  play(95, firstBtn);
};