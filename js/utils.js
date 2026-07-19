/**
 * Funciones auxiliares y utilidades
 */

class TodoUtils {
    /**
     * Formatear fecha para mostrar
     */
    static formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const isToday = date.toDateString() === today.toDateString();
        const isTomorrow = date.toDateString() === tomorrow.toDateString();
        const isOverdue = date < today && !isToday;

        if (isToday) return '🗓️ Hoy';
        if (isTomorrow) return '🗓️ Mañana';
        if (isOverdue) return `⚠️ Vencida (${date.toLocaleDateString()})`;
        return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    }

    /**
     * Obtener diferencia de días
     */
    static getDaysUntil(dateString) {
        if (!dateString) return null;
        const date = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);
        const diff = Math.floor((date - today) / (1000 * 60 * 60 * 24));
        return diff;
    }

    /**
     * Comprobar si una tarea está vencida
     */
    static isOverdue(dateString) {
        if (!dateString) return false;
        return this.getDaysUntil(dateString) < 0;
    }

    /**
     * Comprobar si es hoy
     */
    static isToday(dateString) {
        if (!dateString) return false;
        return this.getDaysUntil(dateString) === 0;
    }

    /**
     * Buscar en tareas
     */
    static searchTasks(tasks, query) {
        if (!query) return tasks;
        const lowerQuery = query.toLowerCase();
        return tasks.filter(task => 
            task.title.toLowerCase().includes(lowerQuery) ||
            (task.description && task.description.toLowerCase().includes(lowerQuery))
        );
    }

    /**
     * Filtrar tareas por estado
     */
    static filterTasks(tasks, filter) {
        switch (filter) {
            case 'completed':
                return tasks.filter(t => t.completed);
            case 'pending':
                return tasks.filter(t => !t.completed);
            case 'high-priority':
                return tasks.filter(t => t.priority === 'Alta');
            case 'today':
                return tasks.filter(t => this.isToday(t.dueDate));
            default:
                return tasks;
        }
    }

    /**
     * Ordenar tareas
     */
    static sortTasks(tasks, sortBy = 'date') {
        const sorted = [...tasks];
        
        switch (sortBy) {
            case 'priority':
                const priorityOrder = { 'Alta': 1, 'Media': 2, 'Baja': 3 };
                sorted.sort((a, b) => 
                    (priorityOrder[a.priority] || 999) - (priorityOrder[b.priority] || 999)
                );
                break;
            case 'date':
                sorted.sort((a, b) => {
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                });
                break;
            case 'created':
                sorted.sort((a, b) => 
                    new Date(b.createdAt) - new Date(a.createdAt)
                );
                break;
        }
        
        return sorted;
    }

    /**
     * Calcular estadísticas
     */
    static calculateStats(tasks) {
        return {
            total: tasks.length,
            completed: tasks.filter(t => t.completed).length,
            pending: tasks.filter(t => !t.completed).length,
            percent: tasks.length > 0 
                ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100)
                : 0,
            overdue: tasks.filter(t => !t.completed && this.isOverdue(t.dueDate)).length,
            today: tasks.filter(t => this.isToday(t.dueDate)).length
        };
    }

    /**
     * Descargar archivo
     */
    static downloadFile(content, filename) {
        const blob = new Blob([content], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    /**
     * Copiar al portapapeles
     */
    static copyToClipboard(text) {
        return navigator.clipboard.writeText(text);
    }

    /**
     * Generar color para categoría
     */
    static getCategoryColor(category) {
        const colors = {
            'Trabajo': '#4299e1',
            'Personal': '#667eea',
            'Compras': '#f6ad55',
            'Salud': '#48bb78',
            'Otro': '#a0aec0'
        };
        return colors[category] || colors['Otro'];
    }

    /**
     * Validar tarea
     */
    static validateTask(task) {
        const errors = [];
        
        if (!task.title || task.title.trim().length === 0) {
            errors.push('El título es requerido');
        }
        if (task.title && task.title.length > 200) {
            errors.push('El título no debe exceder 200 caracteres');
        }
        if (task.description && task.description.length > 1000) {
            errors.push('La descripción no debe exceder 1000 caracteres');
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
}