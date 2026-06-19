const gallery = document.getElementById("gallery");
const sentinel = document.getElementById("scroll-sentinel");
const loader = document.getElementById("loader");
const empty = document.getElementById("empty");
const errorBox = document.getElementById("error");
const searchInput = document.getElementById("searchInput");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const photoInfo = document.getElementById("photoInfo");
const closeBtn = document.getElementById("closeBtn");

let page = 1;
let loading = false;
let exhausted = false;
let currentQuery = "";
let photos = [];
let currentIndex = 0;

const ACCESS_KEY = "mDkm8P7VO95RNa3u-PZv-YZ31O5_yj88efCwWBAOSsA";

async function fetchPhotos(reset = false) {
    if (loading || exhausted) return;

    loading = true;
    loader.classList.remove("hidden");
    errorBox.classList.add("hidden");

    try {
        let url = currentQuery
            ? `https://api.unsplash.com/search/photos?page=${page}&query=${currentQuery}&client_id=${ACCESS_KEY}`
            : `https://api.unsplash.com/photos?page=${page}&client_id=${ACCESS_KEY}`;

        const res = await fetch(url);
        const data = await res.json();

        const newPhotos = currentQuery ? data.results : data;

        if (reset) {
            gallery.innerHTML = "";
            photos = [];
        }

        if (newPhotos.length === 0) {
            exhausted = true;
            empty.classList.remove("hidden");
        } else {
            empty.classList.add("hidden");
            photos.push(...newPhotos);
            renderPhotos(newPhotos);
            page++;
        }

    } catch {
        errorBox.classList.remove("hidden");
    }

    loading = false;
    loader.classList.add("hidden");
}

function renderPhotos(photoList) {
    photoList.forEach((photo, index) => {
        const card = document.createElement("div");
        card.className = "photo-card";

        card.innerHTML = `
            <img 
                src="${photo.urls.small}" 
                alt="${photo.alt_description}" 
                loading="lazy"
                decoding="async"
            >
        `;

        card.addEventListener("click", () => openLightbox(photos.indexOf(photo)));

        gallery.appendChild(card);
    });
}

const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
        fetchPhotos();
    }
});

observer.observe(sentinel);

function openLightbox(index) {
    currentIndex = index;
    const photo = photos[index];

    lightboxImg.src = photo.urls.regular;
    photoInfo.innerHTML = `
        Photographer: ${photo.user.name}<br>
        Likes: ${photo.likes}<br>
        Size: ${photo.width} x ${photo.height}
    `;

    lightbox.classList.remove("hidden");

    history.pushState({}, "", `?photo=${photo.id}`);
}

function closeLightbox() {
    lightbox.classList.add("hidden");
}

closeBtn.addEventListener("click", closeLightbox);

document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("hidden")) return;

    if (e.key === "Escape") closeLightbox();

    if (e.key === "ArrowRight") {
        currentIndex = (currentIndex + 1) % photos.length;
        openLightbox(currentIndex);
    }

    if (e.key === "ArrowLeft") {
        currentIndex = (currentIndex - 1 + photos.length) % photos.length;
        openLightbox(currentIndex);
    }
});

function debounce(func, delay) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}

searchInput.addEventListener("input", debounce((e) => {
    currentQuery = e.target.value.trim();
    page = 1;
    exhausted = false;

    history.pushState({}, "", `?q=${currentQuery}`);

    fetchPhotos(true);
}, 400));

document.querySelectorAll(".collection-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        currentQuery = btn.dataset.query;
        searchInput.value = currentQuery;
        page = 1;
        exhausted = false;

        history.pushState({}, "", `?q=${currentQuery}`);

        fetchPhotos(true);
    });
});

fetchPhotos();
