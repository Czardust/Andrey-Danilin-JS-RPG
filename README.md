# Итоговое задание по JavaScript: RPG-персонажи и поединки

**Студент:** Андрей Данилин  
**Дисциплина:** Разработка на JavaScript  
**Преподаватель:** Владимир Чебукин

## Структура проекта

- [`src/weapons.js`](src/weapons.js) — базовый класс `Weapon`, базовое оружие (`Arm`, `Bow`, `Sword`, `Knife`, `Staff`) и улучшенное оружие (`LongBow`, `Axe`, `StormStaff`).
- [`src/players.js`](src/players.js) — базовый класс `Player`, классы персонажей (`Warrior`, `Archer`, `Mage`), улучшенные классы (`Dwarf`, `Crossbowman`, `Demiurge`) и полная боевая система (`moveLeft`, `moveRight`, `move`, `isAttackBlocked`, `dodged`, `takeAttack`, `checkWeapon`, `tryAttack`, `chooseEnemy`, `moveToEnemy`, `turn`).
- [`src/game.js`](src/game.js) — функция `play(players)` для проведения королевской битвы до последнего выжившего.
- [`src/cli.js`](src/cli.js) — запуск симуляции боя в консоли.
- [`index.html`](index.html), [`styles.css`](styles.css), [`src/ui.js`](src/ui.js) — интерактивная HTML/CSS-арена с пошаговым и автоматическим режимом боя, отображением позиций, HP/MP, прочности оружия и журнала событий.
- [`tests/rpg.test.js`](tests/rpg.test.js) — модульные тесты (`node:test`).

## Запуск

### Тесты и консольный бой (Node.js 18+)
```bash
npm test
npm start
```

### Веб-интерфейс арены
Откройте [`index.html`](index.html) через локальный HTTP-сервер (например, `npx serve .` или Live Server в VS Code).
