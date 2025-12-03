// MAPA
const map = L.map("map").setView([25.57, -99.97], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

const markersGroup = L.layerGroup().addTo(map);
let routePolyline = null;

let clientes = JSON.parse(localStorage.getItem("clientesRuta")) || [];
let ordenRuta = [];

const listaEl = document.getElementById("lista");
const ordenRutaEl = document.getElementById("ordenRuta");
const distanciaEl = document.getElementById("distancia");

// EVENTO AGREGAR CLIENTE
document.getElementById("btnAgregar").addEventListener("click", () => {
  const nombre = document.getElementById("nombre").value;
  const municipio = document.getElementById("municipio").value;
  const lat = parseFloat(document.getElementById("lat").value);
  const lng = parseFloat(document.getElementById("lng").value);

  if (!nombre || !municipio || !lat || !lng) {
    alert("Completa todos los campos");
    return;
  }

  const nuevo = { nombre, municipio, lat, lng };
  clientes.push(nuevo);
  localStorage.setItem("clientesRuta", JSON.stringify(clientes));

  renderClientes();
  renderMarkers();

  document.getElementById("nombre").value = "";
  document.getElementById("municipio").value = "";
  document.getElementById("lat").value = "";
  document.getElementById("lng").value = "";
});

// RENDER LISTA
function renderClientes() {
  listaEl.innerHTML = "";
  clientes.forEach((c, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${c.nombre} - <small>${c.municipio}</small></span>
      <div class="acciones">
        <button class="agregar">Ruta</button>
        <button class="eliminar">X</button>
      </div>`;

    li.querySelector(".agregar").addEventListener("click", () => agregarRuta(i));
    li.querySelector(".eliminar").addEventListener("click", () => eliminarCliente(i));
    li.addEventListener("click", () => map.setView([c.lat, c.lng], 14));

    listaEl.appendChild(li);
  });
}

// MARKERS
function renderMarkers() {
  markersGroup.clearLayers();
  clientes.forEach(c => {
    const mk = L.marker([c.lat, c.lng]).addTo(markersGroup);
    mk.bindPopup(`<b>${c.nombre}</b><br>${c.municipio}`);
  });
}

// AGREGAR A RUTA
function agregarRuta(i) {
  if (ordenRuta.includes(i)) return;
  ordenRuta.push(i);
  renderRuta();
  dibujarRuta();
}

// RUTA UI
function renderRuta() {
  ordenRutaEl.innerHTML = "";
  ordenRuta.forEach(i => {
    const c = clientes[i];
    const li = document.createElement("li");
    li.textContent = c.nombre;
    li.onclick = () => {
      ordenRuta = ordenRuta.filter(x => x !== i);
      renderRuta();
      dibujarRuta();
    }
    ordenRutaEl.appendChild(li);
  });

  calcularDistancia();
}

// LIMPIAR RUTA
document.getElementById("btnLimpiarRuta").addEventListener("click", () => {
  ordenRuta = [];
  renderRuta();
  dibujarRuta();
});

// DIBUJAR RUTA
function dibujarRuta() {
  if (routePolyline) map.removeLayer(routePolyline);

  if (ordenRuta.length >= 2) {
    const pts = ordenRuta.map(i => [clientes[i].lat, clientes[i].lng]);
    routePolyline = L.polyline(pts, { color: "#00ffb0", weight: 4 }).addTo(map);
    map.fitBounds(routePolyline.getBounds());
  }
}

// CALCULAR DISTANCIA
function calcularDistancia() {
  let d = 0;
  for (let i = 0; i < ordenRuta.length - 1; i++) {
    const a = clientes[ordenRuta[i]];
    const b = clientes[ordenRuta[i + 1]];
    d += L.latLng(a.lat, a.lng).distanceTo(L.latLng(b.lat, b.lng));
  }
  distanciaEl.textContent = (d / 1000).toFixed(2);
}

renderClientes();
renderMarkers();
