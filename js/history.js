let listeningHistory =
    JSON.parse(localStorage.getItem("listeningHistory")) || [];

let searchHistory =
    JSON.parse(localStorage.getItem("searchHistory")) || [];

// SAVE LISTENING HISTORY
function recordListening(song) {
    listeningHistory = listeningHistory.filter(item =>
        String(item.id) !== String(song.id)
    );

    const savedSong = songData(song);
    savedSong.playedAt = new Date().toISOString();

    listeningHistory.unshift(savedSong);

    listeningHistory = listeningHistory.slice(0, 20);

    localStorage.setItem(
        "listeningHistory",
        JSON.stringify(listeningHistory)
    );

    displayListeningHistory();
    displayHistoryPreview();
}

// SAVE SEARCH HISTORY
function recordSearch(query) {
    searchHistory = searchHistory.filter(item =>
        item.toLowerCase() !== query.toLowerCase()
    );

    searchHistory.unshift(query);

    searchHistory = searchHistory.slice(0, 20);

    localStorage.setItem(
        "searchHistory",
        JSON.stringify(searchHistory)
    );

    displaySearchHistory();
}

// DISPLAY LISTENING HISTORY
function displayListeningHistory() {
    const container = document.getElementById("history-list");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (listeningHistory.length === 0) {
        container.textContent = "No listening history yet.";
        return;
    }

    listeningHistory.forEach(song => {
        const item = document.createElement("li");
        const card = createSongCard(song);

        const date = document.createElement("p");

        if (song.playedAt) {
            date.textContent = "Played: " +
                new Date(song.playedAt).toLocaleString();
        }

        card.querySelector("div").appendChild(date);

        item.appendChild(card);
        container.appendChild(item);
    });
}

// DISPLAY SEARCH HISTORY
function displaySearchHistory() {
    const container = document.getElementById("search-history-list");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (searchHistory.length === 0) {
        container.textContent = "No search history yet.";
        return;
    }

    searchHistory.forEach(query => {
        const item = document.createElement("li");

        const link = document.createElement("a");

        link.textContent = query;
        link.href = "index.html?search=" +
            encodeURIComponent(query);

        item.appendChild(link);
        container.appendChild(item);
    });
}

// HOME PAGE HISTORY PREVIEW
function displayHistoryPreview() {
    const container = document.getElementById("history-preview");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (listeningHistory.length === 0) {
        container.textContent = "No recently played songs.";
        return;
    }

    listeningHistory.slice(0, 5).forEach(song => {
        const item = document.createElement("li");

        item.textContent =
            song.title + " - " + song.user.name;

        container.appendChild(item);
    });
}

// CLEAR LISTENING HISTORY
function clearListeningHistory() {
    if (!confirm("Clear your listening history?")) {
        return;
    }

    listeningHistory = [];

    localStorage.removeItem("listeningHistory");

    displayListeningHistory();
    displayHistoryPreview();
}

// CLEAR SEARCH HISTORY
function clearSearchHistory() {
    if (!confirm("Clear your search history?")) {
        return;
    }

    searchHistory = [];

    localStorage.removeItem("searchHistory");

    displaySearchHistory();
}

// TRACK MUSIC PLAYBACK
const originalPlaySong = playSong;

playSong = function(song) {
    originalPlaySong(song);

    if (song.source === "itunes") {
        return;
    }

    const player = document.getElementById("player");

    if (!player) {
        return;
    }

    const audio = player.querySelector("audio");

    if (audio) {
        audio.addEventListener("playing", function() {
            recordListening(song);
        }, { once: true });
    }
};

// TRACK SEARCHES
const originalSearchSongs = searchSongs;

searchSongs = function(query) {
    if (query.trim() !== "") {
        recordSearch(query);
    }

    return originalSearchSongs(query);
};

// INITIALIZE HISTORY
document.addEventListener("DOMContentLoaded", function() {
    displayListeningHistory();
    displaySearchHistory();
    displayHistoryPreview();

    const clearListeningButton =
        document.getElementById("clear-listening");

    if (clearListeningButton) {
        clearListeningButton.addEventListener(
            "click", clearListeningHistory
        );
    }

    const clearSearchButton =
        document.getElementById("clear-search");

    if (clearSearchButton) {
        clearSearchButton.addEventListener(
            "click", clearSearchHistory
        );
    }

    const params = new URLSearchParams(window.location.search);
    const query = params.get("search");

    const input = document.getElementById("searchInput");

    if (query && input) {
        input.value = query;
        searchSongs(query);
    }
});
