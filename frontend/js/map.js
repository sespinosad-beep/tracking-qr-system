let map;
let markers = [];
let polylines = [];

// Colores para diferentes estados
const estadoColores = {
    'en_almacen': '#1976d2',
    'en_transito': '#f57c00',
    'entregado': '#388e3c',
    'perdido': '#d32f2f'
};

function inicializarMapa() {
    // Centro en España (Península Ibérica)
    const centerLat = 40.4637;
    const centerLng = -3.7492;
    
    map = L.map('map').setView([centerLat, centerLng], 5);
    
    // Agregar capa base de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 4
    }).addTo(map);
    
    window.mapInitialized = true;
}

async function cargarTrackingEnMapa() {
    if (!map) return;
    
    try {
        // Limpiar marcadores anteriores
        markers.forEach(marker => map.removeLayer(marker));
        polylines.forEach(line => map.removeLayer(line));
        markers = [];
        polylines = [];
        
        // Obtener todos los artículos
        const response = await fetch(`${API_URL}/articulos`);
        const articulos = await response.json();
        
        // Procesar cada artículo
        for (const articulo of articulos) {
            const trackingResponse = await fetch(`${API_URL}/tracking/${articulo.id}`);
            const registros = await trackingResponse.json();
            
            if (registros.length === 0) continue;
            
            // Obtener último registro
            const ultimoRegistro = registros[registros.length - 1];
            
            if (!ultimoRegistro.latitud || !ultimoRegistro.longitud) continue;
            
            // Color según estado
            const color = estadoColores[articulo.estado] || '#667eea';
            
            // Crear marcador
            const iconoHTML = `
                <div style="
                    background: ${color};
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    border: 3px solid white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: bold;
                    font-size: 16px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                    cursor: pointer;
                ">
                    📦
                </div>
            `;
            
            const customIcon = L.divIcon({
                html: iconoHTML,
                iconSize: [30, 30],
                className: 'custom-icon'
            });
            
            const marker = L.marker(
                [ultimoRegistro.latitud, ultimoRegistro.longitud],
                { icon: customIcon }
            ).bindPopup(`
                <div style="width: 250px;">
                    <strong>${articulo.nombre}</strong><br>
                    <small>Código: ${articulo.codigo}</small><br>
                    <hr style="margin: 0.5rem 0;">
                    <strong>Estado:</strong> ${articulo.estado.replace('_', ' ')}<br>
                    <strong>Ubicación:</strong> ${ultimoRegistro.ubicacion}<br>
                    <strong>Fecha:</strong> ${new Date(ultimoRegistro.fecha).toLocaleString('es-ES')}<br>
                    <button onclick="verTracking(${articulo.id})" style="
                        width: 100%;
                        margin-top: 0.5rem;
                        padding: 0.5rem;
                        background: #667eea;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                    ">Ver Tracking Completo</button>
                </div>
            `).addTo(map);
            
            markers.push(marker);
            
            // Dibujar ruta si hay múltiples puntos
            if (registros.length > 1) {
                const puntos = registros
                    .filter(r => r.latitud && r.longitud)
                    .map(r => [r.latitud, r.longitud]);
                
                if (puntos.length > 1) {
                    const polyline = L.polyline(puntos, {
                        color: color,
                        weight: 3,
                        opacity: 0.7,
                        dashArray: '5, 5'
                    }).addTo(map);
                    
                    polylines.push(polyline);
                }
            }
        }
        
        // Ajustar zoom para ver todos los marcadores
        if (markers.length > 0) {
            const group = new L.featureGroup(markers);
            map.fitBounds(group.getBounds().pad(0.1), { maxZoom: 12 });
        }
    } catch (error) {
        console.error('Error al cargar tracking en mapa:', error);
        mostrarNotificacion('Error al cargar el mapa de tracking', 'error');
    }
}

// Actualizar mapa cada 30 segundos
setInterval(() => {
    if (document.getElementById('mapa').style.display !== 'none') {
        cargarTrackingEnMapa();
    }
}, 30000);
