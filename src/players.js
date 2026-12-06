import {
  Arm,
  Axe,
  Bow,
  Knife,
  LongBow,
  Staff,
  StormStaff,
  Sword,
} from './weapons.js';

/**
 * Базовый класс игрока.
 */
export class Player {
  /**
   * @param {number} position - Начальная позиция на арене.
   * @param {string} name - Имя персонажа.
   */
  constructor(position, name) {
    this.life = 100;
    this.maxLife = 100;
    this.magic = 20;
    this.maxMagic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
  }

  /**
   * Вычисляет коэффициент удачи.
   * @returns {number}
   */
  getLuck() {
    const randomNumber = Math.random() * 100;
    return (randomNumber + this.luck) / 100;
  }

  /**
   * Рассчитывает наносимый урон на заданной дистанции.
   * @param {number} distance
   * @returns {number}
   */
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    const weaponDamage = this.weapon.getDamage();
    const effectiveDistance = distance < 1 ? 1 : distance;
    return ((this.attack + weaponDamage) * this.getLuck()) / effectiveDistance;
  }

  /**
   * Уменьшает здоровье персонажа на величину урона.
   * @param {number} damage
   */
  takeDamage(damage) {
    if (damage <= 0) {
      return;
    }
    this.life = Math.max(0, this.life - damage);
  }

  /**
   * Проверяет, погиб ли персонаж.
   * @returns {boolean}
   */
  isDead() {
    return this.life === 0;
  }

  /**
   * Перемещение влево (не дальше speed).
   * @param {number} distance
   */
  moveLeft(distance) {
    if (distance <= 0) {
      return;
    }
    this.position -= Math.min(distance, this.speed);
  }

  /**
   * Перемещение вправо (не дальше speed).
   * @param {number} distance
   */
  moveRight(distance) {
    if (distance <= 0) {
      return;
    }
    this.position += Math.min(distance, this.speed);
  }

  /**
   * Универсальное перемещение: < 0 влево, > 0 вправо.
   * @param {number} distance
   */
  move(distance) {
    if (distance < 0) {
      this.moveLeft(-distance);
    } else if (distance > 0) {
      this.moveRight(distance);
    }
  }

  /**
   * Проверяет, заблокирована ли атака оружием.
   * @returns {boolean}
   */
  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  /**
   * Проверяет, уклонился ли персонаж от атаки.
   * @returns {boolean}
   */
  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  /**
   * Обработка входящей атаки с учётом блока и уклонения.
   * @param {number} damage
   * @returns {'blocked' | 'dodged' | 'hit'}
   */
  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      return 'blocked';
    }
    if (this.dodged()) {
      return 'dodged';
    }
    this.takeDamage(damage);
    return 'hit';
  }

  /**
   * Заменяет сломанное оружие на запасное (Нож -> Рука).
   */
  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }
    if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
    } else if (!(this.weapon instanceof Arm)) {
      this.weapon = new Knife();
    }
  }

  /**
   * Попытка атаковать выбранного врага.
   * @param {Player} enemy
   * @param {Function} [onLog]
   * @returns {boolean}
   */
  tryAttack(enemy, onLog) {
    const distance = Math.abs(this.position - enemy.position);
    if (this.weapon.range < distance) {
      return false;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    let damage = this.getDamage(distance);

    if (this.position === enemy.position) {
      enemy.moveRight(1);
      damage *= 2;
    }

    const outcome = enemy.takeAttack(damage);
    this.checkWeapon();
    enemy.checkWeapon();

    if (onLog) {
      const rounded = damage.toFixed(1);
      if (outcome === 'blocked') {
        onLog(`${this.name} атакует ${enemy.name} (${rounded}), но удар заблокирован оружием!`);
      } else if (outcome === 'dodged') {
        onLog(`${this.name} атакует ${enemy.name}, но ${enemy.name} уклоняется!`);
      } else {
        onLog(`${this.name} наносит ${enemy.name} ${rounded} урона (HP: ${enemy.life.toFixed(1)}).`);
      }
    }

    return true;
  }

  /**
   * Выбирает живого противника с наименьшим количеством здоровья.
   * @param {Player[]} players
   * @returns {Player | null}
   */
  chooseEnemy(players) {
    const aliveEnemies = players.filter((player) => player !== this && !player.isDead());
    if (aliveEnemies.length === 0) {
      return null;
    }
    return aliveEnemies.reduce((weakest, current) =>
      current.life < weakest.life ? current : weakest
    );
  }

  /**
   * Двигается в сторону выбранного врага.
   * @param {Player} enemy
   */
  moveToEnemy(enemy) {
    if (!enemy) {
      return;
    }
    const diff = enemy.position - this.position;
    if (diff !== 0) {
      this.move(diff);
    }
  }

  /**
   * Выполняет один ход персонажа.
   * @param {Player[]} players
   * @param {Function} [onLog]
   */
  turn(players, onLog) {
    if (this.isDead()) {
      return;
    }
    const enemy = this.chooseEnemy(players);
    if (!enemy) {
      return;
    }
    this.moveToEnemy(enemy);
    this.tryAttack(enemy, onLog);
  }
}

export class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.maxLife = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.life < 60 && this.getLuck() > 0.8 && this.magic > 0) {
      if (this.magic >= damage) {
        this.magic -= damage;
        return;
      }
      const remainingDamage = damage - this.magic;
      this.magic = 0;
      super.takeDamage(remainingDamage);
      return;
    }
    super.takeDamage(damage);
  }
}

export class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.maxLife = 80;
    this.magic = 35;
    this.maxMagic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    const weaponDamage = this.weapon.getDamage();
    const effectiveDistance = distance < 1 ? 1 : distance;
    return ((this.attack + weaponDamage) * this.getLuck() * effectiveDistance) / this.weapon.range;
  }
}

export class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.maxLife = 70;
    this.magic = 100;
    this.maxMagic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.magic > 50) {
      super.takeDamage(damage / 2);
      this.magic = Math.max(0, this.magic - 12);
      return;
    }
    super.takeDamage(damage);
  }
}

export class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.maxLife = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  takeDamage(damage) {
    this.hitCount += 1;
    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      super.takeDamage(damage / 2);
      return;
    }
    super.takeDamage(damage);
  }
}

export class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.maxLife = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

export class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.maxLife = 80;
    this.magic = 120;
    this.maxMagic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    const baseDamage = super.getDamage(distance);
    if (this.magic > 0 && this.getLuck() > 0.6) {
      return baseDamage * 1.5;
    }
    return baseDamage;
  }
}
