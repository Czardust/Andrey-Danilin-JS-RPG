import {
  Archer,
  Crossbowman,
  Demiurge,
  Dwarf,
  Mage,
  Warrior,
} from './players.js';

const arenaTrack = document.getElementById('arena-track');
const fightersGrid = document.getElementById('fighters-grid');
const battleLog = document.getElementById('battle-log');
const roundBadge = document.getElementById('round-badge');
const aliveBadge = document.getElementById('alive-badge');
const winnerBanner = document.getElementById('winner-banner');

const btnStep = document.getElementById('btn-step');
const btnAuto = document.getElementById('btn-auto');
const btnReset = document.getElementById('btn-reset');

let players = [];
let round = 0;
let autoTimer = null;

function createInitialPlayers() {
  return [
    new Warrior(1, 'Арагорн'),
    new Dwarf(3, 'Гимли'),
    new Archer(6, 'Леголас'),
    new Mage(9, 'Гэндальф'),
    new Crossbowman(12, 'Ван Хельсинг'),
    new Demiurge(14, 'Саруман'),
  ];
}

function appendLog(text, type = 'normal') {
  const item = document.createElement('li');
  item.className = `log-item ${type}`;
  item.textContent = text;
  battleLog.prepend(item);
}

function renderArena() {
  arenaTrack.innerHTML = '';
  for (let pos = 0; pos <= 15; pos += 1) {
    const cell = document.createElement('div');
    cell.className = 'track-cell';

    const num = document.createElement('span');
    num.className = 'track-cell-num';
    num.textContent = String(pos);
    cell.appendChild(num);

    players
      .filter((p) => !p.isDead() && Math.max(0, Math.min(15, Math.round(p.position))) === pos)
      .forEach((p) => {
        const token = document.createElement('span');
        token.className = 'track-token';
        token.textContent = p.name.slice(0, 5);
        token.title = `${p.name} (${p.description})`;
        cell.appendChild(token);
      });

    arenaTrack.appendChild(cell);
  }
}

function renderFighters() {
  fightersGrid.innerHTML = '';
  for (const p of players) {
    const card = document.createElement('article');
    card.className = `fighter-card ${p.isDead() ? 'dead' : ''}`;

    const hpPct = Math.max(0, Math.min(100, (p.life / p.maxLife) * 100));
    const mpPct = p.maxMagic > 0 ? Math.max(0, Math.min(100, (p.magic / p.maxMagic) * 100)) : 0;
    const durabilityText =
      p.weapon.durability === Infinity ? '∞' : Math.round(p.weapon.durability);

    card.innerHTML = `
      <div class="fighter-top">
        <span class="fighter-name">${p.name}</span>
        <span class="fighter-role">${p.description}</span>
      </div>
      <div class="bar-wrap">
        <div class="bar-label"><span>HP</span><span>${p.life.toFixed(1)} / ${p.maxLife}</span></div>
        <div class="bar"><div class="bar-fill hp" style="width: ${hpPct}%"></div></div>
      </div>
      <div class="bar-wrap">
        <div class="bar-label"><span>MP</span><span>${p.magic.toFixed(0)} / ${p.maxMagic}</span></div>
        <div class="bar"><div class="bar-fill mp" style="width: ${mpPct}%"></div></div>
      </div>
      <div class="fighter-meta">
        <span>🗡 ${p.weapon.name} (${durabilityText})</span>
        <span>📍 ${p.position}</span>
      </div>
    `;
    fightersGrid.appendChild(card);
  }
}

function updateBadges() {
  const aliveCount = players.filter((p) => !p.isDead()).length;
  roundBadge.textContent = `Раунд: ${round}`;
  aliveBadge.textContent = `Живых: ${aliveCount}`;
}

function finishIfOver() {
  const alive = players.filter((p) => !p.isDead());
  if (alive.length > 1) {
    return false;
  }

  stopAuto();
  btnStep.disabled = true;
  btnAuto.disabled = true;

  if (alive.length === 1) {
    const winner = alive[0];
    const msg = `🏆 Победитель: ${winner.name} (${winner.description}) — ${winner.life.toFixed(1)} HP!`;
    winnerBanner.textContent = msg;
    winnerBanner.classList.remove('hidden');
    appendLog(msg, 'win');
  } else {
    winnerBanner.textContent = 'Ничья: все бойцы пали.';
    winnerBanner.classList.remove('hidden');
  }
  return true;
}

function runSingleRound() {
  if (finishIfOver()) {
    return;
  }
  round += 1;
  appendLog(`--- Раунд ${round} ---`, 'round');

  for (const player of players) {
    if (player.isDead()) {
      continue;
    }
    player.turn(players, (msg) => appendLog(msg));
    if (players.filter((p) => !p.isDead()).length <= 1) {
      break;
    }
  }

  renderArena();
  renderFighters();
  updateBadges();
  finishIfOver();
}

function stopAuto() {
  if (autoTimer !== null) {
    clearInterval(autoTimer);
    autoTimer = null;
    btnAuto.textContent = 'Автобой';
  }
}

function toggleAuto() {
  if (autoTimer !== null) {
    stopAuto();
    return;
  }
  btnAuto.textContent = 'Пауза';
  autoTimer = setInterval(runSingleRound, 450);
}

function resetGame() {
  stopAuto();
  players = createInitialPlayers();
  round = 0;
  battleLog.innerHTML = '';
  winnerBanner.classList.add('hidden');
  btnStep.disabled = false;
  btnAuto.disabled = false;
  renderArena();
  renderFighters();
  updateBadges();
  appendLog('Арена готова к бою. Нажмите «Следующий раунд» или «Автобой».', 'round');
}

btnStep.addEventListener('click', runSingleRound);
btnAuto.addEventListener('click', toggleAuto);
btnReset.addEventListener('click', resetGame);

resetGame();
