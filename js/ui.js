/**
 * Gestión de la interfaz de usuario (UI)
 */

class TodoUI {
    constructor() {
        this.elements = {
            taskInput: document.getElementById('taskInput'),
            categorySelect: document.getElementById('categorySelect'),
            prioritySelect: document.getElementById('prioritySelect'),
            dueDateInput: document.getElementById('dueDateInput'),
            descriptionInput: document.getElementById('descriptionInput'),
            searchInput: document.getElementById('searchInput'),
            tasksList: document.getElementById('tasksList'),
            emptyState: document.getElementById('emptyState'),
            totalTasks: document.getElementById('totalTasks'),
            completedTasks: document.getElementById('completedTasks'),
            pendingTasks: document.getElementById('pendingTasks'),
            progressPercent: document.getElementById('progressPercent'),
            addTaskBtn: document.getElementById('addTaskBtn'),
            addTaskBtnExpanded: document.getElementById('addTaskBtnExpanded'),
            expandBtn: document.getElementById('expandBtn'),
            expandedOptions: document.getElementById('expandedOptions'),
            clearInputBtn: document.getElementById('clearInputBtn'),
            filterButtons: document.querySelectorAll('.filter-btn'),
            exportBtn: document.getElementById('exportBtn'),
            importBtn: document.getElementById('importBtn'),
            importFile: document.getElementById('importFile'),
            clearAllBtn: document.getElementById('clearAllBtn'),
            themeToggle: document.getElementById('themeToggle'),
            settingsBtn: document.getElementById('settingsBtn'),
            settingsModal: document.getElementById('settingsModal'),
            toast: document.getElementById('toast'),
            confirmModal: document.getElementById('confirmModal')
        };
        this.currentFilter = 'all';
    }

    /**
     * Renderizar lista de tareas
     */
    renderTasks(tasks) {
        const { tasksList, emptyState } = this.elements;

        if (tasks.length === 0) {
            tasksList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        tasksList.innerHTML = tasks.map(task => this.createTaskElement(task)).join('');
    }

    /**
     * Crear elemento de tarea
     */
    createTaskElement(task) {
        const isOverdue = TodoUtils.isOverdue(task.dueDate) && !task.completed;
        const dateText = TodoUtils.formatDate(task.dueDate);

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="app.toggleTask('${task.id}')"
                >
                <div class="task-content">
                    <div class="task-header">
                        <div class="task-title">${this.escapeHtml(task.title)}</div>
                    </div>
                    <div class="task-meta">
                        ${task.category ? `<span class="task-badge badge-category">${task.category}</span>` : ''}
                        ${task.priority ? `<span class="task-badge badge-priority-${task.priority.toLowerCase()}">${task.priority === 'Alta' ? '🔴' : task.priority === 'Media' ? '🟡' : '🟢'} ${task.priority}</span>` : ''}
                        ${dateText ? `<span class="task-date ${isOverdue ? 'overdue' : ''}">${dateText}</span>` : ''}
                    </div>
                    ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                </div>
                <div class="task-actions">
                    <button class="task-btn" onclick="app.editTask('${task.id}')" title="Editar">✏️</button>
                    <button class="task-btn task-btn-delete" onclick="app.deleteTask('${task.id}')" title="Eliminar">🗑️</button>
                </div>
            </div>
        `;
    }

    /**
     * Actualizar estadísticas
     */
    updateStats(stats) {
        this.elements.totalTasks.textContent = stats.total;
        this.elements.completedTasks.textContent = stats.completed;
        this.elements.pendingTasks.textContent = stats.pending;
        this.elements.progressPercent.textContent = `${stats.percent}%`;
    }

    /**
     * Obtener datos del formulario
     */
    getFormData() {
        return {
            title: this.elements.taskInput.value.trim(),
            description: this.elements.descriptionInput.value.trim(),
            category: this.elements.categorySelect.value,
            priority: this.elements.prioritySelect.value,
            dueDate: this.elements.dueDateInput.value
        };
    }

    /**
     * Limpiar formulario
     */
    clearForm() {
        this.elements.taskInput.value = '';
        this.elements.descriptionInput.value = '';
        this.elements.categorySelect.value = '';
        this.elements.prioritySelect.value = '';
        this.elements.dueDateInput.value = '';
        this.elements.taskInput.focus();
    }

    /**
     * Mostrar notificación (toast)
     */
    showToast(message, type = 'success', duration = 3000) {
        const toast = this.elements.toast;
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, duration);
    }

    /**
     * Mostrar diálogo de confirmación
     */
    showConfirm(title, message, callback) {
        const modal = this.elements.confirmModal;
        document.getElementById('confirmTitle').textContent = title;
        document.getElementById('confirmMessage').textContent = message;
        document.getElementById('confirmBtn').onclick = () => {
            callback();
            this.closeConfirm();
        };
        modal.style.display = 'flex';
    }

    /**
     * Cerrar diálogo de confirmación
     */
    closeConfirm() {
        this.elements.confirmModal.style.display = 'none';
    }

    /**
     * Expandir/Contraer opciones
     */
    toggleExpandedOptions() {
        const isHidden = this.elements.expandedOptions.style.display === 'none';
        this.elements.expandedOptions.style.display = isHidden ? 'flex' : 'none';
        this.elements.expandBtn.textContent = isHidden ? '⬆️' : '⬇️';
    }

    /**
     * Contraer opciones
     */
    collapseExpandedOptions() {
        this.elements.expandedOptions.style.display = 'none';
        this.elements.expandBtn.textContent = '⬇️';
    }

    /**
     * Establecer filtro activo
     */
    setActiveFilter(filter) {
        this.currentFilter = filter;
        this.elements.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
    }

    /**
     * Escapar HTML
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    /**
     * Aplicar tema
     */
    applyTheme(theme) {
        const isDark = theme === 'dark';
        document.body.classList.toggle('dark-theme', isDark);
        this.elements.themeToggle.textContent = isDark ? '☀️' : '🌙';
    }
}

const ui = new TodoUI();