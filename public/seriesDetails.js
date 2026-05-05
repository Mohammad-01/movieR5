const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// عناصر الصفحة
const fsBtn = document.getElementById('customFullscreenBtn');
const movieTitleEl = document.getElementById('movieTitle');
const movieSummary = document.getElementById('movieSummary');
const movieCast = document.getElementById('movieCast');
const movieTrailer = document.getElementById('movieTrailer');
const trailerWrap = document.getElementById('trailerWrap');
const moviePoster = document.getElementById('moviePoster');
const movieDetails = document.getElementById('movieDetails');
const backBtn = document.getElementById('backBtn');
const watchBtn = document.getElementById('watchNowBtn');

// 🔥 عناصر جديدة
const seasonContainer = document.createElement('div');
const episodeContainer = document.createElement('div');

seasonContainer.id = "seasonContainer";
episodeContainer.id = "episodeContainer";

seasonContainer.style.marginTop = "15px";
episodeContainer.style.marginTop = "10px";

watchBtn?.parentElement?.appendChild(seasonContainer);
watchBtn?.parentElement?.appendChild(episodeContainer);

// جلب المسلسل
const series = JSON.parse(localStorage.getItem('selectedMovie'));

if (!series) {
  alert('No series selected!');
} else {

  movieTitleEl.textContent = series.name || 'No Title';
  movieSummary.textContent = series.overview || 'No summary available';
  moviePoster.src = series.poster_path ? IMG_URL + series.poster_path : 'placeholder.jpg';

  document.getElementById('badgeYear').textContent =
    series.first_air_date ? series.first_air_date.split('-')[0] : '—';

  document.getElementById('badgeRating').textContent =
    `★ ${series.vote_average ?? '—'}`;

  document.getElementById('badgeSeasons').textContent =
    `🎬 ${series.number_of_seasons ?? 0} Seasons`;

  // ===== Trailer =====
  const mainTrailer = series.videos?.results?.find(
    v => v.type === 'Trailer' && v.site === 'YouTube'
  );

  if (mainTrailer) {
    movieTrailer.src = `https://www.youtube.com/embed/${mainTrailer.key}?autoplay=1&mute=1`;
  }

  // ===== Cast =====
  movieCast.innerHTML = '';
  (series.credits?.cast || []).slice(0, 20).forEach(c => {
    const li = document.createElement('li');
    li.className = 'cast-card';

    li.innerHTML = `
      <a href="https://www.google.com/search?q=${encodeURIComponent(c.name)}" target="_blank">
        <img src="${c.profile_path ? IMG_URL + c.profile_path : 'placeholder.jpg'}">
        <p class="cast-name">${c.name}</p>
        <p class="cast-character">${c.character || ''}</p>
      </a>
    `;

    movieCast.appendChild(li);
  });

  // ===== Details =====
  if (movieDetails) {
    const spoken = series.spoken_languages?.map(l => l.english_name).join(', ') || 'N/A';
    const genres = series.genres?.map(g => g.name).join(', ') || 'N/A';

    movieDetails.innerHTML = `
      <p><strong>Original Language:</strong> ${series.original_language?.toUpperCase() || 'N/A'}</p>
      <p><strong>Spoken Languages:</strong> ${spoken}</p>
      <p><strong>Vote Average:</strong> ${series.vote_average || 'N/A'} / 10</p>
      <p><strong>First Air Date:</strong> ${series.first_air_date || 'N/A'}</p>
      <p><strong>Seasons:</strong> ${series.number_of_seasons || 'N/A'}</p>
      <p><strong>Episodes:</strong> ${series.number_of_episodes || 'N/A'}</p>
      <p><strong>Genres:</strong> ${genres}</p>
      <p><strong>Status:</strong> ${series.status || 'N/A'}</p>
    `;
  }
}

// ===== رجوع =====
backBtn?.addEventListener('click', () => {
  window.location.href = 'series.html';
});


// ===============================
// 🔥 WATCH SERIES + SEASONS
// ===============================
watchBtn?.addEventListener('click', () => {

  if (!series?.id) return;

  // ❌ إخفاء زر المشاهدة
watchBtn.style.display = 'none';
fsBtn.style.display = 'block';
fsBtn.textContent = '⛶ Fullscreen';
  // 🔥 إظهار زر الفول سكرين لاحقًا فقط
  fsBtn.style.display = 'none';

  seasonContainer.innerHTML = '';
  episodeContainer.innerHTML = '';

  const seasons = series.seasons || [];

  seasons.forEach(season => {
    if (season.season_number === 0) return;

    const btn = document.createElement('button');
    btn.innerText = `Season ${season.season_number}`;
    btn.className = 'season-btn';

    btn.onclick = () => loadEpisodes(series.id, season.season_number);

    seasonContainer.appendChild(btn);
  });
});

// ===============================
// 🔥 LOAD EPISODES
// ===============================
async function loadEpisodes(seriesId, seasonNumber) {

  episodeContainer.innerHTML = 'Loading episodes...';

  const res = await fetch(
    `https://api.themoviedb.org/3/tv/${seriesId}/season/${seasonNumber}?api_key=f5b55c70e58214ca052308349faccf96`
  );

  const data = await res.json();

  episodeContainer.innerHTML = '';

  data.episodes.forEach(ep => {

    const btn = document.createElement('button');
    btn.className = 'episode-btn';
    btn.innerText = `EP ${ep.episode_number}`;

    btn.onclick = () => playEpisode(seriesId, seasonNumber, ep.episode_number);

    episodeContainer.appendChild(btn);
  });
}


// ===============================
// 🔥 PLAY EPISODE
// ===============================
function playEpisode(seriesId, season, episode) {

  const url = `https://vidsrcme.ru/embed/tv?tmdb=${seriesId}&season=${season}&episode=${episode}`;

  // 🔥 تنظيف أي state قديم
  movieTrailer.src = '';
  movieTrailer.src = url;

  movieTrailer.setAttribute('allow', 'autoplay; fullscreen');
  movieTrailer.setAttribute('allowfullscreen', 'true');

  // ✅ الآن فقط يظهر زر Fullscreen
  fsBtn.style.display = 'block';
}


// ===== Fullscreen =====
fsBtn?.addEventListener('click', async () => {
  document.body.style.overflow = 'hidden';

  // منع تكرار زر exit
  const oldExit = document.querySelector('.exit-fs');
  if (oldExit) oldExit.remove();


  trailerWrap.classList.add('player-fullscreen');
document.body.style.overflow = 'hidden';

const iframe = movieTrailer;

if (trailerWrap.requestFullscreen) {
  await trailerWrap.requestFullscreen();
} else if (trailerWrap.webkitRequestFullscreen) {
  trailerWrap.webkitRequestFullscreen();
}

  const exitBtn = document.createElement('button');
  exitBtn.innerText = '✕ Exit';
  exitBtn.className = 'exit-fs';

  trailerWrap.appendChild(exitBtn);

  exitBtn.onclick = async () => {

    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }

    trailerWrap.classList.remove('player-fullscreen');
    document.body.style.overflow = 'auto';

    exitBtn.remove();

    // 🔥 رجّع الوضع الطبيعي
    fsBtn.style.display = 'none';
    watchBtn.style.display = 'block';
  };
});