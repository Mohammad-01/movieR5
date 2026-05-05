/**************************************************
 * CONFIG
 **************************************************/
const API_KEY = 'f5b55c70e58214ca052308349faccf96';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';
const IMG_SMALL = 'https://image.tmdb.org/t/p/w92';
const TOTAL_PAGES = 10; // خففناها عشان سرعة + جودة

/**************************************************
 * MODE
 **************************************************/
const params = new URLSearchParams(window.location.search);
const MODE = params.get('mode') || 'display';
const ROOM = params.get('room') || null;

const socket = io();

/**************************************************
 * ELEMENTS
 **************************************************/
const moviesContainer = document.getElementById('moviesContainer');
const searchInput = document.getElementById('movieSearch');
const suggestions = document.getElementById('suggestions');
const sliderContainer = document.getElementById('sliderContainer');

const genreInput = document.getElementById('genre');
const yearInput = document.getElementById('year');
const actorInput = document.getElementById('actor');
const advancedSearchBtn = document.getElementById('advancedSearchBtn');

/**************************************************
 * OPEN SERIES
 **************************************************/
async function openSeries(seriesId) {
  const res = await fetch(
    `${BASE_URL}/tv/${seriesId}?api_key=${API_KEY}&append_to_response=videos,credits`
  );
  const data = await res.json();

  localStorage.setItem('selectedMovie', JSON.stringify(data));
  window.location.href = 'seriesDetails.html';
}

/**************************************************
 * RENDER TV SHOWS
 **************************************************/
function renderMovies(movies) {
  moviesContainer.innerHTML = '';
  sliderContainer.innerHTML = '';

  if (!movies || movies.length === 0) {
    moviesContainer.innerHTML =
      `<p style="text-align:center;margin-top:30px">No series found</p>`;
    return;
  }

  movies.forEach((show, index) => {
    const card = document.createElement('div');
    card.className = 'movie-card';

    card.innerHTML = `
      <img src="${show.poster_path ? IMG_URL + show.poster_path : ''}">
      <div class="movie-info">
        <div class="movie-title">${show.name}</div>
      </div>
    `;

    card.addEventListener('click', () => {
      if (MODE === 'controller') {
        socket.emit('select-movie', {
          room: ROOM,
          movieId: show.id
        });
      } else {
        openSeries(show.id);
      }
    });

    moviesContainer.appendChild(card);

    // Trailer أول عنصر فقط
    if (index === 0 && MODE === 'display') {
      fetch(`${BASE_URL}/tv/${show.id}/videos?api_key=${API_KEY}`)
        .then(r => r.json())
        .then(v => {
          const trailer = v.results.find(
            t => t.type === 'Trailer' && t.site === 'YouTube'
          );

          if (trailer) {
            const iframe = document.createElement('iframe');
            iframe.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1`;
            iframe.allow = 'autoplay; encrypted-media';
            sliderContainer.appendChild(iframe);
          }
        });
    }
  });
}

/**************************************************
 * FETCH HELPERS
 **************************************************/
async function fetchMultiplePages(buildUrl) {
  let all = [];

  for (let page = 1; page <= TOTAL_PAGES; page++) {
    const res = await fetch(buildUrl(page));
    const data = await res.json();

    if (!data.results?.length) break;

    all = all.concat(data.results);
  }

  return all;
}

/**************************************************
 * 🔥 MAIN FEED (TREND + NEW + CLEAN)
 **************************************************/
async function fetchNowPlaying() {

  const trending = await fetchMultiplePages(
    p => `${BASE_URL}/trending/tv/week?api_key=${API_KEY}&page=${p}`
  );

  const latest = await fetchMultiplePages(
    p => `${BASE_URL}/tv/on_the_air?api_key=${API_KEY}&page=${p}`
  );

  let all = [...trending, ...latest];

  // إزالة التكرار
  all = Array.from(new Map(all.map(s => [s.id, s])).values());

  // 🔥 فلترة ذكية: آخر 5 سنوات فقط
  const currentYear = new Date().getFullYear();

  all = all.filter(show => {
    if (!show.first_air_date) return false;
    const year = parseInt(show.first_air_date.split('-')[0]);
    return year >= currentYear - 5;
  });

  // 🔥 ترتيب حسب الشعبية
  all.sort((a, b) => b.popularity - a.popularity);

  renderMovies(all);
}

/**************************************************
 * SEARCH
 **************************************************/
searchInput?.addEventListener('input', async () => {
  const q = searchInput.value.trim();

  if (!q) {
    suggestions.style.display = 'none';
    fetchNowPlaying();
    return;
  }

  const res = await fetch(
    `${BASE_URL}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(q)}`
  );

  const data = await res.json();

  suggestions.innerHTML = '';

  data.results.slice(0, 5).forEach(show => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';

    div.innerHTML = `
      <img src="${show.poster_path ? IMG_SMALL + show.poster_path : ''}">
      <span>${show.name}</span>
    `;

    div.onclick = () => openSeries(show.id);

    suggestions.appendChild(div);
  });

  suggestions.style.display = 'block';
});

/**************************************************
 * ADVANCED FILTERS
 **************************************************/
advancedSearchBtn?.addEventListener('click', async () => {
  const genre = genreInput.value;
  const year = yearInput.value;
  const actor = actorInput.value.trim();

  let shows = [];

  if (actor) {
    const res = await fetch(
      `${BASE_URL}/search/person?api_key=${API_KEY}&query=${encodeURIComponent(actor)}`
    );
    const data = await res.json();

    if (!data.results?.length) {
      renderMovies([]);
      return;
    }

    const actorId = data.results[0].id;

    const credits = await fetch(
      `${BASE_URL}/person/${actorId}/tv_credits?api_key=${API_KEY}`
    );

    const creditsData = await credits.json();
    shows = creditsData.cast || [];

  } else {
    shows = await fetchMultiplePages(page => {
      let url =
        `${BASE_URL}/discover/tv?api_key=${API_KEY}` +
        `&sort_by=popularity.desc&page=${page}`;

      if (genre) url += `&with_genres=${genre}`;
      if (year) url += `&first_air_date_year=${year}`;

      return url;
    });
  }

  // فلترة إضافية
  if (genre) {
    shows = shows.filter(s => s.genre_ids?.includes(Number(genre)));
  }

  if (year) {
    shows = shows.filter(s =>
      s.first_air_date?.startsWith(year)
    );
  }

  shows.sort((a, b) => b.popularity - a.popularity);

  renderMovies(shows);
});

/**************************************************
 * INIT (IMPORTANT FIX 🔥)
 **************************************************/
document.addEventListener('DOMContentLoaded', () => {
  fetchNowPlaying();
});

const path = window.location.pathname;

const moviesLink = document.getElementById('nav-movies');
const seriesLink = document.getElementById('nav-series');

if (path.includes('index.html') || path === '/') {
  moviesLink.classList.add('active');
}

if (path.includes('series.html')) {
  seriesLink.classList.add('active');
}
