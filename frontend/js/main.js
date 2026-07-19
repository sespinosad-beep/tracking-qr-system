// Configuración de API
const API_URL = 'http://localhost:5000/api';
let articulosActuales = [];

// ==================== FUNCIONES DE INICIALIZACIÓN ====================

window.addEventListener('DOMContentLoaded', () => {
    cargarArticulos();
});

// ==================== GESTIÓN DE SECCIONES ====================

function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    document.querySelectorAll('.seccion').forEach(s => {
        s.classList.remove('active');
    });
    
    // Ocultar botones activos
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    const seccionElement = document.getElementById(seccion);
    if (seccionElement) {
        seccionElement.classList.add('active');
    }
    
    // Marcar botón como activo
    event.target.classList.add('active');
    
    // Si es mapa, inicializar
    if (seccion === 'mapa') {
        setTimeout(() => {
            if (!window.mapInitialized) {
                inicializarMapa();
            }
            cargarTrackingEnMapa();
        }, 100);
    }
}

// ==================== GESTIÓN DE ARTÍCULOS ====================

async function cargarArticulos() {
    try {
        const response = await fetch(`${API_URL}/articulos`);
        const articulos = await response.json();
        articulosActuales = articulos;
        mostrarArticulos(articulos);
    } catch (error) {
        console.error('Error al cargar artículos:', error);
        mostrarNotificacion('Error al cargar los artículos', 'error');
    }
}

function mostrarArticulos(articulos) {
    const container = document.getElementById('articulosList');
    
    if (!articulos || articulos.length === 0) {
        container.innerHTML = `
            <div class="articulo-card" style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
                <p style="color: #718096; font-size: 1.1rem;">📭 No hay artículos registrados</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = articulos.map(articulo => `
        <div class="articulo-card">
            <h3>${articulo.nombre}</h3>
            <p class="codigo">📍 ${articulo.codigo}</p>
            <span class="estado ${articulo.estado}">${articulo.estado.replace('_', ' ').toUpperCase()}</span>
            <div class="articulo-info">
                <div><strong>Ubicación:</strong> ${articulo.ubicacion}</div>
                <div><strong>Cantidad:</strong> ${articulo.cantidad} unidad(es)</div>
            </div>
            ${articulo.qr ? `
                <div class="qr-container">
                    <img src="${articulo.qr}" alt="QR ${articulo.codigo}" title="Código QR: ${articulo.codigo}">
                </div>
            ` : ''}
            <div class="articulo-acciones">
                <button class="btn-tracking" onclick="verTracking(${articulo.id})">📍 Tracking</button>
                <button class="btn-editar" onclick="editarArticulo(${articulo.id})">✏️ Editar</button>
                <button class="btn-eliminar" onclick="eliminarArticulo(${articulo.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

function filtrarArticulos() {
    const estado = document.getElementById('filtroEstado').value;
    const codigo = document.getElementById('buscarCodigo').value.toLowerCase();
    
    const filtrados = articulosActuales.filter(a => {
        const coincideEstado = !estado || a.estado === estado;
        const coincideCodigo = !codigo || a.codigo.toLowerCase().includes(codigo);
        return coincideEstado && coincideCodigo;
    });
    
    mostrarArticulos(filtrados);
}

function buscarArticulos() {
    filtrarArticulos();
}

// ==================== CREAR ARTÍCULO ====================

function mostrarFormulario() {
    document.getElementById('formulario').style.display = 'flex';
}

function cerrarFormulario() {
    document.getElementById('formulario').style.display = 'none';
    document.getElementById('nuevoArticuloForm').reset();
    document.getElementById('qrContainer').innerHTML = '';
}

async function crearArticulo(event) {
    event.preventDefault();
    
    const nuevoArticulo = {
        nombre: document.getElementById('nombre').value,
        codigo: document.getElementById('codigo').value,
        ubicacion: document.getElementById('ubicacion').value || 'Almacén',
        cantidad: parseInt(document.getElementById('cantidad').value) || 1,
        descripcion: document.getElementById('descripcion').value
    };
    
    try {
        const response = await fetch(`${API_URL}/articulos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoArticulo)
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Mostrar QR generado
            document.getElementById('qrContainer').innerHTML = `
                <h3 style="color: var(--color-success);">✅ ¡Artículo creado exitosamente!</h3>
                <p style="margin: 1rem 0; color: var(--text-light);">Código: <strong>${data.codigo}</strong></p>
                ${data.qr ? `<img src="${data.qr}" alt="QR" style="max-width: 200px; margin-top: 1rem;">` : ''}
            `;
            
            setTimeout(() => {
                cerrarFormulario();
                cargarArticulos();
                mostrarNotificacion('Artículo creado correctamente', 'success');
            }, 2000);
        } else if (response.status === 409) {
            mostrarNotificacion('El código ya existe', 'error');
        } else {
            const error = await response.json();
            mostrarNotificacion(error.error || 'Error al crear artículo', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al crear artículo', 'error');
    }
}

// ==================== EDITAR ARTÍCULO ====================

function editarArticulo(id) {
    // Placeholder para editar
    mostrarNotificacion('Función de edición en desarrollo', 'info');
}

// ==================== ELIMINAR ARTÍCULO ====================

async function eliminarArticulo(id) {
    if (confirm('¿Seguro que deseas eliminar este artículo?')) {
        try {
            const response = await fetch(`${API_URL}/articulos/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                mostrarNotificacion('Artículo eliminado correctamente', 'success');
                cargarArticulos();
            } else {
                mostrarNotificacion('Error al eliminar artículo', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            mostrarNotificacion('Error al eliminar artículo', 'error');
        }
    }
}

// ==================== TRACKING ====================

async function verTracking(articuloId) {
    try {
        const articuloResponse = await fetch(`${API_URL}/articulos/${articuloId}`);
        const articulo = await articuloResponse.json();
        
        const trackingResponse = await fetch(`${API_URL}/tracking/${articuloId}`);
        const registros = await trackingResponse.json();
        
        // Mostrar modal
        document.getElementById('trackingTitulo').textContent = `Tracking - ${articulo.nombre} (${articulo.codigo})`;
        
        if (registros.length === 0) {
            document.getElementById('trackingHistorial').innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #718096;">
                    <p>📍 Aún no hay registros de tracking para este artículo</p>
                </div>
            `;
        } else {
            // Mostrar ruta
            const puntos = registros.map((r, i) => `
                <div style="margin-bottom: 0.5rem;">
                    ${i < registros.length - 1 ? `<div style="width: 2px; height: 1rem; background: var(--color-primary); margin-left: 9px;"></div>` : ''}
                </div>
            `).join('');
            
            document.getElementById('trackingRuta').innerHTML = `
                <h4 style="margin-bottom: 1rem; color: var(--text-dark);">📍 Ruta del Artículo</h4>
                <div style="padding: 1rem; background: var(--bg-light); border-radius: 8px;">
                    ${registros.map((r, i) => `
                        <div style="display: flex; margin-bottom: ${i < registros.length - 1 ? '1rem' : '0'};">
                            <div style="width: 20px; height: 20px; background: var(--color-primary); border-radius: 50%; margin-right: 1rem; flex-shrink: 0; margin-top: 2px;"></div>
                            <div>
                                <strong>${r.ubicacion}</strong><br>
                                <small style="color: var(--text-light);">${new Date(r.fecha).toLocaleString('es-ES')}</small>
                            </div>
                        </div>
                        ${i < registros.length - 1 ? `<div style="width: 2px; height: 2rem; background: #e2e8f0; margin-left: 9px;"></div>` : ''}
                    `).join('')}
                </div>
            `;
            
            // Mostrar historial
            document.getElementById('trackingHistorial').innerHTML = `
                <h4 style="margin-bottom: 1rem; color: var(--text-dark); margin-top: 1.5rem;">📋 Historial Completo</h4>
                ${registros.map(r => `
                    <div class="tracking-item">
                        <div class="tracking-item-fecha">${new Date(r.fecha).toLocaleString('es-ES')}</div>
                        <div class="tracking-item-ubicacion">📍 ${r.ubicacion}</div>
                        <div class="tracking-item-estado">Estado: <strong>${r.estado.replace('_', ' ').toUpperCase()}</strong></div>
                        ${r.notas ? `<div style="margin-top: 0.5rem; font-size: 0.9rem; color: var(--text-light);">Notas: ${r.notas}</div>` : ''}
                    </div>
                `).join('')}
            `;
        }
        
        document.getElementById('modalTracking').style.display = 'flex';
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al cargar tracking', 'error');
    }
}

function cerrarModalTracking() {
    document.getElementById('modalTracking').style.display = 'none';
}

// ==================== NOTIFICACIONES ====================

function mostrarNotificacion(mensaje, tipo = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = mensaje;
    toast.className = `toast show ${tipo}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Cerrar modales al hacer click fuera
window.addEventListener('click', (event) => {
    const formulario = document.getElementById('formulario');
    const modalTracking = document.getElementById('modalTracking');
    
    if (event.target === formulario) {
        cerrarFormulario();
    }
    if (event.target === modalTracking) {
        cerrarModalTracking();
    }
});
