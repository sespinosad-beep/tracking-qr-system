from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Articulo(db.Model):
    """Modelo para artículos"""
    __tablename__ = 'articulos'
    
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(255), nullable=False, index=True)
    codigo = db.Column(db.String(100), unique=True, nullable=False, index=True)
    ubicacion = db.Column(db.String(255), default='Almacén')
    cantidad = db.Column(db.Integer, default=1)
    estado = db.Column(
        db.String(50),
        default='en_almacen',
        index=True
    )  # en_almacen, en_transito, entregado, perdido
    qr_code = db.Column(db.Text)
    descripcion = db.Column(db.Text)
    fecha_creacion = db.Column(db.DateTime, default=datetime.now, index=True)
    fecha_actualizacion = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now)
    
    # Relaciones
    trackings = db.relationship('Tracking', backref='articulo', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'nombre': self.nombre,
            'codigo': self.codigo,
            'ubicacion': self.ubicacion,
            'cantidad': self.cantidad,
            'estado': self.estado,
            'qr': self.qr_code,
            'descripcion': self.descripcion,
            'fecha_creacion': self.fecha_creacion.isoformat(),
            'fecha_actualizacion': self.fecha_actualizacion.isoformat()
        }

class Tracking(db.Model):
    """Modelo para tracking de artículos"""
    __tablename__ = 'tracking'
    
    id = db.Column(db.Integer, primary_key=True)
    articulo_id = db.Column(db.Integer, db.ForeignKey('articulos.id'), nullable=False, index=True)
    ubicacion = db.Column(db.String(255), nullable=False)
    latitud = db.Column(db.Float)
    longitud = db.Column(db.Float)
    estado = db.Column(
        db.String(50),
        default='en_transito',
        index=True
    )  # en_almacen, en_transito, entregado
    fecha = db.Column(db.DateTime, default=datetime.now, index=True)
    notas = db.Column(db.Text)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'))
    
    # Relaciones
    usuario = db.relationship('Usuario', backref='trackings')
    
    def to_dict(self):
        return {
            'id': self.id,
            'articulo_id': self.articulo_id,
            'ubicacion': self.ubicacion,
            'latitud': self.latitud,
            'longitud': self.longitud,
            'estado': self.estado,
            'fecha': self.fecha.isoformat(),
            'notas': self.notas
        }

class Usuario(db.Model):
    """Modelo para usuarios del sistema"""
    __tablename__ = 'usuarios'
    
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255))
    rol = db.Column(
        db.String(50),
        default='almacenero',
        index=True
    )  # admin, conductor, almacenero
    activo = db.Column(db.Boolean, default=True)
    fecha_creacion = db.Column(db.DateTime, default=datetime.now)
    fecha_actualizacion = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now)
    
    def to_dict(self):
        return {
            'id': self.id,
            'nombre': self.nombre,
            'email': self.email,
            'rol': self.rol,
            'activo': self.activo,
            'fecha_creacion': self.fecha_creacion.isoformat()
        }
