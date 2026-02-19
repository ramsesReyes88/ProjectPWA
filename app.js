const form = document.getElementById("searchForm");
const input = document.getElementById("query");
const result = document.getElementById("result");
const statusEl = document.getElementById("status");

// PokéAPI
const API_BASE = "https://pokeapi.co/api/v2/pokemon/";

function setStatus(msg) {
  statusEl.innerHTML = msg || "";
}

function showError(message) {
  result.classList.remove("hidden");
  result.innerHTML = `<b>Error:</b> ${message}`;
}

function renderPokemon(p) {
  const name = p.name?.toUpperCase() || "DESCONOCIDO";
  const id = p.id ?? "-";
  const height = p.height ?? "-";
  const weight = p.weight ?? "-";

  const types = (p.types || []).map(t => t.type.name);
  const sprite =
    p.sprites?.other?.["official-artwork"]?.front_default ||
    p.sprites?.front_default ||
    "";

  result.classList.remove("hidden");
  result.innerHTML = `
    <div class="poke">
      <div>
        ${sprite ? `<img src="${sprite}" alt="${p.name}" />` : ""}
      </div>
      <div>
        <h2>${name} <span class="meta">#${id}</span></h2>
        <div class="meta">Altura: ${height} | Peso: ${weight}</div>
        <div class="badges">
          ${types.map(t => `<span class="badge">${t}</span>`).join("")}
        </div>
      </div>
    </div>
  `;
}

async function fetchPokemon(q) {
  const query = String(q).trim().toLowerCase();
  if (!query) throw new Error("Escribe un nombre o número.");

  // intenta red primero; si no, el SW puede responder caché si ya se vio antes
  const res = await fetch(API_BASE + encodeURIComponent(query));
  if (!res.ok) throw new Error("No encontrado. Prueba otro nombre o número.");
  return res.json();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  result.classList.add("hidden");
  setStatus("Buscando...");

  try {
    const data = await fetchPokemon(input.value);
    renderPokemon(data);
    setStatus(`Listo. <b>Tip:</b> si ya lo consultaste una vez, podría abrir offline desde caché.`);
  } catch (err) {
    showError(err.message || "Falló la búsqueda.");
    setStatus(`Revisa tu conexión. Si ya buscaste ese Pokémon antes, intenta de nuevo.`);
  }
});

// estado online/offline
function updateOnlineStatus() {
  const online = navigator.onLine;
  setStatus(online ? "Estado: <b>Online</b>" : "Estado: <b>Offline</b> (modo offline básico)");
}
window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);
updateOnlineStatus();
