// Data Storage
let articulos = JSON.parse(localStorage.getItem('articulos')) || [];
let articulosFiltrados = [...articulos];
let filtroActual = '';

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    cargarArticulos();
    inicializarEventos();
});

function inicializarEventos() {
    // Event listeners
    document.getElementById('filtroEstado').addEventListener('change', filtrarArticulos);
    document.getElementById('buscarCodigo').addEventListener('keyup', buscarArticulos);
}

// Mostrar secciones
function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    const secciones = document.querySelectorAll('.seccion');
    secciones.forEach(s => s.classList.remove('active'));

    // Mostrar sección seleccionada
    document.getElementById(seccion).classList.add('active');

    // Actualizar botones de navegación
    const botones = document.querySelectorAll('.nav-btn');
    botones.forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');

    // Si es la sección de mapa, inicializar el mapa
    if (seccion === 'mapa') {
        setTimeout(inicializarMapa, 100);
    }
}

// Modal Formulario
function mostrarFormulario() {
    document.getElementById('formulario').style.display = 'flex';
    // Limpiar formulario
    document.getElementById('nuevoArticuloForm').reset();
    document.getElementById('qrContainer').innerHTML = '';
}

function cerrarFormulario() {
    document.getElementById('formulario').style.display = 'none';
}

window.onclick = function(event) {
    const formulario = document.getElementById('formulario');
    if (event.target === formulario) {
        cerrarFormulario();
    }
    const modalTracking = document.getElementById('modalTracking');
    if (event.target === modalTracking) {
        cerrarModalTracking();
    }
}

// Crear Artículo
function crearArticulo(event) {
    event.preventDefault();

    const nombre = document.getElementById('nombre').value;
    const codigo = document.getElementById('codigo').value;
    const ubicacion = document.getElementById('ubicacion').value || 'No especificada';
    const cantidad = parseInt(document.getElementById('cantidad').value) || 1;
    const descripcion = document.getElementById('descripcion').value || '';

    // Validar código único
    if (articulos.some(a => a.codigo === codigo)) {
        mostrarToast('Este código ya existe', 'error');
        return;
    }

    const nuevoArticulo = {
        id: Date.now(),
        nombre: nombre,
        codigo: codigo,
        ubicacion: ubicacion,
        cantidad: cantidad,
        descripcion: descripcion,
        estado: 'en_almacen',
        fechaCreacion: new Date().toLocaleDateString('es-ES'),
        historial: [
            {
                fecha: new Date().toLocaleString('es-ES'),
                evento: 'Artículo registrado',
                ubicacion: ubicacion,
                detalles: 'Artículo creado en el sistema'
            }
        ]
    };

    articulos.push(nuevoArticulo);
    guardarArticulos();
    mostrarToast('Artículo creado exitosamente', 'success');

    // Generar QR
    generarQR(codigo);

    // Actualizar lista
    cargarArticulos();

    // Cerrar formulario después de 2 segundos
    setTimeout(() => {
        cerrarFormulario();
    }, 2000);
}

// Generar QR
function generarQR(codigo) {
    const qrContainer = document.getElementById('qrContainer');
    qrContainer.innerHTML = '';

    const qrDiv = document.createElement('div');
    qrDiv.id = 'qrcode';
    qrContainer.appendChild(qrDiv);

    new QRCode(document.getElementById('qrcode'), {
        text: codigo,
        width: 200,
        height: 200,
        colorDark: '#667eea',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });

    // Opción de descargar
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn btn-primary';
    downloadBtn.style.marginTop = '1rem';
    downloadBtn.textContent = '⬇️ Descargar QR';
    downloadBtn.onclick = () => descargarQR(codigo);
    qrContainer.appendChild(downloadBtn);
}

function descargarQR(codigo) {
    const canvas = document.querySelector('#qrcode canvas');
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `QR_${codigo}.png`;
    link.click();
}

// Cargar Artículos
function cargarArticulos() {
    const lista = document.getElementById('articulosList');
    lista.innerHTML = '';

    articulosFiltrados = [...articulos];

    if (articulosFiltrados.length === 0) {
        lista.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem; color: #718096;">No hay artículos registrados</p>';
        return;
    }

    articulosFiltrados.forEach(articulo => {
        const card = document.createElement('div');
        card.className = 'articulo-card';
        card.innerHTML = `
            <div class="articulo-header">
                <h3 class="articulo-titulo">${articulo.nombre}</h3>
                <span class="estado-badge estado-${articulo.estado}">${articulo.estado.replace('_', ' ')}</span>
            </div>
            <div class="articulo-info">
                <p><strong>Código:</strong> ${articulo.codigo}</p>
                <p><strong>Ubicación:</strong> ${articulo.ubicacion}</p>
                <p><strong>Cantidad:</strong> ${articulo.cantidad}</p>
                <p><strong>Registrado:</strong> ${articulo.fechaCreacion}</p>
                ${articulo.descripcion ? `<p><strong>Descripción:</strong> ${articulo.descripcion}</p>` : ''}
            </div>
            <div class="articulo-acciones">
                <button class="btn btn-primary" onclick="abrirTracking(${articulo.id})">📍 Tracking</button>
                <button class="btn btn-secondary" onclick="editarArticulo(${articulo.id})">✏️ Editar</button>
                <button class="btn btn-danger" onclick="eliminarArticulo(${articulo.id})">🗑️ Eliminar</button>
            </div>
        `;
        lista.appendChild(card);
    });
}

// Filtrar Artículos
function filtrarArticulos() {
    const estado = document.getElementById('filtroEstado').value;
    filtroActual = estado;
    aplicarFiltros();
}

function buscarArticulos() {
    aplicarFiltros();
}

function aplicarFiltros() {
    const estado = document.getElementById('filtroEstado').value;
    const busqueda = document.getElementById('buscarCodigo').value.toLowerCase();

    articulosFiltrados = articulos.filter(articulo => {
        const cumpleEstado = !estado || articulo.estado === estado;
        const cumpleBusqueda = !busqueda || 
                               articulo.codigo.toLowerCase().includes(busqueda) ||
                               articulo.nombre.toLowerCase().includes(busqueda);
        return cumpleEstado && cumpleBusqueda;
    });

    cargarArticulos();
}

// Editar Artículo
function editarArticulo(id) {
    const articulo = articulos.find(a => a.id === id);
    if (!articulo) return;

    // Pedir nuevo estado
    const nuevoEstado = prompt(`Estado actual: ${articulo.estado}\n\nNuevos estados:\n- en_almacen\n- en_transito\n- entregado\n- perdido\n\nIngresa el nuevo estado:`, articulo.estado);

    if (nuevoEstado && ['en_almacen', 'en_transito', 'entregado', 'perdido'].includes(nuevoEstado)) {
        articulo.estado = nuevoEstado;
        articulo.historial.push({
            fecha: new Date().toLocaleString('es-ES'),
            evento: 'Estado actualizado',
            ubicacion: articulo.ubicacion,
            detalles: `Cambio a: ${nuevoEstado}`
        });
        guardarArticulos();
        cargarArticulos();
        mostrarToast('Artículo actualizado', 'success');
    }
}

// Eliminar Artículo
function eliminarArticulo(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este artículo?')) {
        articulos = articulos.filter(a => a.id !== id);
        guardarArticulos();
        cargarArticulos();
        mostrarToast('Artículo eliminado', 'success');
    }
}

// Tracking Modal
function abrirTracking(id) {
    const articulo = articulos.find(a => a.id === id);
    if (!articulo) return;

    document.getElementById('trackingTitulo').textContent = `Tracking - ${articulo.nombre} (${articulo.codigo})`;

    // Mostrar ruta
    const rutaDiv = document.getElementById('trackingRuta');
    rutaDiv.innerHTML = '';

    const estados = {
        'en_almacen': { icono: '📦', color: '#3b82f6' },
        'en_transito': { icono: '🚚', color: '#f59e0b' },
        'entregado': { icono: '✓', color: '#10b981' },
        'perdido': { icono: '⚠️', color: '#ef4444' }
    };

    const estadoInfo = estados[articulo.estado];
    const rutaHTML = `
        <div class="tracking-item">
            <div class="tracking-punto" style="background: ${estadoInfo.color};">${estadoInfo.icono}</div>
            <div class="tracking-info">
                <h4>${articulo.estado.replace('_', ' ')}</h4>
                <p>Estado actual: ${articulo.ubicacion}</p>
            </div>
        </div>
    `;
    rutaDiv.innerHTML = rutaHTML;

    // Mostrar historial
    const historialDiv = document.getElementById('trackingHistorial');
    historialDiv.innerHTML = '<h3>Historial de Eventos</h3>';

    articulo.historial.forEach(evento => {
        const eventoDiv = document.createElement('div');
        eventoDiv.className = 'historial-evento';
        eventoDiv.innerHTML = `
            <h5>${evento.evento}</h5>
            <p><strong>Fecha:</strong> ${evento.fecha}</p>
            <p><strong>Ubicación:</strong> ${evento.ubicacion}</p>
            <p><strong>Detalles:</strong> ${evento.detalles}</p>
        `;
        historialDiv.appendChild(eventoDiv);
    });

    document.getElementById('modalTracking').style.display = 'flex';
}

function cerrarModalTracking() {
    document.getElementById('modalTracking').style.display = 'none';
}

// Guardar Artículos en LocalStorage
function guardarArticulos() {
    localStorage.setItem('articulos', JSON.stringify(articulos));
}

// Toast Notificaciones
function mostrarToast(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = mensaje;
    toast.className = `toast show ${tipo}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Datos de ejemplo para demostración
function cargarDatosEjemplo() {
    if (articulos.length > 0) return;

    articulos = [
        {
            id: 1,
            nombre: 'Paquete Madrid-Barcelona',
            codigo: 'PKG001',
            ubicacion: 'Almacén Madrid',
            cantidad: 5,
            descripcion: 'Envío de productos electrónicos',
            estado: 'en_transito',
            fechaCreacion: new Date().toLocaleDateString('es-ES'),
            historial: [
                { fecha: new Date().toLocaleString('es-ES'), evento: 'Registrado', ubicacion: 'Almacén Madrid', detalles: 'Artículo creado' },
                { fecha: new Date().toLocaleString('es-ES'), evento: 'En tránsito', ubicacion: 'Carretera A-3', detalles: 'Salida de almacén' }
            ]
        },
        {
            id: 2,
            nombre: 'Paquete Valencia-Sevilla',
            codigo: 'PKG002',
            ubicacion: 'Almacén Valencia',
            cantidad: 3,
            descripcion: 'Componentes industriales',
            estado: 'en_almacen',
            fechaCreacion: new Date().toLocaleDateString('es-ES'),
            historial: [
                { fecha: new Date().toLocaleString('es-ES'), evento: 'Registrado', ubicacion: 'Almacén Valencia', detalles: 'Artículo creado' }
            ]
        }
    ];
    guardarArticulos();
    cargarArticulos();
}

// Descargar datos de ejemplo
function descargarDatos() {
    const datos = JSON.stringify(articulos, null, 2);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(datos);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', 'articulos_backup.json');
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}