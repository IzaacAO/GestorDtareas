const prioridadBadges = {
    alta: ['badge-alta', 'Alta'],
    media: ['badge-media', 'Media'],
    baja: ['badge-baja', 'Baja']
};

const estadoBadges = {
    pendiente: ['badge-pendiente', 'Pendiente'],
    progreso: ['badge-progreso', 'En progreso'],
    completada: ['badge-completada', 'Completada']
};

function escapeHTML(text) {

    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatFecha(fecha) {

    const [year, month, day] = fecha.split('-');
    return day + '/' + month + '/' + year;
}


class TaskManager {

    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
    }

    addTask(name, description, dueDate, priority, status) {
        this.currentId++;

        this.tasks.push({
            id: this.currentId,
            name: name,
            description: description,
            dueDate: dueDate,
            priority: priority,
            status: status
        });
    }

    save() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('currentId', String(this.currentId));
    }

    load() {
        const guardadoTasks = localStorage.getItem('tasks');
        const guardadoId = localStorage.getItem('currentId');

        if (guardadoTasks !== null) {
            this.tasks = JSON.parse(guardadoTasks);
        }

        if (guardadoId !== null) {
            this.currentId = Number(guardadoId);
        }
    }

    // Tarea 7, Paso 3: ahora recibe el id como primer parámetro
    createTaskHtml(id, name, description, dueDate, priority, status) {
        const prioKey = String(priority).toLowerCase();
        const statusKey = String(status).toLowerCase();

        const [clasePrioridad, textoPrioridad] = prioridadBadges[prioKey] || ['badge-media', priority];
        const [claseEstado, textoEstado] = estadoBadges[statusKey] || ['badge-pendiente', status];
        const esCompletada = statusKey === 'completada';

        const card = `
        <div class="card task-card prioridad-${prioKey} ${esCompletada ? 'completada' : ''} mb-3" data-task-id="${id}">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <h5 class="card-title">${escapeHTML(name)}</h5>
                    <span class="badge ${clasePrioridad}">${textoPrioridad}</span>
                </div>
                <p class="card-text">${escapeHTML(description)}</p>
            </div>
            <div class="card-footer d-flex justify-content-between align-items-center">
                <small class="text-body-secondary">Entrega: ${formatFecha(dueDate)}</small>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge ${claseEstado} estado-badge">${textoEstado}</span>
                    <button type="button" class="btn btn-sm btn-toggle done-button">${esCompletada ? 'Desmarcar' : 'Completar'}</button>
                    <button type="button" class="btn btn-sm btn-eliminar delete-button">Eliminar</button>
                </div>
            </div>
        </div>
    `;

        return card;
    }

    render() {
        const taskList = document.getElementById('lista-tareas');
        taskList.innerHTML = '';

        for (const task of this.tasks) {
            // Tarea 7, Paso 3: render() envía task.id
            const html = this.createTaskHtml(
                task.id,
                task.name,
                task.description,
                task.dueDate,
                task.priority,
                task.status
            );
            taskList.insertAdjacentHTML('afterbegin', html);
        }
    }

    // Tarea 7, Paso 4
    getTaskById(taskId) {
        let foundTask;

        for (const task of this.tasks) {
            if (task.id === Number(taskId)) {
                foundTask = task;
            }
        }

        return foundTask;
    }

    // Tarea 6
    deleteTask(taskId) {
        const newTasks = [];

        for (const task of this.tasks) {
            if (task.id !== Number(taskId)) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

    toggleTask(taskId) {
        const task = this.getTaskById(taskId);

        if (task !== undefined) {
            task.status = task.status === 'completada' ? 'pendiente' : 'completada';
        }
    }

}