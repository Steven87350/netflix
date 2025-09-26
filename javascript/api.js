// Configuration simple
const API_KEY = 'e4b90327227c88daac14c0bd0c1f93cd';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// Appel API simple
async function getMovies(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}?api_key=${API_KEY}`);
  const data = await response.json();
  return data.results;
}

// Charger les contenus
async function loadTrending() {
  return await getMovies('/trending/movie/week');
}

async function loadPopular() {
  return await getMovies('/movie/popular');
}

async function loadTVShows() {
  return await getMovies('/tv/popular');
}

// Rechercher des films/séries
async function searchContent(query) {
  if (!query) return [];
  const response = await fetch(`${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
  const data = await response.json();
  return data.results.slice(0, 6);
}

// Créer un poster
function createPoster(item, isTV = false) {
  const title = item.title || item.name;
  const poster = item.poster_path;
  
  return `
    <a class="row__item" href="#">
      <img class="poster ${isTV ? 'poster--sm' : 'poster--md'}" 
           src="${IMG_URL}${poster}" 
           alt="${title}">
    </a>
  `;
}

// Remplir les rangées
async function fillRows() {
  const trending = await loadTrending();
  const popular = await loadPopular();
  const tvShows = await loadTVShows();
  
  document.querySelector('.row:nth-child(1) .row__scroller').innerHTML = 
    trending.slice(0, 8).map(item => createPoster(item)).join('');
  
  document.querySelector('.row:nth-child(2) .row__scroller').innerHTML = 
    popular.slice(0, 6).map(item => createPoster(item)).join('');
  
  document.querySelector('.row:nth-child(3) .row__scroller').innerHTML = 
    tvShows.slice(0, 7).map(item => createPoster(item, true)).join('');
}

// Gérer la recherche
function setupSearch() {
  const searchInput = document.querySelector('.nf-search-input');
  const searchResults = document.createElement('div');
  searchResults.className = 'search-results';
  document.querySelector('.nf-search').appendChild(searchResults);
  
  let searchTimeout;
  
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
      if (query.length >= 2) {
        const results = await searchContent(query);
        showSearchResults(results, searchResults);
      } else {
        searchResults.innerHTML = '';
        searchResults.style.display = 'none';
      }
    }, 300);
  });
  
  // Cacher les résultats quand on clique ailleurs
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nf-search')) {
      searchResults.style.display = 'none';
    }
  });
}

function showSearchResults(results, container) {
  if (results.length === 0) {
    container.innerHTML = '<div class="search-no-results">Aucun résultat trouvé</div>';
  } else {
    container.innerHTML = results.map(item => {
      const title = item.title || item.name;
      const poster = item.poster_path;
      const year = item.release_date || item.first_air_date;
      const type = item.media_type === 'tv' ? 'Série' : 'Film';
      
      return `
        <div class="search-item">
          <img src="${IMG_URL}${poster}" alt="${title}" class="search-poster">
          <div class="search-info">
            <h4>${title}</h4>
            <p>${type} ${year ? '(' + year.split('-')[0] + ')' : ''}</p>
          </div>
        </div>
      `;
    }).join('');
  }
  container.style.display = 'block';
}

// Démarrer quand la page est prête
document.addEventListener('DOMContentLoaded', () => {
  fillRows();
  setupSearch();
});
