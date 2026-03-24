const API_KEY = 'c8c94bd7';
const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;

const searchInput = document.getElementById('searchInput');
const resultsContainer = document.getElementById('results');
const statusMessage = document.getElementById('statusMessage');

let debounceTimeout;

function showMessage(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.className = isError ? 'status-message error' : 'status-message';
}

function clearResults() {
  resultsContainer.innerHTML = '';
}

function renderMovies(movies) {
  clearResults();

  movies.forEach((movie) => {
    const card = document.createElement('div');
    card.className = 'movie-card';

    const poster =
      movie.Poster && movie.Poster !== 'N/A'
        ? movie.Poster
        : 'https://via.placeholder.com/300x450?text=No+Image';

    card.innerHTML = `
      <img class="movie-poster" src="${poster}" alt="${movie.Title}">
      <div class="movie-info">
        <h3 class="movie-title">${movie.Title}</h3>
        <div class="movie-meta">
          <p><strong>Рік:</strong> ${movie.Year}</p>
          <p><strong>Тип:</strong> ${movie.Type}</p>
        </div>
      </div>
    `;

    resultsContainer.appendChild(card);
  });
}

async function searchMovies(query) {
  const cleanQuery = query.trim();

  if (!cleanQuery) {
    clearResults();
    showMessage('Почніть вводити назву фільму...');
    return;
  }

  showMessage('Завантаження...');

  try {
    const response = await fetch(`${BASE_URL}&s=${encodeURIComponent(cleanQuery)}`);

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();

    if (data.Response === 'False') {
      clearResults();
      showMessage(data.Error || 'Нічого не знайдено', true);
      return;
    }

    renderMovies(data.Search);
    showMessage(`Знайдено: ${data.Search.length}`);
  } catch (error) {
    clearResults();
    showMessage('Помилка при завантаженні даних. Спробуйте пізніше.', true);
    console.error('API error:', error);
  }
}

searchInput.addEventListener('input', (event) => {
  const query = event.target.value;

  clearTimeout(debounceTimeout);

  debounceTimeout = setTimeout(() => {
    searchMovies(query);
  }, 400);
});