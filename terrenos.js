// ======================================================
// TERRENOS — Plataforma Inteligente Chancay
// Mapa interactivo Leaflet.js con parcelas verificadas
// ======================================================

const PARCELAS = [
  { id:'P-001', nombre:'Parcela Sector A-1', area:8500,  precio:2550000, lat:-11.578, lng:-77.285, img:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=75', uso:'Industrial / Manufactura', vias:'A 200m de acceso vial principal', estado:'Disponible' },
  { id:'P-002', nombre:'Parcela Sector A-2', area:12000, precio:3600000, lat:-11.581, lng:-77.291, img:'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=75', uso:'Almacenamiento y logística', vias:'Frente a vía de acceso portuario', estado:'Disponible' },
  { id:'P-003', nombre:'Parcela Sector B-1', area:6200,  precio:1860000, lat:-11.575, lng:-77.278, img:'https://images.unsplash.com/photo-1524169113253-c6ba17412de8?w=600&q=75', uso:'Agroindustria / Procesamiento', vias:'Zona A — próxima al terminal', estado:'Disponible' },
  { id:'P-004', nombre:'Parcela Sector B-3', area:9800,  precio:2940000, lat:-11.583, lng:-77.282, img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=75', uso:'Tecnología / Centros de datos', vias:'Acceso directo a fibra óptica', estado:'Disponible' },
  { id:'P-005', nombre:'Parcela Sector C-1', area:15000, precio:4500000, lat:-11.570, lng:-77.295, img:'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=75', uso:'Manufactura pesada', vias:'Zona Premium — frente al mar', estado:'Disponible' },
  { id:'P-006', nombre:'Parcela Sector C-2', area:5500,  precio:1650000, lat:-11.588, lng:-77.288, img:'https://images.unsplash.com/photo-1565618754333-9985c5c37b97?w=600&q=75', uso:'Oficinas administrativas / Comercio', vias:'A 500m del acceso secundario', estado:'Disponible' },
];

let map;
let markers = [];

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  renderParcelList();
});

function initMap() {
  map = L.map('mapEl', {
    center: [-11.579, -77.285],
    zoom: 14,
    zoomControl: true
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);

  // Styled marker icon
  const icon = L.divIcon({
    className: '',
    html: `<div style="
      width:36px;height:36px;background:linear-gradient(135deg,#C9913B,#E8B86D);
      border-radius:50% 50% 50% 0;transform:rotate(-45deg);
      display:grid;place-items:center;box-shadow:0 4px 12px rgba(201,145,59,0.5);
      border:2px solid rgba(255,255,255,0.3);cursor:pointer;
    "><span style="transform:rotate(45deg);font-size:16px;">📌</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  });

  PARCELAS.forEach(p => {
    const marker = L.marker([p.lat, p.lng], { icon })
      .addTo(map)
      .bindPopup(`
        <div style="min-width:200px;">
          <div style="font-size:10px;letter-spacing:1px;color:#7B8DAD;text-transform:uppercase;font-weight:600;margin-bottom:4px;">${p.id}</div>
          <div style="font-weight:700;font-size:14px;margin-bottom:6px;">${p.nombre}</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span style="background:rgba(29,184,122,0.15);color:#1DB87A;border:1px solid rgba(29,184,122,0.3);border-radius:100px;padding:3px 10px;font-size:10px;font-weight:600;">✓ Verificado CIP</span>
            <span style="font-size:12px;color:#7B8DAD;">${(p.area/10000).toFixed(2)} ha</span>
          </div>
          <button onclick="openParcel('${p.id}')" style="
            margin-top:10px;width:100%;padding:8px;
            background:linear-gradient(135deg,#C9913B,#E8B86D);
            color:#0A1628;font-weight:700;font-size:12px;
            border:none;border-radius:6px;cursor:pointer;
          ">Ver ficha completa →</button>
        </div>
      `);
    markers.push({ id: p.id, marker });
  });
}

function renderParcelList() {
  const list = document.getElementById('parcelList');
  list.innerHTML = PARCELAS.map(p => `
    <div class="parcel-item" id="li-${p.id}" onclick="selectParcel('${p.id}')">
      <div class="parcel-item__header">
        <div>
          <div class="parcel-item__id">${p.id}</div>
          <div class="parcel-item__name">${p.nombre}</div>
        </div>
        <span class="badge-verified" style="font-size:10px;white-space:nowrap;">✓ CIP</span>
      </div>
      <div style="display:flex;gap:16px;font-size:12px;color:#7B8DAD;">
        <span>📐 ${p.area.toLocaleString()} m²</span>
        <span>💵 $${(p.precio/1000000).toFixed(2)}M USD</span>
      </div>
    </div>
  `).join('');
}

function selectParcel(id) {
  const parcel = PARCELAS.find(p => p.id === id);
  if (!parcel) return;
  document.querySelectorAll('.parcel-item').forEach(el => el.classList.remove('selected'));
  document.getElementById(`li-${id}`).classList.add('selected');
  const m = markers.find(m => m.id === id);
  if (m) { map.setView([parcel.lat, parcel.lng], 16); m.marker.openPopup(); }
  openParcel(id);
}

function openParcel(id) {
  const p = PARCELAS.find(p => p.id === id);
  if (!p) return;

  const panelContent = `
    <img class="panel-img" src="${p.img}" alt="${p.nombre}"/>
    <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-start;">
      <div>
        <div style="font-size:11px;color:var(--muted);letter-spacing:1px;margin-bottom:4px;">${p.id}</div>
        <h2 style="font-family:var(--font-display);font-size:20px;font-weight:700;">${p.nombre}</h2>
      </div>
      <span class="badge-verified">✓ Verificado CIP</span>
    </div>
    <div class="panel-field">
      <div class="panel-field__label">Área total</div>
      <div class="panel-field__value">${p.area.toLocaleString()} m² <span style="color:var(--muted);font-size:13px;font-weight:400;">(${(p.area/10000).toFixed(2)} ha)</span></div>
    </div>
    <div class="panel-field">
      <div class="panel-field__label">Precio de venta / arriendo</div>
      <div class="panel-field__value" style="color:var(--gold-light);font-size:24px;">$${(p.precio).toLocaleString('en-US')} USD</div>
    </div>
    <div class="panel-field">
      <div class="panel-field__label">Uso recomendado</div>
      <div class="panel-field__value" style="font-size:14px;">${p.uso}</div>
    </div>
    <div class="panel-field">
      <div class="panel-field__label">Acceso vial</div>
      <div class="panel-field__value" style="font-size:14px;">${p.vias}</div>
    </div>
    <div class="panel-field">
      <div class="panel-field__label">Estado legal</div>
      <div class="badge-verified">✓ Sin litigios · Sin invasores · Título limpio</div>
    </div>
    <div style="margin-top:24px;display:flex;flex-direction:column;gap:10px;">
      <button class="btn-success" onclick="alert('📄 Descargando Certificado Legal del CIP...')">
        <i class="ph ph-file-pdf"></i> Descargar Certificado Legal
      </button>
      <a href="simulador.html" class="btn-primary">
        <i class="ph ph-calculator"></i> Simular retorno de inversión
      </a>
    </div>
  `;

  document.getElementById('panelContent').innerHTML = panelContent;
  document.getElementById('slidePanel').classList.add('open');
  document.getElementById('panelOverlay').classList.add('open');
}

window.closeSlidePanel = function() {
  document.getElementById('slidePanel').classList.remove('open');
  document.getElementById('panelOverlay').classList.remove('open');
};
