let map = null;
let markers = [];

// Coordenadas de ejemplo en la Península Ibérica
const localizaciones = {
    'Almacén Madrid': { lat: 40.4168, lng: -3.7038 },
    'Almacén Barcelona': { lat: 41.3874, lng: 2.1686 },
    'Almacén Valencia': { lat: 39.4699, lng: -0.3763 },
    'Almacén Sevilla': { lat: 37.3891, lng: -5.9845 },
    'Almacén Bilbao': { lat: 43.2633, lng: -2.9349 },
    'Almacén Málaga': { lat: 36.7213, lng: -3.7345 },
    'Almacén Lisboa': { lat: 38.7223, lng: -9.1393 },
    'Centro Distribución Madrid': { lat: 40.3, lng: -3.6 },
    'Centro Distribución Barcelona': { lat: 41.3, lng: 2.0 },
    'Centro Distribución Valencia': { lat: 39.4, lng: -0.5 }
};

function inicializarMapa() {
    if (map !== null) return;

    // Crear mapa centrado en la Península Ibérica
    map = L.map('map').setView([39.8, -3.75], 5);

    // Añadir tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        maxNativeZoom: 18
    }).addTo(map);

    actualizarMarcadores();
}

function actualizarMarcadores() {
    // Limpiar marcadores anteriores
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    // Obtener artículos del localStorage
    const articulos = JSON.parse(localStorage.getItem('articulos')) || [];

    const colores = {
        'en_almacen': '#3b82f6',      // Azul
        'en_transito': '#f59e0b',     // Naranja
        'entregado': '#10b981',       // Verde
        'perdido': '#ef4444'          // Rojo
    };

    articulos.forEach(articulo => {
        const coords = localizaciones[articulo.ubicacion];
        if (!coords) return;

        const iconoEstado = {
            'en_almacen': '📦',
            'en_transito': '🚚',
            'entregado': '✓',
            'perdido': '⚠️'
        };

        // Crear marcador personalizado con círculo de color
        const markerHTML = `
            <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                width: 40px;
                height: 40px;
                background: ${colores[articulo.estado]};
                border: 3px solid white;
                border-radius: 50%;
                font-size: 20px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                cursor: pointer;
            ">
                ${iconoEstado[articulo.estado]}
            </div>
        `;

        const customIcon = L.divIcon({
            html: markerHTML,
            iconSize: [40, 40],
            className: 'custom-marker'
        });

        const marker = L.marker([coords.lat, coords.lng], { icon: customIcon })
            .addTo(map)
            .bindPopup(`
                <div style="font-family: Arial; width: 250px;">
                    <h3 style="margin: 0 0 10px 0;">${articulo.nombre}</h3>
                    <p style="margin: 5px 0;"><strong>Código:</strong> ${articulo.codigo}</p>
                    <p style="margin: 5px 0;"><strong>Estado:</strong> ${articulo.estado.replace('_', ' ')}</p>
                    <p style="margin: 5px 0;"><strong>Ubicación:</strong> ${articulo.ubicacion}</p>
                    <p style="margin: 5px 0;"><strong>Cantidad:</strong> ${articulo.cantidad}</p>
                </div>
            `);

        markers.push(marker);
    });
}

// Función para añadir evento a artículo desde el mapa
function anadirEventoDesdeUbicacion(articuloId, ubicacion) {
    const articulos = JSON.parse(localStorage.getItem('articulos')) || [];
    const articulo = articulos.find(a => a.id === articuloId);

    if (articulo) {
        articulo.historial.push({
            fecha: new Date().toLocaleString('es-ES'),
            evento: 'Ubicación actualizada',
            ubicacion: ubicacion,
            detalles: `Artículo detectado en ${ubicacion}`
        });
        localStorage.setItem('articulos', JSON.stringify(articulos));
        actualizarMarcadores();
    }
}

// Exportar datos del mapa
function exportarDatosGPS() {
    const articulos = JSON.parse(localStorage.getItem('articulos')) || [];
    const datosGPS = articulos.map(a => ({
        codigo: a.codigo,
        nombre: a.nombre,
        estado: a.estado,
        ubicacion: a.ubicacion,
        coords: localizaciones[a.ubicacion] || null
    }));

    const dataStr = JSON.stringify(datosGPS, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tracking_gps_' + new Date().getTime() + '.json';
    link.click();
}