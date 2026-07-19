# 📦 Sistema de Control de Artículos con QR - Tracking Peninsula Ibérica

Aplicación web completa para gestionar artículos, generar códigos QR y rastrear su ubicación en tiempo real a través de la Península Ibérica.

## 🎯 Características

- ✅ **Generación de códigos QR** para cada artículo
- ✅ **Base de datos basada en Excel** para importación/exportación
- ✅ **Tracking en tiempo real** con mapa interactivo
- ✅ **Visualización de ruta** del camión en la Península Ibérica
- ✅ **Estados de artículos**: En almacén, En tránsito, Entregado, Perdido
- ✅ **Historial completo** de movimientos
- ✅ **Interfaz responsiva** para web y móvil

## 📋 Estructura del Proyecto

```
tracking-qr-system/
├── backend/
│   ├── app.py                 # Servidor principal Flask
│   ├── config.py              # Configuración de la aplicación
│   ├── models.py              # Modelos de base de datos
│   ├── requirements.txt        # Dependencias Python
│   ├── routes/
│   │   ├── articulos.py       # Rutas para gestión de artículos
│   │   ├── tracking.py        # Rutas para tracking
│   │   └── qr.py              # Generación de códigos QR
│   └── database/
│       └── excel_handler.py   # Manejo de archivos Excel
├── frontend/
│   ├── index.html             # Página principal
│   ├── css/
│   │   └── style.css          # Estilos globales
│   ├── js/
│   │   ├── main.js            # Lógica principal
│   │   ├── qr.js              # Manejo de QR
│   │   └── map.js             # Mapa con Leaflet
│   └── assets/                # Imágenes y recursos
├── data/
│   └── articulos.xlsx         # Plantilla de datos Excel
├── .gitignore
└── README.md
```

## 🚀 Instalación y Ejecución

### Backend (Python)

1. **Instala las dependencias:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Ejecuta el servidor:**
```bash
python app.py
```

El servidor estará disponible en `http://localhost:5000`

### Frontend (Web)

1. **Abre en tu navegador:**
```bash
cd frontend
# Abre index.html directamente o usa un servidor local
python -m http.server 8000
```

Accede a `http://localhost:8000`

## 📊 Base de Datos Excel

La plantilla `data/articulos.xlsx` debe tener las siguientes columnas:

| nombre | código | ubicacion | cantidad | estado |
|--------|--------|-----------|----------|--------|
| Paquete A | PKG001 | Almacén 1 | 5 | en_almacen |
| Paquete B | PKG002 | Almacén 2 | 3 | en_almacen |

## 🗺️ Mapa de Tracking

El sistema incluye un mapa interactivo que:
- Muestra la ubicación actual de cada artículo
- Rastrea el recorrido del camión
- Utiliza coordenadas GPS en tiempo real
- Se enfoca en la Península Ibérica

## 📱 API Endpoints

### Artículos
- `GET /api/articulos` - Obtener todos los artículos
- `POST /api/articulos` - Crear nuevo artículo
- `GET /api/qr/<id>` - Obtener código QR

### Tracking
- `GET /api/tracking/<id>` - Obtener historial de tracking
- `POST /api/tracking` - Registrar nuevo movimiento

## 🛠️ Tecnologías Utilizadas

**Backend:**
- Flask (Framework web)
- SQLAlchemy (ORM)
- Pandas (Procesamiento de Excel)
- QRCode (Generación de códigos QR)

**Frontend:**
- HTML5
- CSS3
- JavaScript (Vanilla)
- Leaflet (Mapas interactivos)
- OpenStreetMap (Datos cartográficos)

## 🔧 Configuración

Edita `backend/config.py` para personalizar:
- Puerto del servidor
- Ubicación de la base de datos
- Ruta de archivos Excel
- Zoom y centro del mapa

## 📦 Estados de Artículos

- **en_almacen** 📍 - Artículo en almacén
- **en_transito** 🚚 - Artículo en camino
- **entregado** ✅ - Artículo entregado
- **perdido** ❌ - Artículo no localizado

## 🗺️ Región de Operación

El sistema está configurado para operar en la **Península Ibérica**:
- España (principalmente)
- Portugal
- Cobertura de coordenadas: 36°N - 43°N, 10°W - 4°E

## 💡 Uso Básico

### 1. Crear un nuevo artículo
```bash
curl -X POST http://localhost:5000/api/articulos \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Paquete", "codigo": "PKG001", "ubicacion": "Almacén Madrid"}'
```

### 2. Registrar movimiento
```bash
curl -X POST http://localhost:5000/api/tracking \
  -H "Content-Type: application/json" \
  -d '{"articulo_id": 1, "ubicacion": "Madrid", "latitud": 40.4168, "longitud": -3.7038, "estado": "en_transito"}'
```

### 3. Obtener tracking
```bash
curl http://localhost:5000/api/tracking/1
```

## 📈 Próximas Mejoras

- [ ] Autenticación de usuarios
- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] Integración con GPS del camión
- [ ] Reportes avanzados
- [ ] App móvil nativa
- [ ] Base de datos PostgreSQL
- [ ] Docker para fácil despliegue

## 📄 Licencia

MIT License - Libre para usar y modificar

## 👥 Soporte

Para reportar bugs o sugerencias, abre un issue en este repositorio.

---

**¡Desarrollado con ❤️ para optimizar la gestión de artículos!**
