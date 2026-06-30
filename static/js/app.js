let map;
let infoWindow;
let markers = [];

const DEFAULT_CENTER = {
    lat: 42.3601,
    lng: -71.0589
};

function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: DEFAULT_CENTER,
        zoom: 11,
        mapId: "DEMO_MAP_ID",
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
    });

    infoWindow = new google.maps.InfoWindow();

    map.addListener("idle", debounce(loadPlacesInView, 500));

    setupSearch();

    loadPlacesInView();
}

function setupSearch() {
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");

    searchButton.addEventListener("click", function () {
        runSearch();
    });

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            runSearch();
        }
    });

    searchInput.addEventListener("input", debounce(function () {
        const query = searchInput.value.trim();

        if (query.length >= 2) {
            runSearch();
        }

        if (query.length === 0) {
            clearSearchResults();
        }
    }, 350));
}

async function runSearch() {
    const searchInput = document.getElementById("searchInput");
    const query = searchInput.value.trim();

    if (!query) {
        clearSearchResults();
        return;
    }

    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    const places = await response.json();

    renderSearchResults(places);
}

function renderSearchResults(places) {
    const container = document.getElementById("searchResults");

    if (!places.length) {
        container.innerHTML = `<p>No matching places found.</p>`;
        return;
    }

    container.innerHTML = "";

    for (const place of places) {
        const button = document.createElement("button");
        button.className = "result-card";
        button.type = "button";

        button.innerHTML = `
            <div class="result-title">${escapeHtml(place.place_name)}, ${escapeHtml(place.admin_name1)}</div>
            <div class="result-meta">${escapeHtml(place.postal_code)} · ${Number(place.latitude).toFixed(4)}, ${Number(place.longitude).toFixed(4)}</div>
        `;

        button.addEventListener("click", function () {
            selectPlace(place);
        });

        container.appendChild(button);
    }
}

function clearSearchResults() {
    document.getElementById("searchResults").innerHTML = "";
}

function selectPlace(place) {
    const position = {
        lat: Number(place.latitude),
        lng: Number(place.longitude)
    };

    map.panTo(position);
    map.setZoom(12);

    renderPlaceDetails(place);
    loadArticles(place);

    clearMarkers();
    addMarker(place, true);
}

async function loadPlacesInView() {
    if (!map) {
        return;
    }

    const bounds = map.getBounds();

    if (!bounds) {
        return;
    }

    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();

    const params = new URLSearchParams({
        north: ne.lat(),
        south: sw.lat(),
        east: ne.lng(),
        west: sw.lng()
    });

    const response = await fetch(`/api/places?${params.toString()}`);
    const places = await response.json();

    clearMarkers();

    for (const place of places) {
        addMarker(place, false);
    }
}

function addMarker(place, openImmediately) {
    const position = {
        lat: Number(place.latitude),
        lng: Number(place.longitude)
    };

    const markerContent = document.createElement("div");
    markerContent.className = "custom-marker";
    markerContent.textContent = "●";

    const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position,
        title: `${place.place_name}, ${place.admin_name1}`,
        content: markerContent
    });

    marker.addListener("click", function () {
        renderPlaceDetails(place);
        loadArticles(place);

        infoWindow.setContent(`
            <strong>${escapeHtml(place.place_name)}, ${escapeHtml(place.admin_name1)}</strong><br>
            ZIP: ${escapeHtml(place.postal_code)}
        `);

        infoWindow.open({
            anchor: marker,
            map
        });
    });

    markers.push(marker);

    if (openImmediately) {
        infoWindow.setContent(`
            <strong>${escapeHtml(place.place_name)}, ${escapeHtml(place.admin_name1)}</strong><br>
            ZIP: ${escapeHtml(place.postal_code)}
        `);

        infoWindow.open({
            anchor: marker,
            map
        });
    }
}

function clearMarkers() {
    for (const marker of markers) {
        marker.map = null;
    }

    markers = [];
}

function renderPlaceDetails(place) {
    const container = document.getElementById("placeDetails");

    container.innerHTML = `
        <p><strong>${escapeHtml(place.place_name)}, ${escapeHtml(place.admin_name1)}</strong></p>
        <p>ZIP code: ${escapeHtml(place.postal_code)}</p>
        <p>Coordinates: ${Number(place.latitude).toFixed(4)}, ${Number(place.longitude).toFixed(4)}</p>
    `;
}

async function loadArticles(place) {
    const container = document.getElementById("articles");

    container.innerHTML = `<p>Loading articles...</p>`;

    const params = new URLSearchParams({
        place: place.place_name,
        state: place.admin_name1
    });

    try {
        const response = await fetch(`/api/articles?${params.toString()}`);
        const articles = await response.json();

        if (!articles.length) {
            container.innerHTML = `<p>No articles found for this location.</p>`;
            return;
        }

        container.innerHTML = `
            <ul class="article-list">
                ${articles.map(article => `
                    <li>
                        <a href="${escapeAttribute(article.link)}" target="_blank" rel="noopener noreferrer">
                            ${escapeHtml(article.title)}
                        </a>
                    </li>
                `).join("")}
            </ul>
        `;
    } catch (error) {
        container.innerHTML = `<p>Could not load articles.</p>`;
    }
}

function debounce(callback, delay) {
    let timeoutId;

    return function (...args) {
        window.clearTimeout(timeoutId);

        timeoutId = window.setTimeout(function () {
            callback.apply(this, args);
        }, delay);
    };
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
    return escapeHtml(value);
}

window.initMap = initMap;