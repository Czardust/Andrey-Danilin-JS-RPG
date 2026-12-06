/**
 * Базовый класс оружия.
 */
export class Weapon {
  /**
   * @param {Object} params
   * @param {string} params.name - Название оружия.
   * @param {number} params.attack - Базовая атака.
   * @param {number} params.durability - Прочность.
   * @param {number} params.range - Дальность атаки.
   */
  constructor({ name, attack, durability, range }) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  /**
   * Наносит урон прочности оружия.
   * @param {number} damage
   */
  takeDamage(damage) {
    if (damage <= 0 || this.durability === Infinity) {
      return;
    }
    this.durability = Math.max(0, this.durability - damage);
  }

  /**
   * Возвращает текущий урон оружия с учётом износа.
   * @returns {number}
   */
  getDamage() {
    if (this.durability <= 0) {
      return 0;
    }
    if (this.durability >= this.initDurability * 0.3) {
      return this.attack;
    }
    return this.attack / 2;
  }

  /**
   * Проверяет, сломано ли оружие.
   * @returns {boolean}
   */
  isBroken() {
    return this.durability === 0;
  }
}

export class Arm extends Weapon {
  constructor() {
    super({
      name: 'Рука',
      attack: 1,
      durability: Infinity,
      range: 1,
    });
  }
}

export class Bow extends Weapon {
  constructor() {
    super({
      name: 'Лук',
      attack: 10,
      durability: 200,
      range: 3,
    });
  }
}

export class Sword extends Weapon {
  constructor() {
    super({
      name: 'Меч',
      attack: 25,
      durability: 500,
      range: 1,
    });
  }
}

export class Knife extends Weapon {
  constructor() {
    super({
      name: 'Нож',
      attack: 5,
      durability: 300,
      range: 1,
    });
  }
}

export class Staff extends Weapon {
  constructor() {
    super({
      name: 'Посох',
      attack: 8,
      durability: 300,
      range: 2,
    });
  }
}

export class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}

export class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}

export class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}
