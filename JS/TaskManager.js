const API_URL = 'https://gestordtareas-api.onrender.com/api/tareas';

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
    if (!fecha) {
        return '';
    }
    const soloFecha = String(fecha).split('T')[0];
    const [year, month, day] = soloFecha.split('-');
    return day + '/' + month + '/' + year;
}

function mapearDeApi(task) {
    return {
        id: task.id,
        name: task.titulo,
        description: task.descripcion,
        dueDate: task.fechaEntrega,
        priority: String(task.prioridad || '').toLowerCase(),
        status: String(task.estado || '').toLowerCase()
    };
}

function mapearParaApi(name, description, dueDate, priority, status) {
    return {
        titulo: name,
        descripcion: description,
        fechaEntrega: dueDate,
        prioridad: String(priority || '').toUpperCase(),
        estado: String(status || '').toUpperCase()
    };
}

class TaskManager {
    constructor() {
        this.tasks = [];
    }

    async load() {
        const res = await fetch(API_URL);
        if (!res.ok) {
            throw new Error('No se pudieron cargar las tareas');
        }
        const data = await res.json();
        this.tasks = data.map(mapearDeApi);
    }

    async addTask(name, description, dueDate, priority, status) {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(mapearParaApi(name, description, dueDate, priority, status))
        });
        if (!res.ok) {
            throw new Error('No se pudo crear la tarea');
        }
        const creada = await res.json();
        this.tasks.push(mapearDeApi(creada));
    }

    async toggleTask(taskId) {
        const res = await fetch(`${API_URL}/${taskId}/toggle`, {
            method: 'PATCH'
        });
        if (!res.ok) {
            throw new Error('No se pudo cambiar el estado');
        }
        const actualizada = await res.json();
        const mapeada = mapearDeApi(actualizada);
        this.tasks = this.tasks.map((task) => task.id === mapeada.id ? mapeada : task);
    }

    async deleteTask(taskId) {
        const res = await fetch(`${API_URL}/${taskId}`, {
            method: 'DELETE'
        });
        if (!res.ok) {
            throw new Error('No se pudo eliminar la tarea');
        }
        this.tasks = this.tasks.filter((task) => task.id !== Number(taskId));
    }

    createTaskHtml(id, name, description, dueDate, priority, status) {
        const prioKey = String(priority).toLowerCase();
        const statusKey = String(status).toLowerCase();

        const [clasePrioridad, textoPrioridad] = prioridadBadges[prioKey] || ['badge-media', priority];
        const [claseEstado, textoEstado] = estadoBadges[statusKey] || ['badge-pendiente', status];
        const esCompletada = statusKey === 'completada';

        return `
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
    }

    render() {
        const taskList = document.getElementById('lista-tareas');
        taskList.innerHTML = '';

        for (const task of this.tasks) {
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

    getTaskById(taskId) {
        let foundTask;

        for (const task of this.tasks) {
            if (task.id === Number(taskId)) {
                foundTask = task;
            }
        }

        return foundTask;
    }
}