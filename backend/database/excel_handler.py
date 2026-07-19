import pandas as pd
import os
from datetime import datetime
from models import db, Articulo, Tracking

class ExcelHandler:
    """Manejo de archivos Excel para importación/exportación"""
    
    def __init__(self, excel_folder='data'):
        self.excel_folder = excel_folder
        self.ensure_folder_exists()
    
    def ensure_folder_exists(self):
        """Crear carpeta si no existe"""
        if not os.path.exists(self.excel_folder):
            os.makedirs(self.excel_folder)
        if not os.path.exists('exports'):
            os.makedirs('exports')
    
    def importar_articulos(self, filename='articulos.xlsx'):
        """Importar artículos desde archivo Excel"""
        try:
            filepath = os.path.join(self.excel_folder, filename)
            
            if not os.path.exists(filepath):
                return False, f"Archivo no encontrado: {filepath}", 0
            
            df = pd.read_excel(filepath)
            
            # Validar columnas requeridas
            columnas_requeridas = ['nombre', 'codigo']
            if not all(col in df.columns for col in columnas_requeridas):
                return False, f"El archivo debe contener las columnas: {', '.join(columnas_requeridas)}", 0
            
            count = 0
            for index, row in df.iterrows():
                # Evitar duplicados
                if Articulo.query.filter_by(codigo=str(row['codigo'])).first():
                    continue
                
                articulo = Articulo(
                    nombre=str(row['nombre']),
                    codigo=str(row['codigo']),
                    ubicacion=str(row.get('ubicacion', 'Almacén')),
                    cantidad=int(row.get('cantidad', 1)),
                    estado=str(row.get('estado', 'en_almacen')),
                    descripcion=str(row.get('descripcion', ''))
                )
                db.session.add(articulo)
                count += 1
            
            db.session.commit()
            return True, f"Se importaron {count} artículos exitosamente", count
        
        except Exception as e:
            db.session.rollback()
            return False, f"Error al importar: {str(e)}", 0
    
    def exportar_tracking(self, filename='tracking_export.xlsx'):
        """Exportar datos de tracking a Excel"""
        try:
            articulos = Articulo.query.all()
            data = []
            
            for articulo in articulos:
                for tracking in articulo.trackings:
                    data.append({
                        'ID Artículo': articulo.id,
                        'Nombre': articulo.nombre,
                        'Código': articulo.codigo,
                        'Ubicación Actual': articulo.ubicacion,
                        'Estado': articulo.estado,
                        'Última Ubicación (Tracking)': tracking.ubicacion,
                        'Latitud': tracking.latitud,
                        'Longitud': tracking.longitud,
                        'Estado (Tracking)': tracking.estado,
                        'Fecha': tracking.fecha,
                        'Notas': tracking.notas
                    })
            
            if not data:
                # Si no hay datos, crear un archivo con headers
                data = [{
                    'ID Artículo': '',
                    'Nombre': '',
                    'Código': '',
                    'Ubicación Actual': '',
                    'Estado': '',
                    'Última Ubicación (Tracking)': '',
                    'Latitud': '',
                    'Longitud': '',
                    'Estado (Tracking)': '',
                    'Fecha': '',
                    'Notas': ''
                }]
            
            df = pd.DataFrame(data)
            filepath = os.path.join('exports', filename)
            df.to_excel(filepath, index=False)
            
            return True, "Datos exportados exitosamente", filepath
        
        except Exception as e:
            return False, f"Error al exportar: {str(e)}", None
    
    def exportar_articulos(self, filename='articulos_export.xlsx'):
        """Exportar artículos a Excel"""
        try:
            articulos = Articulo.query.all()
            data = []
            
            for articulo in articulos:
                data.append({
                    'ID': articulo.id,
                    'Nombre': articulo.nombre,
                    'Código': articulo.codigo,
                    'Ubicación': articulo.ubicacion,
                    'Cantidad': articulo.cantidad,
                    'Estado': articulo.estado,
                    'Descripción': articulo.descripcion,
                    'Fecha Creación': articulo.fecha_creacion,
                    'Fecha Actualización': articulo.fecha_actualizacion
                })
            
            df = pd.DataFrame(data)
            filepath = os.path.join('exports', filename)
            df.to_excel(filepath, index=False)
            
            return True, "Artículos exportados exitosamente", filepath
        
        except Exception as e:
            return False, f"Error al exportar: {str(e)}", None
