let playlists = JSON.parse(localStorage.getItem("playlists")) || [];
let selectedPlaylistId = null;

// SAVE PLAYLISTS
function savePlaylists() {
    localStorage.setItem(
        "playlists",
        JSON.stringify(playlists)
    );
}

// CREATE PLAYLIST
function createPlaylist(event) {
    event.preventDefault();

    const input = document.getElementById("playlist-name");
    const name = input.value.trim();

    if (!name) {
        return;
    }

    const exists = playlists.some(item =>
        item.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("This playlist already exists.");
        return;
    }

    const playlist = {
        id: Date.now().toString(),
        name: name,
        songs: []
    };

    playlists.push(playlist);

    savePlaylists();
    displayPlaylists();
    updatePlaylistDropdowns();

    input.value = "";
}

// DISPLAY PLAYLISTS
function displayPlaylists() {
    const container = document.getElementById("playlist-list");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (playlists.length === 0) {
        container.textContent = "No playlists created yet.";
        return;
    }

    playlists.forEach(playlist => {
        const card = document.createElement("div");
        card.className = "playlist";

        const image = document.createElement("div");
        image.className = "playlist-image";
        image.textContent = "♫";

        image.style.fontSize = "60px";
        image.style.display = "grid";
        image.style.placeItems = "center";
        image.style.color = "#173b70";

        const title = document.createElement("h3");
        title.textContent = playlist.name;

        const count = document.createElement("p");
        count.textContent = playlist.songs.length + " songs";

        const open = document.createElement("button");
        open.textContent = "Open";

        open.addEventListener("click", () => {
            openPlaylist(playlist.id);
        });

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.style.marginTop = "5px";

        remove.addEventListener("click", () => {
            deletePlaylist(playlist.id);
        });

        card.append(image, title, count, open, remove);

        container.appendChild(card);
    });
}

// OPEN PLAYLIST
function openPlaylist(id) {
    const playlist = playlists.find(item =>
        String(item.id) === String(id)
    );

    if (!playlist) {
        return;
    }

    selectedPlaylistId = playlist.id;

    const section = document.getElementById("selected-playlist");
    const heading = document.getElementById("selected-playlist-name");
    const container = document.getElementById("playlist-songs");

    section.hidden = false;
    heading.textContent = playlist.name;
    container.innerHTML = "";

    if (playlist.songs.length === 0) {
        container.textContent = "This playlist is empty.";
        return;
    }

    playlist.songs.forEach(song => {
        const card = createSongCard(song);

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.style.marginTop = "10px";

        remove.addEventListener("click", () => {
            removeFromPlaylist(playlist.id, song.id);
        });

        card.querySelector("div").appendChild(remove);

        container.appendChild(card);
    });
}

// DELETE PLAYLIST
function deletePlaylist(id) {
    if (!confirm("Delete this playlist?")) {
        return;
    }

    playlists = playlists.filter(item =>
        item.id !== id
    );

    savePlaylists();

    if (selectedPlaylistId === id) {
        selectedPlaylistId = null;

        document.getElementById("selected-playlist").hidden = true;
    }

    displayPlaylists();
    updatePlaylistDropdowns();
}

// ADD SONG TO PLAYLIST
function addToPlaylist(song, id) {
    const playlist = playlists.find(item =>
        String(item.id) === String(id)
    );

    if (!playlist) {
        return;
    }

    const exists = playlist.songs.some(item =>
        String(item.id) === String(song.id)
    );

    if (exists) {
        alert("This song is already in the playlist.");
        return;
    }

    playlist.songs.push(songData(song));

    savePlaylists();
    displayPlaylists();

    if (selectedPlaylistId === playlist.id) {
        openPlaylist(playlist.id);
    }

    alert("Song added to " + playlist.name);
}

// REMOVE SONG FROM PLAYLIST
function removeFromPlaylist(id, songId) {
    const playlist = playlists.find(item =>
        item.id === id
    );

    if (!playlist) {
        return;
    }

    playlist.songs = playlist.songs.filter(song =>
        String(song.id) !== String(songId)
    );

    savePlaylists();
    displayPlaylists();
    openPlaylist(id);
}

// FILL PLAYLIST DROPDOWN
function fillPlaylistDropdown(dropdown) {
    dropdown.innerHTML = "";

    const option = document.createElement("option");
    option.value = "";

    if (playlists.length === 0) {
        option.textContent = "Create a playlist first";
    } else {
        option.textContent = "+ Add to Playlist";
    }

    dropdown.appendChild(option);

    playlists.forEach(playlist => {
        const choice = document.createElement("option");

        choice.value = playlist.id;
        choice.textContent = playlist.name;

        dropdown.appendChild(choice);
    });
}

// CREATE PLAYLIST DROPDOWN
function createPlaylistDropdown(song) {
    const dropdown = document.createElement("select");

    dropdown.className = "playlist-dropdown";

    dropdown.setAttribute(
        "aria-label",
        "Add " + song.title + " to playlist"
    );

    dropdown.style.padding = "8px";
    dropdown.style.borderRadius = "5px";
    dropdown.style.maxWidth = "100%";
    dropdown.style.fontSize = "16px";
    dropdown.style.backgroundColor = "white";
    dropdown.style.color = "black";

    fillPlaylistDropdown(dropdown);

    dropdown.addEventListener("change", function() {
        if (dropdown.value) {
            addToPlaylist(song, dropdown.value);
        }

        dropdown.value = "";
    });

    return dropdown;
}

// UPDATE PLAYLIST DROPDOWNS
function updatePlaylistDropdowns() {
    document.querySelectorAll(".playlist-dropdown").forEach(dropdown => {
        fillPlaylistDropdown(dropdown);
    });
}

// INITIALIZE PLAYLISTS
function initializePlaylists() {
    const form = document.getElementById("playlist-form");

    if (form) {
        form.addEventListener("submit", createPlaylist);
    }

    displayPlaylists();
}
