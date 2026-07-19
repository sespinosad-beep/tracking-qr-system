# 📦 Sistema QR Tracking

**Sistema web completo para tracking de artículos mediante códigos QR en tiempo real**

## 🚀 Características

✅ **Gestión de Artículos**
- Crear, editar y eliminar artículos
- Asignar códigos QR únicos
- Seguimiento de estado (En almacén, En tránsito, Entregado, Perdido)
- Descripción y cantidad de artículos

✅ **Códigos QR**
- Generación automática de códigos QR
- Descargar QR en formato PNG
- Códigos únicos por artículo

✅ **Tracking en Tiempo Real**
- Mapa interactivo de la Península Ibérica
- Visualización de ubicaciones en tiempo real
- Historial completo de movimientos
- Alertas y notificaciones

✅ **Filtrado y Búsqueda**
- Filtrar por estado
- Búsqueda por código de artículo
- Vista en grid responsive

✅ **Persistencia de Datos**
- LocalStorage para almacenamiento
- Backup y restauración de datos
- Exportación de información

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Mapas**: Leaflet.js
- **Códigos QR**: QRCode.js
- **Almacenamiento**: LocalStorage
- **Diseño**: CSS Grid, Flexbox

## 📁 Estructura del Proyecto

```
tracking-qr-system/
├── index.html          # Página principal
├── css/
│   └── style.css       # Estilos globales
├── js/
│   ├── main.js         # Lógica principal
│   └── map.js          # Funcionalidades del mapa
├── README.md           # Este archivo
└── .gitignore          # Archivos a ignorar
```

## 🚀 Inicio Rápido

### Opción 1: GitHub Pages (Recomendado)

1. Fork este repositorio
2. Ve a Settings → Pages
3. Selecciona la rama `gh-pages-clean` como fuente
4. Accede a `https://[usuario].github.io/tracking-qr-system`

### Opción 2: Local

1. Clona el repositorio:
```bash
git clone https://github.com/sespinosad-beep/tracking-qr-system.git
cd tracking-qr-system
```

2. Abre `index.html` en tu navegador

## 📚 Uso

### Crear Artículo
1. Haz clic en el botón "➕ Nuevo"
2. Completa el formulario con los datos
3. Haz clic en "Crear Artículo"
4. Descarga el código QR generado

### Actualizar Estado
1. Selecciona un artículo
2. Haz clic en "✏️ Editar"
3. Selecciona el nuevo estado
4. El historial se actualiza automáticamente

### Ver Tracking
1. Haz clic en "📍 Tracking" en cualquier artículo
2. Visualiza el historial completo de movimientos
3. Consulta la ubicación actual y todos los eventos

### Usar Mapa
1. Navega a la sección "🗺️ Mapa"
2. Visualiza todos los artículos en la Península Ibérica
3. Haz clic en los marcadores para detalles

## 🎨 Personalización

### Cambiar Colores
Edita las variables CSS en `css/style.css`:
```css
:root {
    --color-primary: #667eea;
    --color-secondary: #764ba2;
    /* ... más colores ... */
}
```

### Agregar Ubicaciones
Edita la lista de localizaciones en `js/map.js`:
```javascript
const localizaciones = {
    'Tu Ubicación': { lat: 40.4168, lng: -3.7038 },
    // ... más ubicaciones ...
};
```

## 💾 Exportar Datos

- Los datos se guardan automáticamente en LocalStorage
- Descarga el backup desde la consola del navegador
- Exporta como JSON para procesamiento

## 📱 Responsive

✅ Optimizado para:
- Desktop (1920px+)
- Tablet (768px - 1024px)
- Mobile (320px - 767px)

## 🔒 Seguridad

- Los datos se almacenan localmente en el navegador
- Sin conexión a servidores externos (excepto CDN)
- Código de cliente completamente seguro

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu característica
3. Haz commit de tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 👨‍💻 Autor

Desarrollado por **sespinosad-beep**

## 📞 Soporte

Para reportar problemas o sugerencias, abre un issue en GitHub.

---

**Hecho con ❤️ para logística y tracking**