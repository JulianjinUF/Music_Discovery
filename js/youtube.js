let youtubePlayer = null;
let youtubeRequest = 0;
let youtubeApiPromise = null;

// GET VIDEO ID FROM URL
function getYoutubeId(link) {
    try {
        const url = new URL(link);

        if (url.protocol !== "https:" &&
            url.protocol !== "http:") {
            return null;
        }

        let id = null;

        if (url.hostname === "youtu.be") {
            id = url.pathname.split("/")[1];
        } else if (
            url.hostname === "www.youtube.com" ||
            url.hostname === "youtube.com" ||
            url.hostname === "m.youtube.com" ||
            url.hostname === "music.youtube.com"
        ) {
            if (url.pathname === "/watch") {
                id = url.searchParams.get("v");
            } else if (
                url.pathname.startsWith("/shorts/") ||
                url.pathname.startsWith("/embed/")
            ) {
                id = url.pathname.split("/")[2];
            }
        }

        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
            return id;
        }

        return null;

    } catch (error) {
        return null;
    }
}

// LOAD YOUTUBE API
function loadYoutubeAPI() {
    if (window.YT && window.YT.Player) {
        return Promise.resolve();
    }

    if (youtubeApiPromise) {
        return youtubeApiPromise;
    }

    youtubeApiPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src = "https://www.youtube.com/iframe_api";

        const timer = setTimeout(function() {
            script.remove();
            youtubeApiPromise = null;
            reject(new Error("YouTube player timed out"));
        }, 10000);

        window.onYouTubeIframeAPIReady = function() {
            clearTimeout(timer);
            resolve();
        };

        script.onerror = function() {
            clearTimeout(timer);
            script.remove();
            youtubeApiPromise = null;
            reject(new Error("Could not load YouTube"));
        };

        document.head.appendChild(script);
    });

    return youtubeApiPromise;
}

// STOP YOUTUBE PLAYER
function stopYoutube() {
    youtubeRequest++;

    if (youtubePlayer) {
        youtubePlayer.destroy();
        youtubePlayer = null;
    }
}

// PLAY YOUTUBE VIDEO
async function playYoutube(song) {
    stopYoutube();

    const request = youtubeRequest;
    const player = document.getElementById("player");

    if (!player) {
        return;
    }

    player.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = "Now Playing: " + song.title;

    const video = document.createElement("div");
    video.id = "youtube-video";

    const message = document.createElement("p");

    const link = document.createElement("a");
    link.href = "https://www.youtube.com/watch?v=" +
        song.id.replace("youtube-", "");

    link.textContent = "Watch on YouTube";
    link.target = "_blank";
    link.rel = "noopener";

    player.append(title, video, message, link);

    try {
        await loadYoutubeAPI();

        if (request !== youtubeRequest) {
            return;
        }

        let recorded = false;

        youtubePlayer = new YT.Player("youtube-video", {
            height: "360",
            width: "100%",
            videoId: song.id.replace("youtube-", ""),

            playerVars: {
                autoplay: 0,
                controls: 1,
                origin: window.location.origin
            },

            events: {
                onStateChange: function(event) {
                    if (
                        request === youtubeRequest &&
                        event.data === YT.PlayerState.PLAYING &&
                        !recorded
                    ) {
                        recorded = true;
                        recordListening(song);
                    }
                },

                onError: function() {
                    message.textContent =
                        "This video cannot be played here. " +
                        "Try watching it on YouTube.";
                }
            }
        });

    } catch (error) {
        message.textContent =
            "Could not load the YouTube player.";
    }

    player.scrollIntoView({
        behavior: "smooth"
    });
}

// ADD YOUTUBE SONG
function addYoutubeSong(event) {
    event.preventDefault();

    const input = document.getElementById("youtube-link");
    const title = document.getElementById("youtube-title");
    const artist = document.getElementById("youtube-artist");
    const results = document.getElementById("youtube-results");

    const id = getYoutubeId(input.value.trim());

    if (!id) {
        alert("Please enter a valid YouTube video link.");
        return;
    }

    const song = {
        id: "youtube-" + id,
        title: title.value.trim() || "YouTube Video",
        user: {
            name: artist.value.trim() || "YouTube"
        },
        artwork: {
            "480x480":
                "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"
        },
        source: "youtube"
    };

    results.innerHTML = "";
    results.appendChild(createSongCard(song));

    playSong(song);
}

// INITIALIZE YOUTUBE
document.addEventListener("DOMContentLoaded", function() {
    const form = document.getElementById("youtube-form");

    if (form) {
        form.addEventListener("submit", addYoutubeSong);
    }
});