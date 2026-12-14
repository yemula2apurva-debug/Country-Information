

const countryContainer = document.getElementById("countryContainer");
const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const countryCount = document.getElementById("countryCount");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

// API URL
const API_URL =
    "https://api.restcountries.com/countries/v5?limit=50&pretty=1";

// API Key
const API_KEY = "rc_live_9e934163c5c54e45a56c63a468f246dc";

// Store all countries
let allCountries = [];

// Get Country Flag
function getFlag(country) {

    const code = country.codes?.alpha_2;

    if (code) {
        return `https://flagcdn.com/w640/${code.toLowerCase()}.png`;
    }

    // Fallback if country code is unavailable
    return country.flag?.emoji || "🌍";
}

// Get Language
function getLanguages(country) {

    if (!Array.isArray(country.languages) || country.languages.length === 0) {
        return "N/A";
    }

    return country.languages.map(language => {

        if (typeof language === "string") {
            return language;
        }

        return language.name ||
            language.common ||
            language.native_name ||
            language.code ||
            Object.values(language).find(value => typeof value === "string") ||
            "N/A";

    }).join(", ");
}

// Get Currency
function getCurrencies(country) {

    if (!Array.isArray(country.currencies) || country.currencies.length === 0) {
        return "N/A";
    }

    return country.currencies.map(currency => {

        const name = currency.name || currency.code || "Unknown";
        const symbol = currency.symbol || "";

        return symbol ? `${name} (${symbol})` : name;

    }).join(", ");
}

// Fetch Country Information
async function fetchCountries() {

    try {

        loading.style.display = "block";
        countryContainer.innerHTML = "";
        errorMessage.textContent = "";

        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${API_KEY}`
            }
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const result = await response.json();

        console.log("Full API Response:", result);

        // Get country array from API response
        const countries = result.data?.objects;

        if (!Array.isArray(countries)) {
            throw new Error("Country data not found in API response");
        }

        allCountries = countries.sort((a, b) => {

            const nameA = a.names?.common || "";
            const nameB = b.names?.common || "";

            return nameA.localeCompare(nameB);

        });

        loading.style.display = "none";

        displayCountries(allCountries);

    } catch (error) {

        loading.style.display = "none";

        errorMessage.textContent =
            "Unable to load countries. Please check your API key or internet connection.";

        console.error("API Error:", error);

    }
}

// Display Countries
function displayCountries(countries) {

    countryContainer.innerHTML = "";

    countryCount.textContent =
        `Showing ${countries.length} countries`;

    if (countries.length === 0) {

        countryContainer.innerHTML =
            `<div class="no-country">
                <h3>No country found!</h3>
                <p>Try searching another country.</p>
            </div>`;

        return;
    }

    countries.forEach(country => {

        // Country Name
        const name = country.names?.common || "N/A";

        // Country Flag
        const flag = getFlag(country);

        // Population
        const population =
            typeof country.population === "number"
                ? country.population.toLocaleString("en-IN")
                : "N/A";

        // Capital
        const capital = Array.isArray(country.capitals)
            ? country.capitals.map(item =>
                typeof item === "string" ? item : item.name
            ).filter(Boolean).join(", ")
            : "N/A";

        // Languages
        const languages = getLanguages(country);

        // Currencies
        const currencies = getCurrencies(country);

        // Region
        const region = country.region || "N/A";

        // Create Card
        const card = document.createElement("div");

        card.className = "country-card";

        // Flag display
        const flagHTML = flag.startsWith("http")
            ? `<img src="${flag}" alt="${name} flag"
                    loading="lazy"
                    onerror="this.outerHTML='<div class=&quot;flag-fallback&quot;>🌍</div>'">`
            : `<div class="flag-fallback">${flag}</div>`;

        card.innerHTML = `
            <div class="flag-container">
                ${flagHTML}
            </div>

            <div class="country-details">

                <h3>${name}</h3>

                <p>
                    <strong>👥 Population:</strong>
                    ${population}
                </p>

                <p>
                    <strong>🏙️ Capital:</strong>
                    ${capital}
                </p>

                <p>
                    <strong>🗣️ Language:</strong>
                    ${languages}
                </p>

                <p>
                    <strong>💰 Currency:</strong>
                    ${currencies}
                </p>

                <p>
                    <strong>🌍 Region:</strong>
                    ${region}
                </p>

            </div>
        `;

        countryContainer.appendChild(card);

    });

}

// Search and Region Filter
function filterCountries() {

    const searchValue = searchInput.value.trim().toLowerCase();

    const selectedRegion = regionFilter.value;

    const filteredCountries = allCountries.filter(country => {

        const countryName =
            country.names?.common?.toLowerCase() || "";

        const matchesName = countryName.includes(searchValue);

        const matchesRegion =
            selectedRegion === "all" ||
            country.region === selectedRegion;

        return matchesName && matchesRegion;

    });

    displayCountries(filteredCountries);

}

// Search Event
searchInput.addEventListener("input", filterCountries);

// Region Filter Event
regionFilter.addEventListener("change", filterCountries);

// Start Website
fetchCountries();
