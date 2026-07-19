from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import os
from datetime import datetime
import qrcode
import io
import base64

from config import config
from models import db, Articulo, Tracking, Usuario
from database.excel_handler import ExcelHandler

load_dotenv()

app = Flask(__name__)
app.config.from_object(config[os.getenv('FLASK_ENV', 'development')])

db.init_app(app)
CORS(app)

excel_handler = None

@app.before_request
def before_request():
    """Antes de cada request"""
    global excel_handler
    if excel_handler is None:
        excel_handler = ExcelHandler(app.config['EXCEL_FOLDER'])

# ==================== RUTAS DE ARTÍCULOS ====================

@app.route('/api/articulos', methods=['GET'])
def get_articulos():
    """Obtener todos los artículos con filtros opcionales"""
    estado = request.args.get('estado')
    codigo = request.args.get('codigo')
    
    query = Articulo.query
    
    if estado:
        query = query.filter_by(estado=estado)
    if codigo:
        query = query.filter_by(codigo=codigo)
    
    articulos = query.all()
    return jsonify([a.to_dict() for a in articulos]), 200

@app.route('/api/articulos/<int:articulo_id>', methods=['GET'])
def get_articulo(articulo_id):
    """Obtener un artículo específico"""
    articulo = Articulo.query.get_or_404(articulo_id)
    return jsonify(articulo.to_dict()), 200

@app.route('/api/articulos', methods=['POST'])
def crear_articulo():
    """Crear nuevo artículo y generar QR"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['nombre', 'codigo']):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
    
    if Articulo.query.filter_by(codigo=data['codigo']).first():
        return jsonify({'error': 'El código ya existe'}), 409
    
    articulo = Articulo(
        nombre=data['nombre'],
        codigo=data['codigo'],
        ubicacion=data.get('ubicacion', 'Almacén'),
        cantidad=data.get('cantidad', 1),
        descripcion=data.get('descripcion', '')
    )
    
    db.session.add(articulo)
    db.session.commit()
    
    # Generar QR
    qr_code = generar_qr(articulo.id)
    articulo.qr_code = qr_code
    db.session.commit()
    
    return jsonify(articulo.to_dict()), 201

@app.route('/api/articulos/<int:articulo_id>', methods=['PUT'])
def actualizar_articulo(articulo_id):
    """Actualizar artículo"""
    articulo = Articulo.query.get_or_404(articulo_id)
    data = request.get_json()
    
    if 'nombre' in data:
        articulo.nombre = data['nombre']
    if 'ubicacion' in data:
        articulo.ubicacion = data['ubicacion']
    if 'estado' in data:
        articulo.estado = data['estado']
    if 'cantidad' in data:
        articulo.cantidad = data['cantidad']
    if 'descripcion' in data:
        articulo.descripcion = data['descripcion']
    
    db.session.commit()
    return jsonify(articulo.to_dict()), 200

@app.route('/api/articulos/<int:articulo_id>', methods=['DELETE'])
def eliminar_articulo(articulo_id):
    """Eliminar artículo"""
    articulo = Articulo.query.get_or_404(articulo_id)
    db.session.delete(articulo)
    db.session.commit()
    return jsonify({'mensaje': 'Artículo eliminado'}), 200

# ==================== RUTAS DE TRACKING ====================

@app.route('/api/tracking/<int:articulo_id>', methods=['GET'])
def get_tracking(articulo_id):
    """Obtener historial de tracking de un artículo"""
    Articulo.query.get_or_404(articulo_id)
    
    registros = Tracking.query.filter_by(articulo_id=articulo_id).order_by(Tracking.fecha).all()
    return jsonify([r.to_dict() for r in registros]), 200

@app.route('/api/tracking', methods=['POST'])
def registrar_tracking():
    """Registrar nuevo movimiento de artículo"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['articulo_id', 'ubicacion', 'latitud', 'longitud']):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
    
    articulo = Articulo.query.get_or_404(data['articulo_id'])
    
    tracking = Tracking(
        articulo_id=data['articulo_id'],
        ubicacion=data['ubicacion'],
        latitud=data['latitud'],
        longitud=data['longitud'],
        estado=data.get('estado', articulo.estado),
        notas=data.get('notas', ''),
        usuario_id=data.get('usuario_id')
    )
    
    # Actualizar estado del artículo
    articulo.estado = tracking.estado
    
    db.session.add(tracking)
    db.session.commit()
    
    return jsonify(tracking.to_dict()), 201

@app.route('/api/tracking/ruta/<int:articulo_id>', methods=['GET'])
def obtener_ruta(articulo_id):
    """Obtener ruta completa de un artículo"""
    Articulo.query.get_or_404(articulo_id)
    
    registros = Tracking.query.filter_by(articulo_id=articulo_id).order_by(Tracking.fecha).all()
    
    puntos = []
    for registro in registros:
        if registro.latitud and registro.longitud:
            puntos.append({
                'latitud': registro.latitud,
                'longitud': registro.longitud,
                'ubicacion': registro.ubicacion,
                'fecha': registro.fecha.isoformat(),
                'estado': registro.estado
            })
    
    return jsonify({'puntos': puntos, 'total': len(puntos)}), 200

# ==================== RUTAS DE QR ====================

@app.route('/api/qr/<int:articulo_id>', methods=['GET'])
def obtener_qr(articulo_id):
    """Obtener código QR de un artículo"""
    articulo = Articulo.query.get_or_404(articulo_id)
    
    if not articulo.qr_code:
        articulo.qr_code = generar_qr(articulo.id)
        db.session.commit()
    
    return jsonify({
        'id': articulo.id,
        'codigo': articulo.codigo,
        'qr': articulo.qr_code
    }), 200

def generar_qr(articulo_id):
    """Generar código QR con datos del artículo"""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=5,
    )
    qr.add_data(f"https://tracking.local/articulo/{articulo_id}")
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    img_str = base64.b64encode(buffer.getvalue()).decode()
    
    return f"data:image/png;base64,{img_str}"

# ==================== RUTAS DE ADMINISTRACIÓN ====================

@app.route('/api/admin/importar-excel', methods=['POST'])
def importar_excel():
    """Importar artículos desde Excel"""
    success, message, count = excel_handler.importar_articulos()
    
    if success:
        return jsonify({
            'mensaje': message,
            'articulos_importados': count
        }), 200
    else:
        return jsonify({'error': message}), 400

@app.route('/api/admin/exportar-excel', methods=['GET'])
def exportar_excel():
    """Exportar datos a Excel"""
    success, message, filepath = excel_handler.exportar_tracking()
    
    if success:
        return jsonify({
            'mensaje': message,
            'archivo': filepath
        }), 200
    else:
        return jsonify({'error': message}), 400

@app.route('/api/admin/estadisticas', methods=['GET'])
def obtener_estadisticas():
    """Obtener estadísticas del sistema"""
    total_articulos = Articulo.query.count()
    en_almacen = Articulo.query.filter_by(estado='en_almacen').count()
    en_transito = Articulo.query.filter_by(estado='en_transito').count()
    entregados = Articulo.query.filter_by(estado='entregado').count()
    perdidos = Articulo.query.filter_by(estado='perdido').count()
    total_movimientos = Tracking.query.count()
    
    return jsonify({
        'total_articulos': total_articulos,
        'en_almacen': en_almacen,
        'en_transito': en_transito,
        'entregados': entregados,
        'perdidos': perdidos,
        'total_movimientos': total_movimientos
    }), 200

# ==================== RUTAS DE USUARIOS ====================

@app.route('/api/usuarios', methods=['GET'])
def get_usuarios():
    """Obtener todos los usuarios"""
    usuarios = Usuario.query.all()
    return jsonify([u.to_dict() for u in usuarios]), 200

@app.route('/api/usuarios', methods=['POST'])
def crear_usuario():
    """Crear nuevo usuario"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['nombre', 'email', 'rol']):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
    
    if Usuario.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'El email ya existe'}), 409
    
    usuario = Usuario(
        nombre=data['nombre'],
        email=data['email'],
        rol=data.get('rol', 'almacenero')
    )
    
    db.session.add(usuario)
    db.session.commit()
    
    return jsonify(usuario.to_dict()), 201

# ==================== RUTAS DE SALUD ====================

@app.route('/api/health', methods=['GET'])
def health():
    """Verificar salud de la aplicación"""
    return jsonify({
        'status': 'ok',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    }), 200

@app.route('/api', methods=['GET'])
def api_info():
    """Información de la API"""
    return jsonify({
        'nombre': 'Sistema de Control de Artículos con QR',
        'version': '1.0.0',
        'descripcion': 'Aplicación para gestionar artículos con códigos QR y tracking en tiempo real',
        'endpoints': {
            'articulos': '/api/articulos',
            'tracking': '/api/tracking',
            'qr': '/api/qr/<id>',
            'salud': '/api/health'
        }
    }), 200

# ==================== MANEJO DE ERRORES ====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Recurso no encontrado'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Error interno del servidor'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)
