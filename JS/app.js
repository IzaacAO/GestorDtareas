const taskManager = new TaskManager();

const form = document.getElementById('tareasform');
const errorAlert = document.getElementById('erroralerta');
const taskList = document.getElementById('lista-tareas');
const spotifyEnlace = document.getElementById('spotifyEnlace');
const spotifyBoton = document.getElementById('spotifyBoton');
const spotifyReproductor = document.getElementById('spotifyReproductor');
const pantallaTemporizador = document.getElementById('pantallaTemporizador');
const campoMinutos = document.getElementById('campoMinutos');
const campoSegundos = document.getElementById('campoSegundos');
const botonIniciar = document.getElementById('botonIniciar');
const botonPausar = document.getElementById('botonPausar');
const botonReiniciar = document.getElementById('botonReiniciar');

let intervaloTemporizador = null;
let tiempoRestante = 0;
let momentoFin = 0;

function mostrarError(mensaje) {
    errorAlert.innerHTML = mensaje;
    errorAlert.classList.remove('d-none');
}

function ocultarError() {
    errorAlert.classList.add('d-none');
}

function hoy() {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${año}-${mes}-${dia}`;
}
document.querySelector('#fecha').min = hoy();

(
    async () => {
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
    } else if (dato.fecha < hoy()) {
        errores.push('La fecha de entrega no puede ser anterior a la de hoy.');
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

function leerTiempoInicial() {
    const minutos = Number(campoMinutos.value) || 0;
    const segundos = Number(campoSegundos.value) || 0;
    return (minutos * 60 + segundos) * 1000;
}

function formatearTiempo(milisegundos) {
    const totalSegundos = Math.ceil(milisegundos / 1000);
    const minutos = String(Math.floor(totalSegundos / 60)).padStart(2, '0');
    const segundos = String(totalSegundos % 60).padStart(2, '0');
    return `${minutos}:${segundos}`;
}

function sonarAlarma() {
    try {
        const contextoAudio = new (window.AudioContext || window.webkitAudioContext)();
        const oscilador = contextoAudio.createOscillator();
        oscilador.frequency.value = 880;
        oscilador.connect(contextoAudio.destination);
        oscilador.start();
        oscilador.stop(contextoAudio.currentTime + 0.6);
    } catch (error) {
        console.error(error);
    }
}

function actualizarTemporizador() {
    const faltan = momentoFin - Date.now();

    if (faltan <= 0) {
        clearInterval(intervaloTemporizador);
        intervaloTemporizador = null;
        tiempoRestante = 0;
        pantallaTemporizador.textContent = '00:00';
        pantallaTemporizador.classList.add('text-danger');
        sonarAlarma();
        return;
    }

    pantallaTemporizador.textContent = formatearTiempo(faltan);
}

botonIniciar.addEventListener('click', function () {
    if (intervaloTemporizador !== null) return;

    if (tiempoRestante === 0) {
        tiempoRestante = leerTiempoInicial();
    }
    if (tiempoRestante <= 0) return;

    pantallaTemporizador.classList.remove('text-danger');
    momentoFin = Date.now() + tiempoRestante;
    intervaloTemporizador = setInterval(actualizarTemporizador, 250);
    actualizarTemporizador();
});

botonPausar.addEventListener('click', function () {
    if (intervaloTemporizador === null) return;
    clearInterval(intervaloTemporizador);
    intervaloTemporizador = null;
    tiempoRestante = momentoFin - Date.now();
});

botonReiniciar.addEventListener('click', function () {
    clearInterval(intervaloTemporizador);
    intervaloTemporizador = null;
    tiempoRestante = 0;
    pantallaTemporizador.classList.remove('text-danger');
    pantallaTemporizador.textContent = formatearTiempo(leerTiempoInicial());
});

[campoMinutos, campoSegundos].forEach(function (campo) {
    campo.addEventListener('input', function () {
        if (intervaloTemporizador === null) {
            tiempoRestante = 0;
            pantallaTemporizador.classList.remove('text-danger');
            pantallaTemporizador.textContent = formatearTiempo(leerTiempoInicial());
        }
    });
});