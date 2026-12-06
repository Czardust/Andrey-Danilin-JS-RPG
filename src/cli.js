import {
  Archer,
  Crossbowman,
  Demiurge,
  Dwarf,
  Mage,
  Warrior,
} from './players.js';
import { play } from './game.js';

const fighters = [
  new Warrior(0, 'Арагорн'),
  new Archer(4, 'Леголас'),
  new Mage(8, 'Гэндальф'),
  new Dwarf(2, 'Гимли'),
  new Crossbowman(10, 'Ван Хельсинг'),
  new Demiurge(12, 'Саруман'),
];

console.log('=== RPG-Арена: Начало королевской битвы ===');
play(fighters, {
  onLog: (message) => console.log(message),
});
