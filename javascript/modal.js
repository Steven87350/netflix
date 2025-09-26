// Modale Netflix authentique

// Créer la modale
function createModal() {
  const modal = document.createElement('div');
  modal.className = 'netflix-modal-overlay';
  modal.innerHTML = `
    <div class="netflix-modal">
      <button class="netflix-modal-close">✕</button>
      
      <div class="netflix-modal-header">
        <div class="netflix-backdrop">
          <img class="netflix-backdrop-img" src="" alt="">
          <div class="netflix-backdrop-gradient"></div>
        </div>
        
        <div class="netflix-modal-info">
          <h1 class="netflix-title"></h1>
          <div class="netflix-actions">
            <button class="netflix-play-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
              Lecture
            </button>
            <button class="netflix-add-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            <button class="netflix-like-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
              </svg>
            </button>
          </div>
          
          <div class="netflix-meta">
            <span class="netflix-match">98% de compatibilité</span>
            <span class="netflix-age">13+</span>
            <span class="netflix-year"></span>
            <span class="netflix-quality">HD</span>
          </div>
        </div>
      </div>
      
      <div class="netflix-modal-body">
        <div class="netflix-description">
          <p class="netflix-overview"></p>
        </div>
        
        <div class="netflix-details">
          <p><span class="netflix-label">Genre:</span> <span class="netflix-genre">Action, Aventure</span></p>
          <p><span class="netflix-label">Distribution:</span> <span class="netflix-cast">Chargement...</span></p>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  return modal;
}

// Ouvrir la modale
async function openModal(title, poster) {
  let modal = document.querySelector('.netflix-modal-overlay');
  if (!modal) {
    modal = createModal();
  }
  
  // Remplir les infos de base
  modal.querySelector('.netflix-title').textContent = title;
  modal.querySelector('.netflix-backdrop-img').src = poster.replace('w500', 'w1280');
  modal.querySelector('.netflix-overview').textContent = 'Chargement de la description...';
  
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  
  // Charger les détails depuis l'API
  try {
    const searchResults = await searchContent(title);
    if (searchResults.length > 0) {
      const movie = searchResults[0];
      
      // Mettre à jour les informations
      modal.querySelector('.netflix-overview').textContent = movie.overview || 'Aucune description disponible.';
      modal.querySelector('.netflix-year').textContent = movie.release_date ? movie.release_date.split('-')[0] : movie.first_air_date ? movie.first_air_date.split('-')[0] : '';
      
      // Utiliser le backdrop si disponible
      if (movie.backdrop_path) {
        modal.querySelector('.netflix-backdrop-img').src = `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`;
      }
    }
  } catch (error) {
    modal.querySelector('.netflix-overview').textContent = 'Erreur lors du chargement des informations.';
  }
}

// Fermer la modale
function closeModal() {
  const modal = document.querySelector('.netflix-modal-overlay');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }
}

// Écouteurs d'événements
document.addEventListener('DOMContentLoaded', () => {
  // Clic sur films des rangées
  document.addEventListener('click', (e) => {
    const rowItem = e.target.closest('.row__item');
    if (rowItem) {
      e.preventDefault();
      const img = rowItem.querySelector('img');
      if (img && img.alt) {
        openModal(img.alt, img.src);
      }
    }
  });
  
  // Clic sur résultats de recherche
  document.addEventListener('click', (e) => {
    const searchItem = e.target.closest('.search-item');
    if (searchItem) {
      const title = searchItem.querySelector('h4').textContent;
      const poster = searchItem.querySelector('.search-poster').src;
      openModal(title, poster);
    }
  });
  
  // Fermer modale
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('netflix-modal-close') || e.target.classList.contains('netflix-modal-overlay')) {
      closeModal();
    }
  });
  
  // Fermer avec Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });
});
