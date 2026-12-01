const API_URL = "https://api.audius.co/v1";

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let searchNumber = 0;

// SEARCH MUSIC
async function searchSongs(query) {
    const results = document.getElementById("searchResults");
    const current = ++searchNumber;

    results.textContent = "Searching...";

    try {
        const response = await fetch(
            API_URL + "/tracks/search?query=" +
            encodeURIComponent(query) + "&limit=20"
        );

        if (!response.ok) {
            throw new Error("Music search failed");
        }

        const data = await response.json();

        if (current !== searchNumber) {
            return;
        }

        results.innerHTML = "";

        const songs = (data.data || []).filter(song =>
            song.is_streamable !== false
        );

        if (songs.length === 0) {
            results.textContent = "No available songs found.";
            return;
        }

        songs.forEach(song => {
            song.source = "audius";
            results.appendChild(createSongCard(song));
        });

    } catch (error) {
        console.error(error);

        if (current === searchNumber) {
            results.textContent = "Could not load songs. Try again.";
        }
    }
}

// SAVE SONG INFORMATION
function songData(song) {
    return {
        id: song.id,
        title: song.title,
        user: {
            name: song.user.name
        },
        artwork: song.artwork,
        source: song.source || "audius"
    };
}

// CREATE SONG CARD
function createSongCard(song) {
    const card = document.createElement("div");
    card.className = "video";

    const image = document.createElement("img");

    const fallback = "data:image/svg+xml," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">' +
            '<rect width="200" height="200" fill="#173b70"/>' +
            '<text x="100" y="125" font-size="80" fill="white" text-anchor="middle">♫</text>' +
            '</svg>'
        );

    const artwork = song.artwork || {};

    const images = [
        artwork["480x480"],
        artwork["150x150"],
        artwork["1000x1000"],
        fallback
    ].filter(Boolean);

    let index = 0;

    image.onerror = function() {
        index++;

        if (index < images.length) {
            image.src = images[index];
        }
    };

    image.src = images[0];
    image.alt = song.title;
    image.style.objectFit = "cover";

    const details = document.createElement("div");
    details.style.minWidth = "0";

    const title = document.createElement("h3");
    title.textContent = song.title;

    const artist = document.createElement("p");
    artist.textContent = song.user.name;

    const source = document.createElement("p");
    const play = document.createElement("button");

    // MUSIC SOURCE
    if (song.source === "itunes") {
        source.textContent = "Previously saved • Unavailable";
        play.textContent = "Unavailable";
        play.disabled = true;
    } else if (song.source === "youtube") {
        source.textContent = "YouTube";
        play.textContent = "▶ Play Video";
    } else {
        source.textContent = "Audius";
        play.textContent = "▶ Play";
    }

    play.addEventListener("click", function() {
        playSong(song);
    });

    // FAVORITE BUTTON
    const favorite = document.createElement("button");

    favorite.className = "favorite-button";
    favorite.dataset.songId = song.id;
    favorite.style.marginLeft = "10px";

    updateFavoriteButton(favorite, song.id);

    favorite.addEventListener("click", function() {
        toggleFavorite(song);
    });

    details.append(title, artist, source, play, favorite);

    // PLAYLIST DROPDOWN
    if (song.source !== "itunes") {
        const controls = document.createElement("div");
        controls.style.marginTop = "10px";

        controls.appendChild(createPlaylistDropdown(song));

        details.appendChild(controls);
    }

    card.append(image, details);

    return card;
}

// PLAY MUSIC
function playSong(song) {
    if (song.source === "itunes") {
        return;
    }

    if (song.source === "youtube") {
        playYoutube(song);
        return;
    }

    stopYoutube();

    const player = document.getElementById("player");

    if (!player) {
        return;
    }

    player.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = "Now Playing: " + song.title;

    const artist = document.createElement("p");
    artist.textContent = song.user.name;

    const audio = document.createElement("audio");

    audio.src = API_URL + "/tracks/" + song.id + "/stream";
    audio.controls = true;
    audio.style.width = "100%";

    const message = document.createElement("p");

    audio.addEventListener("error", function() {
        message.textContent = "This song is currently unavailable.";
    });

    audio.addEventListener("playing", function() {
        message.textContent = "";
    });

    player.append(title, artist, audio, message);

    audio.play().catch(function(error) {
        console.error(error);

        message.textContent =
            "Unable to start playback. Try the audio controls.";
    });

    player.scrollIntoView({
        behavior: "smooth"
    });
}

// GET TRENDING SONGS
async function getTrendingSongs() {
    const container = document.getElementById("trendingSongs");

    container.textContent = "Loading trending songs...";

    try {
        const response = await fetch(
            API_URL + "/tracks/trending?limit=10"
        );

        if (!response.ok) {
            throw new Error("Trending request failed");
        }

        const data = await response.json();

        container.innerHTML = "";

        const songs = (data.data || []).filter(song =>
            song.is_streamable !== false
        ).slice(0, 3);

        if (songs.length === 0) {
            container.textContent = "No trending songs available.";
            return;
        }

        songs.forEach(song => {
            song.source = "audius";
            container.appendChild(createSongCard(song));
        });

    } catch (error) {
        console.error(error);

        container.textContent = "Could not load trending songs.";
    }
}

// FAVORITES
function isFavorite(id) {
    return favorites.some(song =>
        String(song.id) === String(id)
    );
}

function updateFavoriteButton(button, id) {
    if (isFavorite(id)) {
        button.textContent = "♥ Favorited";
    } else {
        button.textContent = "♡ Favorite";
    }
}

function toggleFavorite(song) {
    if (isFavorite(song.id)) {
        favorites = favorites.filter(item =>
            String(item.id) !== String(song.id)
        );
    } else {
        favorites.push(songData(song));
    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    document.querySelectorAll(".favorite-button").forEach(button => {
        updateFavoriteButton(button, button.dataset.songId);
    });

    displayFavorites();
}

// DISPLAY FAVORITES
function displayFavorites() {
    const container = document.getElementById("favorites-list");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (favorites.length === 0) {
        container.textContent = "No favorite songs yet.";
        return;
    }

    favorites.forEach(song => {
        container.appendChild(createSongCard(song));
    });
}

// INITIALIZE PAGE
document.addEventListener("DOMContentLoaded", function() {
    initializePlaylists();

    const form = document.getElementById("searchForm");

    if (form) {
        form.addEventListener("submit", function(event) {
            event.preventDefault();

            const query =
                document.getElementById("searchInput").value.trim();

            if (query) {
                searchSongs(query);
            }
        });
    }

    if (document.getElementById("trendingSongs")) {
        getTrendingSongs();
    }

    displayFavorites();
});