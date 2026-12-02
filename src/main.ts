import {
    createEndlessEnemy,
    createFighterFromClass,
    rollDice
} from "./classes";
import {
    clearBestKills,
    loadBestKills,
    saveBestKills
} from "./storage";
import type {
    ClassKey,
    GameMode,
    GameState,
    LootChoice,
    PlayerSlot,
    RoadEventChoice
} from "./types.d.ts";
import {
    appendLog,
    clearLog,
    flashCard,
    hideEndSummary,
    hideEventPanel,
    hideLootPanel,
    renderEndSummary,
    showEventPanel,
    showLootPanel,
    showResetButton,
    switchScreenToBattle,
    switchScreenToSetup,
    updateBattleUI,
    updateSetupRecordLabel
} from "./ui";

function createInitialState(bestKills: number): GameState
{
    return {
        mode: "cpu",
        isCpu: true,
        isEndless: false,
        isBoss: false,
        turn: 1,
        choosingLoot: false,
        choosingEvent: false,
        gameOver: false,
        cpuThinking: false,
        cpuPassed: false,
        p1: createFighterFromClass("Eroe 1", "warrior", 2),
        p2: createFighterFromClass("Nemico", "berserker", 3),
        boosts: { atk: 0, hp: 0, def: 0, critPct: 0, elixirs: 0, maxApBonus: 0 },
        stats: {
            kills: 0,
            bossesKilled: 0,
            bestKills: bestKills,
            totalDamageDealt: 0,
            totalCritsLanded: 0
        }
    };
}

let state: GameState = createInitialState(loadBestKills());

function isInputBlocked(): boolean
{
    return state.gameOver || state.cpuThinking || state.choosingLoot || state.choosingEvent;
}

function getFighter(slot: PlayerSlot)
{
    return slot === 1 ? state.p1 : state.p2;
}

function getOpponentSlot(slot: PlayerSlot): PlayerSlot
{
    return slot === 1 ? 2 : 1;
}

function syncRecord(): void
{
    if (state.isEndless && state.stats.kills > state.stats.bestKills)
    {
        state.stats.bestKills = state.stats.kills;
        saveBestKills(state.stats.bestKills);
        appendLog(`🏅 <b>NUOVO RECORD PERSONALE: ${state.stats.bestKills} uccisioni!</b>`);
    }
}

function spawnEnemyAndRefresh(): void
{
    state.p2.poisonTurns = 0;

    if (state.isEndless)
    {
        const { enemy, isBoss } = createEndlessEnemy(state.stats.kills);
        state.p2 = enemy;
        state.isBoss = isBoss;

        if (isBoss)
        {
            appendLog(`🚨 <b>ATTENZIONE! ARRIVA UN BOSS: ${enemy.name} (${enemy.job})!</b>`);
        }
        else if (state.stats.kills > 0)
        {
            const affixLabel = enemy.affix ? ` [${enemy.affix}]` : "";
            appendLog(`⚠️ <b>Appare un nuovo nemico: ${enemy.name}${affixLabel} (${enemy.job})!</b>`);
        }
    }
    else
    {
        state.isBoss = false;
    }
}

function finishMatch(message: string): void
{
    state.gameOver = true;
    appendLog(message);
    renderEndSummary(state);
    showResetButton();
    updateBattleUI(state, isInputBlocked());
}

function maybeTriggerRoadEvent(force = false): boolean
{
    const nextLv = state.stats.kills + 1;
    if (!state.isEndless) { return false; }
    if (!force && (nextLv % 10 === 0 || Math.random() >= 0.10))
    {
        return false;
    }

    state.choosingEvent = true;
    showEventPanel();
    appendLog("✨ <i>Hai trovato un incrocio misterioso prima del prossimo scontro...</i>");
    updateBattleUI(state, isInputBlocked());
    return true;
}

function handleRoadEventChoice(choice: RoadEventChoice): void
{
    if (!state.choosingEvent) { return; }

    switch (choice)
    {
        case "fountain": {
            const beforeHp = state.p1.hp;
            const beforeDef = state.p1.def;
            state.p1.hp = Math.min(state.p1.maxHp, state.p1.hp + 15);
            state.p1.def = Math.min(state.p1.maxDef, state.p1.def + 4);
            const gainedHp = state.p1.hp - beforeHp;
            const gainedDef = state.p1.def - beforeDef;
            flashCard(1, "heal");
            appendLog(
                `💧 <b>Fonte Cristallina:</b> +<b>${gainedHp} HP</b> (${state.p1.hp}/${state.p1.maxHp}) e ` +
                `+<b>${gainedDef} Difesa</b> (${state.p1.def}/${state.p1.maxDef})!`
            );
            break;
        }
        case "altar": {
            const beforeHp = state.p1.hp;
            state.p1.hp = Math.max(1, state.p1.hp - 6);
            const lostHp = beforeHp - state.p1.hp;
            state.p1.atkBonus += 2;
            state.boosts.atk += 2;
            flashCard(1, "hp");
            appendLog(
                `🩸 <b>Altare del Sangue:</b> perdi <b>${lostHp} HP</b> ` +
                `per ottenere <b>+2 Atk Bonus</b> permanente (ora +${state.p1.atkBonus})!`
            );
            break;
        }
        case "stone": {
            state.p1.ap = state.p1.maxAp;
            appendLog(`⏳ <b>Pietra del Tempo:</b> i tuoi PA salgono subito a <b>${state.p1.maxAp}</b>!`);
            break;
        }
        case "merchant": {
            const beforeHp = state.p1.hp;
            state.p1.hp = Math.max(1, state.p1.hp - 10);
            const lostHp = beforeHp - state.p1.hp;
            const afterLossHp = state.p1.hp;
            state.p1.hp = Math.min(state.p1.maxHp, state.p1.hp + 10);
            const healedHp = state.p1.hp - afterLossHp;
            state.p1.ap = state.p1.maxAp;
            state.boosts.elixirs++;
            flashCard(1, "heal");
            appendLog(
                `🧳 <b>Mercante Errante:</b> paghi <b>${lostHp} HP</b>, ` +
                `bevi l'Elisir (+<b>${healedHp} HP</b>, ora ${state.p1.hp}/${state.p1.maxHp}) ` +
                `e porti i PA a <b>${state.p1.maxAp}</b>!`
            );
            break;
        }
        default: {
            if (Math.random() < 0.5)
            {
                state.p1.atkBonus += 3;
                state.boosts.atk += 3;
                flashCard(1, "heal");
                appendLog(
                    "📦 <b>Cassa Maledetta:</b> fortuna! Ottieni <b>+3 Atk Bonus</b> " +
                    `permanente (ora +${state.p1.atkBonus})!`
                );
            }
            else
            {
                const beforeHp = state.p1.hp;
                state.p1.hp = Math.max(1, state.p1.hp - 10);
                const lostHp = beforeHp - state.p1.hp;
                flashCard(1, "hp");
                appendLog(
                    `📦 <b>Cassa Maledetta:</b> trappola! Perdi <b>${lostHp} HP</b>.`
                );
            }
            break;
        }
    }

    state.choosingEvent = false;
    hideEventPanel();
    spawnEnemyAndRefresh();
    updateBattleUI(state, isInputBlocked());
}

function handleEnemyDefeated(): void
{
    state.stats.kills++;
    if (state.isBoss)
    {
        state.stats.bossesKilled++;
    }
    syncRecord();

    if (state.isBoss)
    {
        state.p1.hp = state.p1.maxHp;
        state.p1.def = state.p1.maxDef;
        state.p1.ap = state.p1.maxAp;
        appendLog(
            `👑 <b>BOSS SCONFITTO! ${state.p2.name} è caduto!</b> ` +
            `(Totale: ${state.stats.kills}) Recupero totale!`
        );
    }
    else
    {
        const hpGain = Math.max(12, Math.round(state.p1.maxHp * 0.30));
        state.p1.hp = Math.min(state.p1.maxHp, state.p1.hp + hpGain);
        state.p1.def = Math.min(state.p1.maxDef, state.p1.def + 4);
        state.p1.ap = Math.min(state.p1.maxAp, state.p1.ap + 2);
        appendLog(
            `💀 <b>${state.p2.name} sconfitto!</b> (Totale: ${state.stats.kills}) ` +
            `Recuperi ${hpGain} HP, +4 Dif e +2 PA!`
        );
    }

    state.choosingLoot = true;
    showLootPanel(state.isBoss, state.p1.maxAp);
    updateBattleUI(state, isInputBlocked());
}

function handleLootChoice(choice: LootChoice): void
{
    if (!state.choosingLoot) { return; }
    const mult = state.isBoss ? 2 : 1;

    switch (choice)
    {
        case "atk": {
            const gain = 2 * mult;
            state.p1.atkBonus += gain;
            state.boosts.atk += gain;
            appendLog(`🎁 Hai scelto <b>+${gain} Atk Bonus</b> (ora +${state.p1.atkBonus}).`);
            break;
        }
        case "hp": {
            const gain = 8 * mult;
            state.p1.maxHp += gain;
            state.p1.hp = Math.min(state.p1.maxHp, state.p1.hp + gain);
            state.boosts.hp += gain;
            flashCard(1, "heal");
            appendLog(`🎁 Hai scelto <b>+${gain} HP Max</b> (ora ${state.p1.maxHp}).`);
            break;
        }
        case "def": {
            const gain = 4 * mult;
            state.p1.maxDef += gain;
            state.p1.def = Math.min(state.p1.maxDef, state.p1.def + gain);
            state.boosts.def += gain;
            flashCard(1, "shield");
            appendLog(`🎁 Hai scelto <b>+${gain} Difesa Max</b> (ora ${state.p1.maxDef}).`);
            break;
        }
        case "crit": {
            const gainPct = 8 * mult;
            state.p1.crit = Math.min(0.85, state.p1.crit + gainPct / 100);
            state.boosts.critPct += gainPct;
            appendLog(`🎁 Hai scelto <b>+${gainPct}% Critico</b> (ora ${Math.round(state.p1.crit * 100)}%).`);
            break;
        }
        case "elixir": {
            const healAmt = 10 * mult;
            state.p1.ap = state.p1.maxAp;
            state.p1.hp = Math.min(state.p1.maxHp, state.p1.hp + healAmt);
            state.boosts.elixirs++;
            flashCard(1, "heal");
            appendLog(`🎁 Hai usato un <b>Elisir</b>: ${state.p1.maxAp} PA e +${healAmt} HP!`);
            break;
        }
        case "ap": {
            if (state.p1.maxAp < 6)
            {
                state.p1.maxAp++;
                state.p1.ap = Math.min(state.p1.maxAp, state.p1.ap + 1);
                state.boosts.maxApBonus++;
                appendLog(`🎁 Hai scelto <b>+1 PA Max</b> (ora tetto a ${state.p1.maxAp} PA).`);
            }
            else
            {
                state.p1.atkBonus += 2;
                state.boosts.atk += 2;
                appendLog("🎁 PA Max già al limite (6)! Ricevi invece <b>+2 Atk Bonus</b>.");
            }
            break;
        }
    }

    state.choosingLoot = false;
    hideLootPanel();

    if (!maybeTriggerRoadEvent(false))
    {
        spawnEnemyAndRefresh();
        updateBattleUI(state, isInputBlocked());
    }
}

function applyDamage(
    targetSlot: PlayerSlot,
    amount: number,
    label: string,
    fromP1: boolean,
    pierceShield = false
): void
{
    const target = getFighter(targetSlot);
    const attackerSlot = getOpponentSlot(targetSlot);
    const attacker = getFighter(attackerSlot);
    let directHpHit = false;

    if (pierceShield || amount > target.def)
    {
        const dmg = pierceShield ? amount : amount - target.def;
        if (fromP1 && targetSlot === 2)
        {
            state.stats.totalDamageDealt += Math.min(target.hp, dmg);
        }
        if (!pierceShield)
        {
            target.def = 0;
        }
        target.hp = Math.max(0, target.hp - dmg);
        directHpHit = true;
        flashCard(targetSlot, "hp");
        appendLog(`${label}: infligge <b>${dmg} danni</b> a ${target.name}!`);
    }
    else
    {
        target.def -= amount;
        flashCard(targetSlot, "shield");
        appendLog(`${label}: <b>scudo assorbe tutto!</b> Difesa di ${target.name} scende a ${target.def}.`);
    }

    if (directHpHit && targetSlot === 2 && !state.isBoss && target.affix === "Spinato" && target.hp > 0)
    {
        const thornsDmg = 2;
        attacker.hp = Math.max(0, attacker.hp - thornsDmg);
        flashCard(attackerSlot, "hp");
        appendLog(`🌵 ${target.name} [Spinato] riflette <b>${thornsDmg} danni</b> su ${attacker.name}!`);
    }

    if (directHpHit && attackerSlot === 2 && !state.isBoss && attacker.affix === "Vampirico" && attacker.hp > 0)
    {
        const beforeHeal = attacker.hp;
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + 2);
        const healed = attacker.hp - beforeHeal;
        if (healed > 0)
        {
            flashCard(2, "heal");
            appendLog(`🩸 ${attacker.name} [Vampirico] assorbe <b>${healed} HP</b>!`);
        }
    }
}

function checkKoOrAdvance(actingSlot: PlayerSlot): boolean
{
    if (state.p2.hp <= 0)
    {
        if (state.isEndless)
        {
            handleEnemyDefeated();
        }
        else
        {
            finishMatch(`🏆 <b>${state.p1.name} ha vinto!</b>`);
        }
        return true;
    }

    if (state.p1.hp <= 0)
    {
        syncRecord();
        finishMatch(
            state.isEndless ?
                `💀 <b>Sei stato sconfitto! Mostri eliminati: ${state.stats.kills}</b>` :
                `🏆 <b>${state.p2.name} ha vinto!</b>`
        );
        return true;
    }

    const actor = getFighter(actingSlot);
    const autoSwitch = actor.ap === 0 && !(actingSlot === 2 && state.isCpu);
    if (autoSwitch)
    {
        switchTurn();
        return true;
    }

    return false;
}

function applyPoisonStartOfTurn(slot: PlayerSlot): boolean
{
    const fighter = getFighter(slot);
    if (fighter.poisonTurns <= 0) { return false; }

    const poisonDmg = 3;
    fighter.poisonTurns--;
    const actualLoss = Math.min(fighter.hp, poisonDmg);
    fighter.hp = Math.max(0, fighter.hp - poisonDmg);
    if (slot === 2)
    {
        state.stats.totalDamageDealt += actualLoss;
    }
    flashCard(slot, "hp");
    appendLog(`☠️ ${fighter.name} subisce <b>${poisonDmg} danni da veleno</b> (${fighter.poisonTurns} turni rimasti).`);

    if (fighter.hp <= 0)
    {
        if (slot === 2 && state.isEndless)
        {
            handleEnemyDefeated();
        }
        else
        {
            syncRecord();
            finishMatch(
                slot === 1 ?
                    (state.isEndless ?
                        `💀 <b>Sei stato sconfitto dal veleno! Mostri eliminati: ${state.stats.kills}</b>` :
                        `🏆 <b>${state.p2.name} ha vinto!</b>`) :
                    `🏆 <b>${state.p1.name} ha vinto per veleno!</b>`
            );
        }
        return true;
    }

    return false;
}

function performAttack(attackerSlot: PlayerSlot): void
{
    const attacker = getFighter(attackerSlot);
    const defenderSlot = getOpponentSlot(attackerSlot);

    let dice = rollDice(attacker.atkDice);
    let critNote = "";
    if (Math.random() < attacker.crit)
    {
        dice *= 2;
        critNote = "(CRIT!)";
        if (attackerSlot === 1) { state.stats.totalCritsLanded++; }
    }

    const totalAtk = dice + attacker.atkBonus;
    attacker.ap--;

    applyDamage(
        defenderSlot,
        totalAtk,
        `⚔️ ${attacker.name} attacca (${totalAtk} Atk ${critNote})`,
        attackerSlot === 1,
        false
    );

    if (!checkKoOrAdvance(attackerSlot))
    {
        updateBattleUI(state, isInputBlocked());
    }
}

function performSkill(userSlot: PlayerSlot): void
{
    const user = getFighter(userSlot);
    const targetSlot = getOpponentSlot(userSlot);
    const target = getFighter(targetSlot);

    if (user.ap < 2)
    {
        appendLog("⚠️ Servono <b>2 PA</b> per usare l'Abilità Speciale!");
        return;
    }

    user.ap -= 2;
    const killScale = state.isEndless ? Math.floor(state.stats.kills / 3) : 0;
    const bossScale = state.isEndless ? state.stats.bossesKilled : 0;

    switch (user.classKey)
    {
        case "warrior": {
            const dmg = rollDice(user.atkDice) + user.atkBonus + 5 + killScale * 2;
            applyDamage(
                targetSlot,
                dmg,
                `🔨 <b>${user.name} usa Spezzascudo!</b> (${dmg} potenza)`,
                userSlot === 1,
                false
            );
            break;
        }
        case "berserker": {
            const dmg = rollDice(12) + user.atkBonus * 2 + 3 + killScale * 2;
            applyDamage(
                targetSlot,
                dmg,
                `💢 <b>${user.name} scatena Furia Cieca!</b> (${dmg} potenza)`,
                userSlot === 1,
                false
            );
            break;
        }
        case "paladin": {
            const healAmt = rollDice(user.healDice) + 4 + killScale * 2;
            const shieldAmt = 5 + killScale + bossScale;
            user.hp = Math.min(user.maxHp, user.hp + healAmt);
            user.def = Math.min(user.maxDef, user.def + shieldAmt);
            flashCard(userSlot, "heal");
            appendLog(
                `✨ <b>${user.name} usa Luce Sacra!</b> Recupera <b>${healAmt} HP</b> ` +
                `e <b>+${shieldAmt} Difesa</b>.`
            );
            if (!checkKoOrAdvance(userSlot))
            {
                updateBattleUI(state, isInputBlocked());
            }
            return;
        }
        case "mage": {
            const dmg = rollDice(user.atkDice) + user.atkBonus + 3 + killScale * 2;
            applyDamage(
                targetSlot,
                dmg,
                `🔮 <b>${user.name} lancia Dardo Arcano!</b> (ignora scudo)`,
                userSlot === 1,
                true
            );
            break;
        }
        case "ranger": {
            const dmg = rollDice(user.atkDice) * 2 + user.atkBonus + 2 + killScale * 2;
            if (userSlot === 1) { state.stats.totalCritsLanded++; }
            applyDamage(
                targetSlot,
                dmg,
                `🏹 <b>${user.name} scocca Tiro Preciso!</b> (CRITICO!)`,
                userSlot === 1,
                false
            );
            break;
        }
        case "cleric": {
            const dmg = rollDice(8) + user.atkBonus + 2 + killScale * 2;
            const selfHeal = 5 + killScale;
            user.hp = Math.min(user.maxHp, user.hp + selfHeal);
            flashCard(userSlot, "heal");
            applyDamage(
                targetSlot,
                dmg,
                `✝️ <b>${user.name} usa Punizione Divina!</b> (+${selfHeal} HP)`,
                userSlot === 1,
                false
            );
            break;
        }
        case "darkknight": {
            const dmg = rollDice(10) + user.atkBonus + 4 + killScale * 2;
            const drainAmt = 4 + killScale;
            user.hp = Math.min(user.maxHp, user.hp + drainAmt);
            flashCard(userSlot, "heal");
            applyDamage(
                targetSlot,
                dmg,
                `🌑 <b>${user.name} usa Fendente Oscuro!</b> (assorbe ${drainAmt} HP)`,
                userSlot === 1,
                false
            );
            break;
        }
        default: {
            const dmg = rollDice(user.atkDice) + user.atkBonus + killScale * 2;
            target.poisonTurns = state.isEndless && state.stats.kills >= 9 ? 3 : 2;
            applyDamage(targetSlot, dmg, `🗡️ <b>${user.name} usa Lama Avvelenata!</b>`, userSlot === 1, false);
            appendLog(
                `☠️ Il bersaglio è <b>avvelenato per ${target.poisonTurns} turni</b> ` +
                "(3 danni a turno)!"
            );
            break;
        }
    }

    if (!checkKoOrAdvance(userSlot))
    {
        updateBattleUI(state, isInputBlocked());
    }
}

function performDefend(slot: PlayerSlot): void
{
    const fighter = getFighter(slot);
    const killScale = state.isEndless && slot === 1 ? Math.floor(state.stats.kills / 3) : 0;
    const bossScale = state.isEndless && slot === 1 ? state.stats.bossesKilled : 0;
    const shieldGain = 5 + killScale * 2 + bossScale * 2;

    fighter.def = Math.min(fighter.maxDef, fighter.def + shieldGain);
    fighter.ap--;
    flashCard(slot, "shield");
    appendLog(
        `🛡️ ${fighter.name} rinforza lo scudo di +${shieldGain} ` +
        `(Difesa sale a <b>${fighter.def}/${fighter.maxDef}</b>).`
    );

    if (!checkKoOrAdvance(slot))
    {
        updateBattleUI(state, isInputBlocked());
    }
}

function performHeal(slot: PlayerSlot): void
{
    const fighter = getFighter(slot);
    const killScale = state.isEndless ? Math.floor(state.stats.kills / 3) : 0;
    const bossScale = state.isEndless && slot === 1 ? state.stats.bossesKilled : 0;
    const extra = slot === 1 ? 2 + killScale * 3 + bossScale * 2 : Math.floor(killScale * 1.5);
    const amount = rollDice(fighter.healDice) + extra;

    fighter.hp = Math.min(fighter.maxHp, fighter.hp + amount);
    fighter.ap--;
    flashCard(slot, "heal");
    appendLog(`💚 ${fighter.name} si cura di <b>${amount} HP</b>.`);

    if (!checkKoOrAdvance(slot))
    {
        updateBattleUI(state, isInputBlocked());
    }
}

function switchTurn(): void
{
    if (state.gameOver || state.choosingLoot || state.choosingEvent) { return; }

    if (state.turn === 1)
    {
        if (!state.isBoss && state.p2.affix === "Rigenerante" && state.p2.hp > 0 && state.p2.hp < state.p2.maxHp)
        {
            state.p2.hp = Math.min(state.p2.maxHp, state.p2.hp + 2);
            flashCard(2, "heal");
            appendLog(`🌿 ${state.p2.name} [Rigenerante] recupera <b>2 HP</b>.`);
        }

        state.turn = 2;
        if (state.p2.firstTurnDone)
        {
            state.p2.ap = Math.min(state.p2.maxAp, state.p2.ap + 1);
        }
        else
        {
            state.p2.firstTurnDone = true;
        }
        appendLog(`<b>--- Turno di ${state.p2.name} (${state.p2.ap} PA) ---</b>`);

        if (applyPoisonStartOfTurn(2)) { return; }

        if (state.isCpu)
        {
            runCpuTurn();
            return;
        }
    }
    else
    {
        state.turn = 1;
        state.p1.ap = Math.min(state.p1.maxAp, state.p1.ap + 1);
        appendLog(`<b>--- Turno di ${state.p1.name} (${state.p1.ap} PA) ---</b>`);

        if (applyPoisonStartOfTurn(1)) { return; }
    }

    updateBattleUI(state, isInputBlocked());
}

function runCpuTurn(): void
{
    state.cpuThinking = true;
    state.cpuPassed = false;
    updateBattleUI(state, isInputBlocked());

    const timer = setInterval(() =>
    {
        if (state.p2.ap <= 0 || state.cpuPassed || state.gameOver || state.choosingLoot || state.choosingEvent)
        {
            clearInterval(timer);
            state.cpuThinking = false;
            state.cpuPassed = false;
            if (!state.gameOver && !state.choosingLoot && !state.choosingEvent)
            {
                switchTurn();
            }
            return;
        }

        if (state.p2.hp < state.p2.maxHp * 0.35)
        {
            performHeal(2);
        }
        else if (state.p2.ap >= 2 && Math.random() < 0.30)
        {
            performSkill(2);
        }
        else if (state.p2.def === 0 && state.p2.ap >= 2 && Math.random() < 0.35)
        {
            performDefend(2);
        }
        else if (state.p2.ap === 1 && Math.random() < 0.35)
        {
            appendLog(`🤖 ${state.p2.name} conserva 1 PA e passa il turno.`);
            state.cpuPassed = true;
            updateBattleUI(state, isInputBlocked());
        }
        else
        {
            performAttack(2);
        }

    }, 850);
}

function debugTriggerLoot(): void
{
    if (!state.isEndless || state.gameOver || state.cpuThinking) { return; }
    state.choosingEvent = false;
    hideEventPanel();
    handleEnemyDefeated();
}

function debugJumpToNextBoss(): void
{
    if (!state.isEndless || state.gameOver || state.cpuThinking) { return; }
    state.choosingLoot = false;
    state.choosingEvent = false;
    hideLootPanel();
    hideEventPanel();

    const nextLv = state.stats.kills + 1;
    const remainder = nextLv % 10;
    if (remainder !== 0)
    {
        state.stats.kills += (10 - remainder);
    }
    state.turn = 1;
    spawnEnemyAndRefresh();
    updateBattleUI(state, isInputBlocked());
}

function debugOpenEvent(): void
{
    if (!state.isEndless || state.gameOver || state.cpuThinking) { return; }
    state.choosingLoot = false;
    hideLootPanel();
    maybeTriggerRoadEvent(true);
}

function startNewMatch(): void
{
    const modeSelect = document.getElementById("mode") as HTMLSelectElement | null;
    const p1NameInput = document.getElementById("p1-name") as HTMLInputElement | null;
    const p1ClassSelect = document.getElementById("p1-class") as HTMLSelectElement | null;
    const p2NameInput = document.getElementById("p2-name") as HTMLInputElement | null;
    const p2ClassSelect = document.getElementById("p2-class") as HTMLSelectElement | null;

    const mode = (modeSelect?.value || "cpu") as GameMode;
    const p1Name = p1NameInput?.value || "Eroe 1";
    const p1Class = (p1ClassSelect?.value || "warrior") as ClassKey;
    const p2Name = p2NameInput?.value || "Nemico";
    const p2Class = (p2ClassSelect?.value || "berserker") as ClassKey;

    const bestKills = loadBestKills();
    state = createInitialState(bestKills);
    state.mode = mode;
    state.isEndless = mode === "endless";
    state.isCpu = mode === "cpu" || state.isEndless;
    state.p1 = createFighterFromClass(p1Name, p1Class, 2);
    state.p2 = createFighterFromClass(p2Name, p2Class, 3);

    clearLog();
    hideEndSummary();
    hideLootPanel();
    hideEventPanel();
    switchScreenToBattle();

    if (state.isEndless)
    {
        spawnEnemyAndRefresh();
    }

    appendLog(`<b>--- Appare ${state.p2.name}! Turno di ${state.p1.name} (${state.p1.ap} PA) ---</b>`);
    updateBattleUI(state, isInputBlocked());
}

function goBackToSetup(): void
{
    state.gameOver = false;
    state.cpuThinking = false;
    state.choosingLoot = false;
    state.choosingEvent = false;
    clearLog();
    hideEndSummary();
    hideLootPanel();
    hideEventPanel();
    switchScreenToSetup();
    updateSetupRecordLabel(loadBestKills());
}

function initApp(): void
{
    updateSetupRecordLabel(state.stats.bestKills);

    document.getElementById("btn-reset-record")?.addEventListener("click", () =>
    {
        clearBestKills();
        state.stats.bestKills = 0;
        updateSetupRecordLabel(0, true);
    });

    document.getElementById("btn-start")?.addEventListener("click", startNewMatch);
    document.getElementById("btn-reset")?.addEventListener("click", goBackToSetup);

    document.getElementById("btn-atk")?.addEventListener("click", () =>
    {
        if (!isInputBlocked()) { performAttack(state.turn); }
    });
    document.getElementById("btn-def")?.addEventListener("click", () =>
    {
        if (!isInputBlocked()) { performDefend(state.turn); }
    });
    document.getElementById("btn-heal")?.addEventListener("click", () =>
    {
        if (!isInputBlocked()) { performHeal(state.turn); }
    });
    document.getElementById("btn-skill")?.addEventListener("click", () =>
    {
        if (!isInputBlocked()) { performSkill(state.turn); }
    });
    document.getElementById("btn-pass")?.addEventListener("click", () =>
    {
        if (isInputBlocked()) { return; }
        const active = getFighter(state.turn);
        appendLog(`⏭️ ${active.name} passa il turno.`);
        switchTurn();
    });

    document.getElementById("loot-atk")?.addEventListener("click", () => handleLootChoice("atk"));
    document.getElementById("loot-hp")?.addEventListener("click", () => handleLootChoice("hp"));
    document.getElementById("loot-def")?.addEventListener("click", () => handleLootChoice("def"));
    document.getElementById("loot-crit")?.addEventListener("click", () => handleLootChoice("crit"));
    document.getElementById("loot-elixir")?.addEventListener("click", () => handleLootChoice("elixir"));
    document.getElementById("loot-ap")?.addEventListener("click", () => handleLootChoice("ap"));

    document.getElementById("event-opt1")?.addEventListener("click", () => handleRoadEventChoice("fountain"));
    document.getElementById("event-opt2")?.addEventListener("click", () => handleRoadEventChoice("altar"));
    document.getElementById("event-opt3")?.addEventListener("click", () => handleRoadEventChoice("stone"));
    document.getElementById("event-opt4")?.addEventListener("click", () => handleRoadEventChoice("merchant"));
    document.getElementById("event-opt5")?.addEventListener("click", () => handleRoadEventChoice("chest"));

    document.getElementById("dbg-kill")?.addEventListener("click", debugTriggerLoot);
    document.getElementById("dbg-boss")?.addEventListener("click", debugJumpToNextBoss);
    document.getElementById("dbg-event")?.addEventListener("click", debugOpenEvent);

    document.addEventListener("keydown", (event: KeyboardEvent) =>
    {
        const battleHidden = document.getElementById("battle")?.classList.contains("hidden");
        if (battleHidden || isInputBlocked()) { return; }
        if (state.isCpu && state.turn !== 1) { return; }

        switch (event.key)
        {
            case "1":
                performAttack(state.turn);
                break;
            case "2":
                performDefend(state.turn);
                break;
            case "3":
                performHeal(state.turn);
                break;
            case "4":
                performSkill(state.turn);
                break;
            case "5":
            case "p":
            case "P":
                appendLog(`⏭️ ${getFighter(state.turn).name} passa il turno.`);
                switchTurn();
                break;
        }
    });
}

if (document.readyState === "loading")
{
    document.addEventListener("DOMContentLoaded", initApp);
}
else
{
    initApp();
}
