/**
 * Gestión de almacenamiento local (localStorage)
 * Manejo de persistencia de datos
 */

class TodoStorage {
    constructor() {
        this.storageKey = 'todoList';
        this.settingsKey = 'todoSettings';
        this.initializeStorage();
    }

    /**
     * Inicializar el almacenamiento si no existe
     */
    initializeStorage() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.settingsKey)) {
            this.saveSettings(this.getDefaultSettings());
        }
    }

    /**
     * Obtener configuración por defecto
     */
    getDefaultSettings() {
        return {
            theme: this.getSystemTheme(),
            notifications: false,
            autoSave: true,
            compactView: false,
            fontSize: 16
        };
    }

    /**
     * Obtener tema del sistema
     */
    getSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    /**
     * Guardar todas las tareas
     */
    saveTasks(tasks) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(tasks));
            return true;
        } catch (error) {
            console.error('Error al guardar tareas:', error);
            return false;
        }
    }

    /**
     * Obtener todas las tareas
     */
    getTasks() {
        try {
            const tasks = localStorage.getItem(this.storageKey);
            return tasks ? JSON.parse(tasks) : [];
        } catch (error) {
            console.error('Error al obtener tareas:', error);
            return [];
        }
    }

    /**
     * Agregar una nueva tarea
     */
    addTask(task) {
        try {
            const tasks = this.getTasks();
            task.id = this.generateId();
            task.createdAt = new Date().toISOString();
            task.completed = false;
            tasks.push(task);
            this.saveTasks(tasks);
            return task;
        } catch (error) {
            console.error('Error al agregar tarea:', error);
            return null;
        }
    }

    /**
     * Actualizar una tarea
     */
    updateTask(id, updatedData) {
        try {
            const tasks = this.getTasks();
            const index = tasks.findIndex(t => t.id === id);
            if (index !== -1) {
                tasks[index] = { ...tasks[index], ...updatedData };
                this.saveTasks(tasks);
                return tasks[index];
            }
            return null;
        } catch (error) {
            console.error('Error al actualizar tarea:', error);
            return null;
        }
    }

    /**
     * Eliminar una tarea
     */
    deleteTask(id) {
        try {
            const tasks = this.getTasks();
            const filteredTasks = tasks.filter(t => t.id !== id);
            this.saveTasks(filteredTasks);
            return true;
        } catch (error) {
            console.error('Error al eliminar tarea:', error);
            return false;
        }
    }

    /**
     * Obtener una tarea por ID
     */
    getTask(id) {
        const tasks = this.getTasks();
        return tasks.find(t => t.id === id);
    }

    /**
     * Guardar configuración
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.settingsKey, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error al guardar configuración:', error);
            return false;
        }
    }

    /**
     * Obtener configuración
     */
    getSettings() {
        try {
            const settings = localStorage.getItem(this.settingsKey);
            return settings ? JSON.parse(settings) : this.getDefaultSettings();
        } catch (error) {
            console.error('Error al obtener configuración:', error);
            return this.getDefaultSettings();
        }
    }

    /**
     * Actualizar una configuración específica
     */
    updateSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        return this.saveSettings(settings);
    }

    /**
     * Generar ID único
     */
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Limpiar todas las tareas
     */
    clearAllTasks() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify([]));
            return true;
        } catch (error) {
            console.error('Error al limpiar tareas:', error);
            return false;
        }
    }

    /**
     * Exportar tareas como JSON
     */
    exportTasks() {
        try {
            const tasks = this.getTasks();
            const data = {
                version: '1.0',
                exported: new Date().toISOString(),
                taskCount: tasks.length,
                tasks: tasks
            };
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Error al exportar tareas:', error);
            return null;
        }
    }

    /**
     * Importar tareas desde JSON
     */
    importTasks(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            // Validar estructura
            if (!Array.isArray(data.tasks) && !Array.isArray(data)) {
                throw new Error('Formato de archivo inválido');
            }

            const tasks = Array.isArray(data.tasks) ? data.tasks : data;
            const currentTasks = this.getTasks();
            
            // Evitar IDs duplicados
            const existingIds = new Set(currentTasks.map(t => t.id));
            const newTasks = tasks.filter(t => !existingIds.has(t.id));
            
            const allTasks = [...currentTasks, ...newTasks];
            this.saveTasks(allTasks);
            
            return newTasks.length;
        } catch (error) {
            console.error('Error al importar tareas:', error);
            throw error;
        }
    }

    /**
     * Obtener información de uso de almacenamiento
     */
    getStorageInfo() {
        try {
            const tasks = localStorage.getItem(this.storageKey);
            const settings = localStorage.getItem(this.settingsKey);
            const total = (tasks ? tasks.length : 0) + (settings ? settings.length : 0);
            const maxSize = 5 * 1024 * 1024; // 5MB
            const percentUsed = (total / maxSize * 100).toFixed(2);
            
            return {
                used: total,
                max: maxSize,
                percentUsed: percentUsed,
                tasksCount: this.getTasks().length
            };
        } catch (error) {
            console.error('Error al obtener info de almacenamiento:', error);
            return null;
        }
    }
}

// Instancia global
const storage = new TodoStorage();