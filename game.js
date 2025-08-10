let score = 5; // Empieza con 5 puntos
let level = 1;
let running = false;
let timeLeft;
let timeInterval;
let emojiTimeout;
let pausado = false;

// Obtener dificultad de localStorage o por defecto "medio"
let dificultad = localStorage.getItem("dificultadEmoji") || "medio";

let velocidadBase, emojisBuenos, emojisMalos, penalizacionMalo, probabilidadBueno;

// Configuración por dificultad
if (dificultad === "facil") {
    velocidadBase = 2000; // Más lento
    probabilidadBueno = 1; // siempre bueno
    penalizacionMalo = 0; // no hay malos
    emojisBuenos = ["😀", "😂", "😍", "😎", "🤩", "😇", "🥳"];
    emojisMalos = [];
} else if (dificultad === "medio") {
    velocidadBase = 1500;
    probabilidadBueno = 0.8; // siempre bueno en modo medio
    penalizacionMalo = 5;  // no hay malos
    emojisBuenos = ["😀", "😂", "😍", "😎", "🤩", "😇", "🥳"];
    emojisMalos = ["😈", "💣"];
} else if (dificultad === "demon") {
    velocidadBase = 1300;
    probabilidadBueno = 0.6;
    penalizacionMalo = 10;
    emojisBuenos = ["😀", "😂", "😍", "😎", "🤩", "😇", "🥳"];
    emojisMalos = ["😈", "💣"];
}

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const timeBar = document.getElementById("time-bar");
const gameArea = document.getElementById("game-area");
const gameOverText = document.getElementById("game-over"); // Debe existir en HTML

// Añadimos los eventos de los botones
const startBtn = document.getElementById("start-btn");
startBtn.addEventListener("click", () => {
    if (!running && !pausado) {
        startGame();
        startBtn.textContent = "Pausar";
    } else if (running && !pausado) {
        pauseGame();
        pausado = true;
        running = false;
        startBtn.textContent = "Reanudar";
        document.getElementById("pause-btn").textContent = "▶️";
    } else if (pausado) {
        resumeGame();
        pausado = false;
        running = true;
        startBtn.textContent = "Pausar";
        document.getElementById("pause-btn").textContent = "⏸";
    }
});

document.getElementById("reset-btn").addEventListener("click", resetGame);
document.getElementById("pause-btn").addEventListener("click", () => {
    if (!pausado) {
        pauseGame();
        pausado = true;
        document.getElementById("pause-btn").textContent = "▶️";
    } else {
        resumeGame();
        pausado = false;
        document.getElementById("pause-btn").textContent = "⏸";
    }
}); // Añadido botón de pausa

scoreEl.textContent = score;

let metas;
if (dificultad === "facil") {
    metas = [
        { puntos: 20, nivel: 4, tipo: "trofeo", emoji: "🏆", mensaje: "¡Meta fácil alcanzada!" },
        { puntos: 40, nivel: 8, tipo: "medalla", emoji: "🥇", mensaje: "¡Súper meta fácil!" },
    ];
} else if (dificultad === "medio") {
    metas = [
        { puntos: 35, nivel: 6, tipo: "trofeo", emoji: "🏆", mensaje: "¡Meta media alcanzada!" },
        { puntos: 70, nivel: 12, tipo: "medalla", emoji: "🥇", mensaje: "¡Súper meta media!" },
    ];
} else if (dificultad === "demon") {
    metas = [
        { puntos: 50, nivel: 10, tipo: "trofeo", emoji: "🏆", mensaje: "¡Meta demoníaca alcanzada!" },
        { puntos: 100, nivel: 20, tipo: "medalla", emoji: "🥇", mensaje: "¡Súper meta demoníaca!" },
    ];
}
let metaActual = 0;
let metaAlcanzada = false;

function startGame() {
    if (running) return;
    running = true;
    pausado = false;
    document.getElementById("paused-text").style.display = "none";
    document.getElementById("pause-btn").textContent = "⏸";
    startBtn.textContent = "Pausar";
    gameOverText.style.display = "none";
    spawnEmoji();
}

function pauseGame() {
    running = false;
    pausado = true;
    clearInterval(timeInterval);
    clearTimeout(emojiTimeout);

    // Elimina los emojis
    const emojis = gameArea.querySelectorAll('.emoji');
    emojis.forEach(e => e.remove());

    // Muestra el mensaje de pausa
    document.getElementById("paused-text").style.display = "block";
    startBtn.textContent = "Reanudar";
    document.getElementById("pause-btn").textContent = "▶️";
}

function resumeGame() {
    running = true;
    pausado = false;
    document.getElementById("paused-text").style.display = "none";
    startBtn.textContent = "Pausar";
    document.getElementById("pause-btn").textContent = "⏸";
    const emojisEnPantalla = gameArea.querySelectorAll('.emoji');
    if (emojisEnPantalla.length === 0) {
        spawnEmoji();
    } else {
        // Reinicia el temporizador y timeout para los emojis actuales
        const speed = Math.max(600, velocidadBase - level * 50);
        let elapsed = 0;
        clearInterval(timeInterval);
        timeInterval = setInterval(() => {
            elapsed += 100;
            timeLeft = Math.max(0, 100 - (elapsed / speed) * 100);
            timeBar.style.width = timeLeft + "%";
        }, 100);

        clearTimeout(emojiTimeout);
        emojiTimeout = setTimeout(() => {
            if (running) {
                clearInterval(timeInterval);
                emojisEnPantalla.forEach((emoji, i) => {
                    losePoints(true);
                    emoji.remove();
                });
            }
        }, speed);
    }
}

function resetGame() {
    pauseGame();

    // Elimina el mensaje de meta/trofeo/medalla si existe
    const metaDiv = document.getElementById("meta-div");
    if (metaDiv) metaDiv.remove();

    score = 5;
    level = 1;
    scoreEl.textContent = score;
    levelEl.textContent = level;
    timeBar.style.width = "100%";
    // Elimina solo los emojis, no el mensaje de game-over
    const emojis = gameArea.querySelectorAll('.emoji');
    emojis.forEach(e => e.remove());
    gameOverText.style.display = "none";
}

function spawnEmoji() {
    // Elimina solo los emojis, no el mensaje de game-over
    const emojis = gameArea.querySelectorAll('.emoji');
    emojis.forEach(e => e.remove());
    timeLeft = 100;
    timeBar.style.width = "100%";

    let cantidadEmojis = 1;
    if (dificultad === "demon" && level >= 5) cantidadEmojis = 2;
    if (dificultad === "demon" && level >= 10) cantidadEmojis = 3;

    let emojisInfo = [];
    let emojisRestantes = cantidadEmojis;

    for (let i = 0; i < cantidadEmojis; i++) {
        const emoji = document.createElement("div");
        emoji.classList.add("emoji");

        const esBueno = Math.random() < probabilidadBueno;
        emojisInfo.push(esBueno);

        if (esBueno || emojisMalos.length === 0) {
            emoji.textContent = emojisBuenos[Math.floor(Math.random() * emojisBuenos.length)];
        } else {
            emoji.textContent = emojisMalos[Math.floor(Math.random() * emojisMalos.length)];
        }

        if (dificultad === "demon" && level >= 7) {
            emoji.style.fontSize = "20px";
        }

        const maxX = gameArea.clientWidth - 32;
        const maxY = gameArea.clientHeight - 32;
        emoji.style.left = Math.random() * maxX + "px";
        emoji.style.top = Math.random() * maxY + "px";

        emoji.addEventListener("click", () => {
            hitEmoji(esBueno);
            emoji.remove();
            emojisRestantes--;
            // Si ya no quedan emojis, cancela el timeout y genera nuevos
            if (emojisRestantes === 0) {
                clearTimeout(emojiTimeout);
                clearInterval(timeInterval);
                if (!metaAlcanzada) spawnEmoji();
            }
        });
        gameArea.appendChild(emoji);
    }

    const speed = Math.max(600, velocidadBase - level * 50);
    let elapsed = 0;

    clearInterval(timeInterval);
    timeInterval = setInterval(() => {
        elapsed += 100;
        timeLeft = Math.max(0, 100 - (elapsed / speed) * 100);
        timeBar.style.width = timeLeft + "%";
    }, 100);

    clearTimeout(emojiTimeout);
    emojiTimeout = setTimeout(() => {
        if (running) {
            clearInterval(timeInterval);
            // Solo pierde puntos por los emojis que no fueron clicados
            for (let i = 0; i < cantidadEmojis; i++) {
                const emojiStill = gameArea.querySelector('.emoji');
                if (emojiStill) {
                    losePoints(emojisInfo[i]);
                    emojiStill.remove();
                }
            }
        }
    }, speed);
}

function hitEmoji(esBueno) {
    if (esBueno) {
        score++;
        efectoBueno(); // Efecto visual al acertar
    } else {
        score = Math.max(0, score - penalizacionMalo);
        sacudirPantalla(); // Efecto de sacudida
        efectoFallo();     // Efecto rojo al fallar
    }

    if (score % 5 === 0) level++;
    scoreEl.textContent = score;
    levelEl.textContent = level;
    verificarMeta();
}

// Efecto visual al acertar emoji bueno
function efectoBueno() {
    gameArea.classList.add("acierto");
    setTimeout(() => {
        gameArea.classList.remove("acierto");
    }, 300);
}

function efectoFallo() {
    gameArea.classList.add("fallo");
    setTimeout(() => {
        gameArea.classList.remove("fallo");
    }, 300);
}

function verificarMeta() {
    if (metaActual < metas.length) {
        let meta = metas[metaActual];
        if (score >= meta.puntos || level >= meta.nivel) {
            mostrarMeta(meta);
            metaAlcanzada = true;
            running = false;
            clearInterval(timeInterval);
            clearTimeout(emojiTimeout);
        }
    }
}

function mostrarMeta(meta) {
    // Elimina todos los emojis antes de mostrar la meta
    const emojis = gameArea.querySelectorAll('.emoji');
    emojis.forEach(e => e.remove());

    // Muestra el emoji de trofeo/medalla y animación
    const metaDiv = document.createElement("div");
    metaDiv.id = "meta-div";
    metaDiv.className = "meta-div";
    metaDiv.innerHTML = `
        <div class="meta-emoji">${meta.emoji}</div>
        <div class="meta-mensaje">${meta.mensaje}</div>
        <button id="continuar-btn" class="continuar-btn">Continuar</button>
        <audio id="victory-audio" src="victory.mp3" autoplay></audio>
        <div class="confeti"></div>
    `;
    gameArea.appendChild(metaDiv);

    // Efecto confeti
    lanzarConfeti();

    // Parpadeo
    metaDiv.classList.add("parpadeo");

    // Botón continuar
    document.getElementById("continuar-btn").addEventListener("click", () => {
        metaDiv.remove();
        // Elimina emojis antes de continuar
        const emojis = gameArea.querySelectorAll('.emoji');
        emojis.forEach(e => e.remove());
        metaActual++;
        metaAlcanzada = false;
        running = true;
        spawnEmoji();
    });

    // Actualiza récord si corresponde
    const recordKey = `emojiRecord_${dificultad}`;
    let record = JSON.parse(localStorage.getItem(recordKey)) || { score: 0, level: 0 };
    let actualizado = false;
    if (score > record.score) {
        record.score = score;
        actualizado = true;
    }
    if (level > record.level) {
        record.level = level;
        actualizado = true;
    }
    if (actualizado) {
        localStorage.setItem(recordKey, JSON.stringify(record));
        mostrarRecord();
    }

    guardarMetaObtenida(meta);
    mostrarMetasObtenidas();
}

function guardarMetaObtenida(meta) {
    const key = `emojiMetas_${dificultad}`;
    let metasGuardadas = JSON.parse(localStorage.getItem(key)) || [];
    // Evita duplicados
    if (!metasGuardadas.some(m => m.tipo === meta.tipo && m.nivel === meta.nivel && m.puntos === meta.puntos)) {
        metasGuardadas.push({
            tipo: meta.tipo,
            emoji: meta.emoji,
            mensaje: meta.mensaje,
            nivel: meta.nivel,
            puntos: meta.puntos
        });
        localStorage.setItem(key, JSON.stringify(metasGuardadas));
    }
}

function mostrarMetasObtenidas() {
    const key = `emojiMetas_${dificultad}`;
    let metasGuardadas = JSON.parse(localStorage.getItem(key)) || [];
    const contenedor = document.getElementById("metas-obtenidas");
    if (!contenedor) return;
    if (metasGuardadas.length === 0) {
        contenedor.innerHTML = `<div class="metas-titulo">Metas y medallas obtenidas:</div><div class="metas-vacio">Aún no has conseguido ninguna meta en <b>${dificultad}</b>.</div>`;
        return;
    }
    contenedor.innerHTML = `<div class="metas-titulo">Metas y medallas obtenidas:</div>` +
        metasGuardadas.map(meta =>
            `<div class="meta-lograda">
                <span class="meta-emoji">${meta.emoji}</span>
                <span class="meta-mensaje">${meta.mensaje}</span>
                <span class="meta-nivel">Nivel: ${meta.nivel || '-'}</span>
                <span class="meta-puntos">Puntos: ${meta.puntos || '-'}</span>
            </div>`
        ).join('');
}

// Llama a mostrarMetasObtenidas al iniciar y tras cada meta
mostrarMetasObtenidas();

function lanzarConfeti() {
    const confetiDiv = document.querySelector(".confeti");
    if (!confetiDiv) return;
    for (let i = 0; i < 30; i++) {
        const confeti = document.createElement("span");
        confeti.className = "confeti-item";
        confeti.style.left = Math.random() * 100 + "%";
        confeti.style.animationDelay = (Math.random() * 2) + "s";
        confetiDiv.appendChild(confeti);
    }
    setTimeout(() => confetiDiv.innerHTML = "", 3000);
}

// Modifica hitEmoji y losePoints para verificar meta
function losePoints(esBueno) {
    if (esBueno) {
        score = Math.max(0, score - 1);
        scoreEl.textContent = score;
        efectoFallo(); // Efecto rojo al fallar
        if (score <= 0) {
            endGame();
            return;
        }
    } else {
        score++;
        scoreEl.textContent = score;
    }
    verificarMeta();
    if (!metaAlcanzada) spawnEmoji();
}

function sacudirPantalla() {
    gameArea.classList.add("shake");
    setTimeout(() => {
        gameArea.classList.remove("shake");
    }, 400);
}

function endGame() {
    running = false;
    clearInterval(timeInterval);
    clearTimeout(emojiTimeout);

    // Elimina solo los emojis, no el mensaje de game-over
    const emojis = gameArea.querySelectorAll('.emoji');
    emojis.forEach(e => e.remove());

    // Guardar récord por dificultad
    const recordKey = `emojiRecord_${dificultad}`;
    let record = JSON.parse(localStorage.getItem(recordKey)) || { score: 0, level: 0 };
    if (score > record.score) record.score = score;
    if (level > record.level) record.level = level;
    localStorage.setItem(recordKey, JSON.stringify(record));

    mostrarRecord();

    gameOverText.style.display = "block";
}

// Redirigir al menú principal
document.getElementById("change-difficulty-btn").addEventListener("click", cambiarDificultad);

function cambiarDificultad() {
    window.location.href = "index.html"; // Redirige al menú principal
}

function mostrarRecord() {
    const recordKey = `emojiRecord_${dificultad}`;
    let record = JSON.parse(localStorage.getItem(recordKey));
    let recordText = "";
    if (record && (record.score > 0 || record.level > 0)) {
        recordText = `Récord (${dificultad}): ${record.score} puntos, nivel ${record.level}`;
    } else {
        recordText = `Sin récord en ${dificultad}`;
    }
    let recordEl = document.getElementById("record");
    if (!recordEl) {
        recordEl = document.createElement("div");
        recordEl.id = "record";
        recordEl.style.margin = "10px 0";
        scoreEl.parentElement.appendChild(recordEl);
    }
    recordEl.textContent = recordText;
}

// Llama a mostrarRecord al iniciar
mostrarRecord();
