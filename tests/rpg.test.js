import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Arm,
  Axe,
  Bow,
  Knife,
  LongBow,
  Staff,
  StormStaff,
  Sword,
  Weapon,
} from '../src/weapons.js';
import {
  Archer,
  Crossbowman,
  Demiurge,
  Dwarf,
  Mage,
  Player,
  Warrior,
} from '../src/players.js';
import { play } from '../src/game.js';

test('Weapon: takeDamage, getDamage threshold (30%), and isBroken', () => {
  const weapon = new Weapon({
    name: 'Тестовый меч',
    attack: 20,
    durability: 100,
    range: 1,
  });

  assert.equal(weapon.getDamage(), 20);
  assert.equal(weapon.isBroken(), false);

  weapon.takeDamage(70); // остаётся 30 (ровно 30%)
  assert.equal(weapon.getDamage(), 20);

  weapon.takeDamage(1); // 29 (< 30%) -> половина урона
  assert.equal(weapon.getDamage(), 10);

  weapon.takeDamage(50); // не уходит ниже 0
  assert.equal(weapon.durability, 0);
  assert.equal(weapon.isBroken(), true);
  assert.equal(weapon.getDamage(), 0);
});

test('Weapon subclasses and upgraded weapons have expected stats', () => {
  const arm = new Arm();
  assert.equal(arm.durability, Infinity);
  arm.takeDamage(999);
  assert.equal(arm.isBroken(), false);

  const bow = new Bow();
  const longBow = new LongBow();
  assert.ok(longBow instanceof Bow);
  assert.equal(longBow.attack, 15);
  assert.equal(longBow.range, 4);
  assert.equal(bow.range, 3);

  const axe = new Axe();
  assert.ok(axe instanceof Sword);
  assert.equal(axe.attack, 27);
  assert.equal(axe.durability, 800);

  const stormStaff = new StormStaff();
  assert.ok(stormStaff instanceof Staff);
  assert.equal(stormStaff.attack, 10);
  assert.equal(stormStaff.range, 3);
});

test('Player movement respects speed limits', () => {
  const player = new Player(10, 'Тест');
  player.moveLeft(5); // speed = 1
  assert.equal(player.position, 9);

  player.moveRight(5);
  assert.equal(player.position, 10);

  player.move(-3);
  assert.equal(player.position, 9);
});

test('Player checkWeapon falls back from primary -> Knife -> Arm', () => {
  const warrior = new Warrior(0, 'Воин');
  warrior.weapon.takeDamage(500);
  assert.equal(warrior.weapon.isBroken(), true);

  warrior.checkWeapon();
  assert.ok(warrior.weapon instanceof Knife);

  warrior.weapon.takeDamage(300);
  warrior.checkWeapon();
  assert.ok(warrior.weapon instanceof Arm);
});

test('Player chooseEnemy picks alive enemy with lowest life', () => {
  const hero = new Warrior(0, 'Герой');
  const enemy1 = new Archer(2, 'Лучник');
  const enemy2 = new Mage(4, 'Маг');
  const deadEnemy = new Dwarf(5, 'Гном');
  deadEnemy.takeDamage(500);

  assert.equal(hero.chooseEnemy([hero, enemy1, enemy2, deadEnemy]), enemy2);
});

test('All upgraded player classes instantiate with expected inheritance', () => {
  assert.ok(new Dwarf(0, 'Гимли') instanceof Warrior);
  assert.ok(new Crossbowman(0, 'Арбалетчик') instanceof Archer);
  assert.ok(new Demiurge(0, 'Демиург') instanceof Mage);
});

test('play(players) completes and returns a single surviving winner', () => {
  const participants = [
    new Warrior(0, 'Воин'),
    new Archer(3, 'Лучник'),
    new Mage(6, 'Маг'),
    new Dwarf(2, 'Гном'),
  ];

  const winner = play(participants);
  assert.ok(winner !== null);
  assert.equal(winner.isDead(), false);
  const aliveCount = participants.filter((p) => !p.isDead()).length;
  assert.equal(aliveCount, 1);
});
