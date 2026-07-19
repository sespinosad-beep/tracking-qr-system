/**
 * Aplicación principal de Lista de Tareas
 */

class TodoApp {
    constructor() {
        this.tasks = storage.getTasks();
        this.filteredTasks = this.tasks;
        this.init();
    }

    /**
     * Inicializar la aplicación
     */
    init() {
        this.setupEventListeners();
        this.applySettings();
        this.render();
        console.log('✅ Todo App iniciada');
    }

    /**
     * Configurar listeners de eventos
     */
    setupEventListeners() {
        // Entrada de tareas
        ui.elements.addTaskBtn.addEventListener('click', () => this.addTask());
        ui.elements.addTaskBtnExpanded.addEventListener('click', () => this.addTask());
        ui.elements.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        ui.elements.clearInputBtn.addEventListener('click', () => ui.clearForm());

        // Expandir opciones
        ui.elements.expandBtn.addEventListener('click', () => ui.toggleExpandedOptions());

        // Búsqueda y filtros
        ui.elements.searchInput.addEventListener('input', () => this.applyFilters());
        ui.elements.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                ui.setActiveFilter(filter);
                this.applyFilters();
            });
        });

        // Acciones
        ui.elements.exportBtn.addEventListener('click', () => this.exportTasks());
        ui.elements.importBtn.addEventListener('click', () => ui.elements.importFile.click());
        ui.elements.importFile.addEventListener('change', (e) => this.importTasks(e));
        ui.elements.clearAllBtn.addEventListener('click', () => this.confirmClearAll());

        // Tema
        ui.elements.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Configuración
        ui.elements.settingsBtn.addEventListener('click', () => this.openSettings());
        document.addEventListener('click', (e) => {
            if (e.target === ui.elements.settingsModal) {
                this.closeSettings();
            }
        });

        // Configuración dentro del modal
        document.getElementById('notificationsCheckbox').addEventListener('change', (e) => {
            storage.updateSetting('notifications', e.target.checked);
        });
        document.getElementById('autoSaveCheckbox').addEventListener('change', (e) => {
            storage.updateSetting('autoSave', e.target.checked);
        });
        document.getElementById('compactViewCheckbox').addEventListener('change', (e) => {
            storage.updateSetting('compactView', e.target.checked);
            document.body.classList.toggle('compact-view', e.target.checked);
        });
        document.getElementById('fontSizeSlider').addEventListener('change', (e) => {
            const size = e.target.value;
            document.documentElement.style.fontSize = size + 'px';
            document.getElementById('fontSizeValue').textContent = size + 'px';
            storage.updateSetting('fontSize', parseInt(size));
        });
    }

    /**
     * Agregar nueva tarea
     */
    addTask() {
        const formData = ui.getFormData();

        // Validar
        const validation = TodoUtils.validateTask(formData);
        if (!validation.valid) {
            ui.showToast(validation.errors[0], 'error');
            return;
        }

        // Crear tarea
        const task = storage.addTask(formData);
        if (task) {
            this.tasks = storage.getTasks();
            this.applyFilters();
            ui.clearForm();
            ui.collapseExpandedOptions();
            ui.showToast('✅ Tarea agregada exitosamente');
        } else {
            ui.showToast('Error al agregar la tarea', 'error');
        }
    }

    /**
     * Alternar estado de completado
     */
    toggleTask(id) {
        const task = storage.getTask(id);
        if (task) {
            const completedAt = !task.completed ? new Date().toISOString() : null;
            storage.updateTask(id, { completed: !task.completed, completedAt });
            this.tasks = storage.getTasks();
            this.applyFilters();
        }
    }

    /**
     * Editar tarea (placeholder)
     */
    editTask(id) {
        ui.showToast('Función de edición en desarrollo', 'info');
    }

    /**
     * Eliminar tarea
     */
    deleteTask(id) {
        ui.showConfirm(
            'Eliminar tarea',
            '¿Estás seguro de que deseas eliminar esta tarea?',
            () => {
                storage.deleteTask(id);
                this.tasks = storage.getTasks();
                this.applyFilters();
                ui.showToast('🗑️ Tarea eliminada');
            }
        );
    }

    /**
     * Aplicar búsqueda y filtros
     */
    applyFilters() {
        let filtered = this.tasks;

        // Aplicar búsqueda
        const searchQuery = ui.elements.searchInput.value;
        filtered = TodoUtils.searchTasks(filtered, searchQuery);

        // Aplicar filtro
        filtered = TodoUtils.filterTasks(filtered, ui.currentFilter);

        // Ordenar
        filtered = TodoUtils.sortTasks(filtered, 'date');

        this.filteredTasks = filtered;
        this.render();
    }

    /**
     * Renderizar la aplicación
     */
    render() {
        const stats = TodoUtils.calculateStats(this.tasks);
        ui.updateStats(stats);
        ui.renderTasks(this.filteredTasks);
    }

    /**
     * Exportar tareas
     */
    exportTasks() {
        const jsonData = storage.exportTasks();
        if (jsonData) {
            const filename = `tareas-${new Date().toISOString().split('T')[0]}.json`;
            TodoUtils.downloadFile(jsonData, filename);
            ui.showToast('📥 Tareas exportadas');
        } else {
            ui.showToast('Error al exportar', 'error');
        }
    }

    /**
     * Importar tareas
     */
    importTasks(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const count = storage.importTasks(e.target.result);
                this.tasks = storage.getTasks();
                this.applyFilters();
                ui.showToast(`📤 Se importaron ${count} tareas`);
            } catch (error) {
                ui.showToast('Error al importar: ' + error.message, 'error');
            }
        };
        reader.readAsText(file);
        ui.elements.importFile.value = '';
    }

    /**
     * Confirmar eliminar todo
     */
    confirmClearAll() {
        if (this.tasks.length === 0) {
            ui.showToast('No hay tareas para eliminar', 'warning');
            return;
        }

        ui.showConfirm(
            'Eliminar todas las tareas',
            '⚠️ ¿Estás seguro? Esta acción no se puede deshacer.',
            () => {
                storage.clearAllTasks();
                this.tasks = [];
                this.applyFilters();
                ui.showToast('🗑️ Todas las tareas eliminadas');
            }
        );
    }

    /**
     * Cambiar tema
     */
    toggleTheme() {
        const currentTheme = storage.getSettings().theme;
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        storage.updateSetting('theme', newTheme);
        ui.applyTheme(newTheme);
    }

    /**
     * Abrir configuración
     */
    openSettings() {
        const settings = storage.getSettings();
        document.getElementById('notificationsCheckbox').checked = settings.notifications;
        document.getElementById('autoSaveCheckbox').checked = settings.autoSave;
        document.getElementById('compactViewCheckbox').checked = settings.compactView;
        document.getElementById('fontSizeSlider').value = settings.fontSize;
        document.getElementById('fontSizeValue').textContent = settings.fontSize + 'px';
        ui.elements.settingsModal.style.display = 'flex';
    }

    /**
     * Cerrar configuración
     */
    closeSettings() {
        ui.elements.settingsModal.style.display = 'none';
    }

    /**
     * Aplicar configuración guardada
     */
    applySettings() {
        const settings = storage.getSettings();
        ui.applyTheme(settings.theme);
        document.documentElement.style.fontSize = settings.fontSize + 'px';
        document.body.classList.toggle('compact-view', settings.compactView);
    }
}

// Instancia global y funciones auxiliares
let app;

window.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});

// Funciones globales para onclick
function closeSettings() {
    app.closeSettings();
}

function closeConfirm() {
    ui.closeConfirm();
}