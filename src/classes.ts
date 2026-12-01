import type { ClassKey, Fighter } from "./types.d.ts";

export function rollDice(sides: number): number
{
    return Math.floor(Math.random() * sides) + 1;
}

export function createFighterFromClass(name: string, classKey: ClassKey, startAp: number): Fighter
{
    switch (classKey)
    {
        case "warrior":
            return {
                name: name,
                job: "Guerriero",
                classKey: classKey,
                affix: "",
                hp: 45,
                maxHp: 45,
                atkDice: 8,
                atkBonus: 2,
                def: 8,
                maxDef: 8,
                healDice: 6,
                crit: 0.15,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        case "berserker":
            return {
                name: name,
                job: "Berserker",
                classKey: classKey,
                affix: "",
                hp: 50,
                maxHp: 50,
                atkDice: 12,
                atkBonus: 1,
                def: 5,
                maxDef: 5,
                healDice: 4,
                crit: 0.20,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        case "paladin":
            return {
                name: name,
                job: "Paladino",
                classKey: classKey,
                affix: "",
                hp: 40,
                maxHp: 40,
                atkDice: 6,
                atkBonus: 1,
                def: 10,
                maxDef: 10,
                healDice: 10,
                crit: 0.10,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        case "mage":
            return {
                name: name,
                job: "Mago",
                classKey: classKey,
                affix: "",
                hp: 32,
                maxHp: 32,
                atkDice: 6,
                atkBonus: 2,
                def: 4,
                maxDef: 4,
                healDice: 6,
                crit: 0.25,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        case "ranger":
            return {
                name: name,
                job: "Arciere",
                classKey: classKey,
                affix: "",
                hp: 38,
                maxHp: 38,
                atkDice: 8,
                atkBonus: 2,
                def: 5,
                maxDef: 5,
                healDice: 6,
                crit: 0.30,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        case "cleric":
            return {
                name: name,
                job: "Chierico",
                classKey: classKey,
                affix: "",
                hp: 42,
                maxHp: 42,
                atkDice: 6,
                atkBonus: 1,
                def: 8,
                maxDef: 8,
                healDice: 8,
                crit: 0.15,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        case "darkknight":
            return {
                name: name,
                job: "Cavaliere Nero",
                classKey: classKey,
                affix: "",
                hp: 46,
                maxHp: 46,
                atkDice: 10,
                atkBonus: 1,
                def: 6,
                maxDef: 6,
                healDice: 4,
                crit: 0.20,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
        default:
            return {
                name: name,
                job: "Ladro",
                classKey: "rogue",
                affix: "",
                hp: 35,
                maxHp: 35,
                atkDice: 8,
                atkBonus: 1,
                def: 6,
                maxDef: 6,
                healDice: 6,
                crit: 0.35,
                ap: startAp,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
    }
}

function applyRandomAffix(enemy: Fighter): void
{
    enemy.affix = "";
    if (Math.random() >= 0.5) { return; }

    switch (rollDice(5))
    {
        case 1:
            enemy.affix = "Corazzato";
            enemy.maxDef += 4;
            enemy.def = enemy.maxDef;
            break;
        case 2:
            enemy.affix = "Veloce";
            enemy.crit = Math.min(0.75, enemy.crit + 0.10);
            break;
        case 3:
            enemy.affix = "Rigenerante";
            break;
        case 4:
            enemy.affix = "Spinato";
            break;
        default:
            enemy.affix = "Vampirico";
            break;
    }
}

export function createEndlessEnemy(kills: number): { enemy: Fighter, isBoss: boolean }
{
    const lv = kills + 1;

    if (lv % 10 === 0)
    {
        let enemy: Fighter;
        switch (rollDice(4))
        {
            case 1:
                enemy = {
                    name: "🔥 DRAGO ANTICO 🔥",
                    job: `BOSS Lv.${lv}`,
                    classKey: "berserker",
                    affix: "",
                    hp: 55 + kills * 3,
                    maxHp: 55 + kills * 3,
                    atkDice: 10,
                    atkBonus: 1 + Math.floor(kills / 4),
                    def: 10 + Math.floor(kills / 4),
                    maxDef: 10 + Math.floor(kills / 4),
                    healDice: 6,
                    crit: 0.20,
                    ap: 3,
                    maxAp: 4,
                    poisonTurns: 0,
                    firstTurnDone: false
                };
                break;
            case 2:
                enemy = {
                    name: "👑 RE DEI NON-MORTI 👑",
                    job: `BOSS Lv.${lv}`,
                    classKey: "paladin",
                    affix: "",
                    hp: 65 + kills * 3,
                    maxHp: 65 + kills * 3,
                    atkDice: 10,
                    atkBonus: 2 + Math.floor(kills / 4),
                    def: 12 + Math.floor(kills / 4),
                    maxDef: 12 + Math.floor(kills / 4),
                    healDice: 8,
                    crit: 0.20,
                    ap: 3,
                    maxAp: 4,
                    poisonTurns: 0,
                    firstTurnDone: false
                };
                break;
            case 3:
                enemy = {
                    name: "🕷️ REGINA RAGNO 🕷️",
                    job: `BOSS Lv.${lv}`,
                    classKey: "rogue",
                    affix: "",
                    hp: 58 + kills * 3,
                    maxHp: 58 + kills * 3,
                    atkDice: 8,
                    atkBonus: 2 + Math.floor(kills / 4),
                    def: 8 + Math.floor(kills / 4),
                    maxDef: 8 + Math.floor(kills / 4),
                    healDice: 6,
                    crit: 0.25,
                    ap: 3,
                    maxAp: 4,
                    poisonTurns: 0,
                    firstTurnDone: false
                };
                break;
            default:
                enemy = {
                    name: "🗿 TITANO DI OSSIDIANA 🗿",
                    job: `BOSS Lv.${lv}`,
                    classKey: "warrior",
                    affix: "",
                    hp: 72 + kills * 3,
                    maxHp: 72 + kills * 3,
                    atkDice: 12,
                    atkBonus: 1 + Math.floor(kills / 4),
                    def: 14 + Math.floor(kills / 4),
                    maxDef: 14 + Math.floor(kills / 4),
                    healDice: 6,
                    crit: 0.15,
                    ap: 3,
                    maxAp: 4,
                    poisonTurns: 0,
                    firstTurnDone: false
                };
                break;
        }
        return { enemy: enemy, isBoss: true };
    }

    let enemy: Fighter;
    switch (rollDice(8))
    {
        case 1:
            enemy = {
                name: "Slime Acido",
                job: `Mostro Lv.${lv}`,
                classKey: "rogue",
                affix: "",
                hp: 18 + kills * 3,
                maxHp: 18 + kills * 3,
                atkDice: 6,
                atkBonus: Math.floor(kills / 3),
                def: 2 + Math.floor(kills / 4),
                maxDef: 2 + Math.floor(kills / 4),
                healDice: 4,
                crit: 0.05,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        case 2:
            enemy = {
                name: "Goblin Ladro",
                job: `Mostro Lv.${lv}`,
                classKey: "rogue",
                affix: "",
                hp: 22 + kills * 3,
                maxHp: 22 + kills * 3,
                atkDice: 6,
                atkBonus: Math.floor(kills / 3),
                def: 3 + Math.floor(kills / 4),
                maxDef: 3 + Math.floor(kills / 4),
                healDice: 4,
                crit: 0.15,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        case 3:
            enemy = {
                name: "Scheletro Guerriero",
                job: `Mostro Lv.${lv}`,
                classKey: "warrior",
                affix: "",
                hp: 26 + kills * 4,
                maxHp: 26 + kills * 4,
                atkDice: 8,
                atkBonus: 1 + Math.floor(kills / 3),
                def: 4 + Math.floor(kills / 4),
                maxDef: 4 + Math.floor(kills / 4),
                healDice: 4,
                crit: 0.10,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        case 4:
            enemy = {
                name: "Orco Bruto",
                job: `Mostro Lv.${lv}`,
                classKey: "berserker",
                affix: "",
                hp: 30 + kills * 4,
                maxHp: 30 + kills * 4,
                atkDice: 8,
                atkBonus: 1 + Math.floor(kills / 3),
                def: 4 + Math.floor(kills / 4),
                maxDef: 4 + Math.floor(kills / 4),
                healDice: 4,
                crit: 0.15,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        case 5:
            enemy = {
                name: "Lupo Ombra",
                job: `Mostro Lv.${lv}`,
                classKey: "ranger",
                affix: "",
                hp: 24 + kills * 3,
                maxHp: 24 + kills * 3,
                atkDice: 8,
                atkBonus: Math.floor(kills / 3),
                def: 2 + Math.floor(kills / 4),
                maxDef: 2 + Math.floor(kills / 4),
                healDice: 4,
                crit: 0.25,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        case 6:
            enemy = {
                name: "Golem di Pietra",
                job: `Mostro Lv.${lv}`,
                classKey: "warrior",
                affix: "",
                hp: 32 + kills * 4,
                maxHp: 32 + kills * 4,
                atkDice: 6,
                atkBonus: Math.floor(kills / 3),
                def: 8 + Math.floor(kills / 3),
                maxDef: 8 + Math.floor(kills / 3),
                healDice: 4,
                crit: 0.05,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        case 7:
            enemy = {
                name: "Spettro Maledetto",
                job: `Mostro Lv.${lv}`,
                classKey: "mage",
                affix: "",
                hp: 23 + kills * 3,
                maxHp: 23 + kills * 3,
                atkDice: 10,
                atkBonus: 1 + Math.floor(kills / 3),
                def: 1 + Math.floor(kills / 5),
                maxDef: 1 + Math.floor(kills / 5),
                healDice: 4,
                crit: 0.20,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
        default:
            enemy = {
                name: "Cultista Oscuro",
                job: `Mostro Lv.${lv}`,
                classKey: "cleric",
                affix: "",
                hp: 25 + kills * 3,
                maxHp: 25 + kills * 3,
                atkDice: 6,
                atkBonus: 1 + Math.floor(kills / 3),
                def: 4 + Math.floor(kills / 4),
                maxDef: 4 + Math.floor(kills / 4),
                healDice: 8,
                crit: 0.15,
                ap: 3,
                maxAp: 4,
                poisonTurns: 0,
                firstTurnDone: false
            };
            break;
    }

    applyRandomAffix(enemy);
    return { enemy: enemy, isBoss: false };
}
