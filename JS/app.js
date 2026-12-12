const taskManager = new TaskManager();

const form = document.getElementById('tareasform');
const errorAlert = document.getElementById('erroralerta');
const taskList = document.getElementById('lista-tareas');
const spotifyEnlace = document.getElementById('spotifyEnlace');
const spotifyBoton = document.getElementById('spotifyBoton');
const spotifyReproductor = document.getElementById('spotifyReproductor');

function mostrarError(mensaje) {
    errorAlert.innerHTML = mensaje;
    errorAlert.classList.remove('d-none');
}

function ocultarError() {
    errorAlert.classList.add('d-none');
}

(async () => {
    try {
        await taskManager.load();
        taskManager.render();
    } catch (error) {
        console.error(error);
        mostrarError('No se pudieron cargar las tareas desde el servidor.');
    }
})();

function validFormFieldInput(dato) {
    const errores = [];

    if (dato.titulo.trim() === '') {
        errores.push('El título no puede estar vacío.');
    }
    if (dato.descripcion.trim() === '') {
        errores.push('La descripción no puede estar vacía.');
    }
    if (dato.fecha === '') {
        errores.push('Debes elegir una fecha de entrega.');
    }
    if (dato.estado === '') {
        errores.push('Debes seleccionar un estado.');
    }
    if (dato.prioridad === '') {
        errores.push('Debes seleccionar una prioridad.');
    }

    return errores;
}

taskList.addEventListener('click', async function (event) {
    if (event.target.classList.contains('done-button')) {
        const parentTask = event.target.closest('.task-card');
        const taskId = Number(parentTask.dataset.taskId);

        try {
            await taskManager.toggleTask(taskId);
            taskManager.render();
            ocultarError();
        } catch (error) {
            console.error(error);
            mostrarError('No se pudo actualizar el estado de la tarea.');
        }
        return;
    }

    if (event.target.classList.contains('delete-button')) {
        const parentTask = event.target.closest('.task-card');
        const taskId = Number(parentTask.dataset.taskId);

        try {
            await taskManager.deleteTask(taskId);
            taskManager.render();
            ocultarError();
        } catch (error) {
            console.error(error);
            mostrarError('No se pudo eliminar la tarea.');
        }
    }
});

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const data = {
        titulo: document.querySelector('#titulo').value,
        descripcion: document.querySelector('#descripcion').value,
        fecha: document.querySelector('#fecha').value,
        estado: document.querySelector('#estado').value,
        prioridad: document.querySelector('#prioridad').value
    };

    const errores = validFormFieldInput(data);

    if (errores.length > 0) {
        mostrarError(errores.join('<br>'));
    } else {
        try {
            ocultarError();
            await taskManager.addTask(data.titulo, data.descripcion, data.fecha, data.prioridad, data.estado);
            taskManager.render();
            form.reset();
        } catch (error) {
            console.error(error);
            mostrarError('No se pudo guardar la tarea.');
        }
    }
});

spotifyBoton.addEventListener('click', function () {
    const enlace = spotifyEnlace.value;
    const patron = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/;
    const resultado = enlace.match(patron);

    if (resultado === null) {
        spotifyReproductor.innerHTML = '<div class="alert alert-danger mb-0">Enlace de Spotify no válido.</div>';
        return;
    }

    const tipo = resultado[1];
    const id = resultado[2];
    const alto = tipo === 'track' ? 152 : 352;

    spotifyReproductor.innerHTML = `
        <iframe src="https://open.spotify.com/embed/${tipo}/${id}?utm_source=generator"
                width="100%" height="${alto}" style="border:0; border-radius:12px;"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
    `;
});