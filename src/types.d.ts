export type ClassKey =
    | "warrior" |
    "berserker" |
    "paladin" |
    "rogue" |
    "mage" |
    "ranger" |
    "cleric" |
    "darkknight";

export type GameMode = "cpu" | "pvp" | "endless";
export type PlayerSlot = 1 | 2;
export type FlashType = "hp" | "shield" | "heal";
export type LootChoice = "atk" | "hp" | "def" | "crit" | "elixir" | "ap";
export type RoadEventChoice = "fountain" | "altar" | "stone" | "merchant" | "chest";

export interface Fighter {
    name: string;
    job: string;
    classKey: ClassKey;
    affix: string;
    hp: number;
    maxHp: number;
    atkDice: number;
    atkBonus: number;
    def: number;
    maxDef: number;
    healDice: number;
    crit: number;
    ap: number;
    maxAp: number;
    poisonTurns: number;
    firstTurnDone: boolean;
}

export interface RunBoosts {
    atk: number;
    hp: number;
    def: number;
    critPct: number;
    elixirs: number;
    maxApBonus: number;
}

export interface RunStats {
    kills: number;
    bossesKilled: number;
    bestKills: number;
    totalDamageDealt: number;
    totalCritsLanded: number;
}

export interface GameState {
    mode: GameMode;
    isCpu: boolean;
    isEndless: boolean;
    isBoss: boolean;
    turn: PlayerSlot;
    choosingLoot: boolean;
    choosingEvent: boolean;
    gameOver: boolean;
    cpuThinking: boolean;
    cpuPassed: boolean;
    p1: Fighter;
    p2: Fighter;
    boosts: RunBoosts;
    stats: RunStats;
}
