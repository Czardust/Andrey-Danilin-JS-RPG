/**
 * Проводит королевскую битву между игроками до последнего выжившего.
 * @param {import('./players.js').Player[]} players - Массив участников боя.
 * @param {Object} [options]
 * @param {Function} [options.onLog] - Колбэк для записи событий боя.
 * @param {number} [options.maxRounds=1000] - Защита от бесконечного боя.
 * @returns {import('./players.js').Player | null} Победитель или null при ничьей.
 */
export function play(players, { onLog, maxRounds = 1000 } = {}) {
  let round = 1;

  while (players.filter((player) => !player.isDead()).length > 1 && round <= maxRounds) {
    if (onLog) {
      onLog(`--- Раунд ${round} ---`);
    }

    for (const player of players) {
      if (player.isDead()) {
        continue;
      }
      player.turn(players, onLog);

      const alive = players.filter((p) => !p.isDead());
      if (alive.length <= 1) {
        break;
      }
    }
    round += 1;
  }

  const alivePlayers = players.filter((player) => !player.isDead());
  const winner = alivePlayers.length === 1 ? alivePlayers[0] : null;

  if (onLog) {
    if (winner) {
      onLog(`🏆 Победитель: ${winner.name} (${winner.description}) с ${winner.life.toFixed(1)} HP!`);
    } else {
      onLog('Ничья: бой завершился без единственного победителя.');
    }
  }

  return winner;
}
