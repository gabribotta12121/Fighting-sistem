import type { Fighter, FlashType, GameState, PlayerSlot } from "./types.d.ts";

export function appendLog(htmlMessage: string): void
{
    const logBox = document.getElementById("log");
    if (!logBox) { return; }
    logBox.innerHTML += `<div>${htmlMessage}</div>`;
    logBox.scrollTop = logBox.scrollHeight;
}

export function clearLog(): void
{
    const logBox = document.getElementById("log");
    if (logBox) { logBox.innerHTML = ""; }
}

export function flashCard(slot: PlayerSlot, type: FlashType): void
{
    const card = document.getElementById(slot === 1 ? "info-p1" : "info-p2");
    if (!card) { return; }

    const cssClass = type === "hp" ? "hit-hp" : type === "shield" ? "hit-shield" : "hit-heal";
    card.classList.add(cssClass);
    setTimeout(() =>
    {
        card.classList.remove(cssClass);

    }, 250);
}

export function updateSetupRecordLabel(bestKills: number, resetNotice = false): void
{
    const el = document.getElementById("record-setup");
    if (!el) { return; }
    const suffix = resetNotice ? " <i>(azzerato)</i>" : "";
    el.innerHTML = `🏆 Record Modalità Infinita: <b>${bestKills}</b> uccisioni${suffix}`;
}

function renderApDots(current: number, max: number): string
{
    let out = "";
    for (let i = 1; i <= max; i++)
    {
        out += i <= current ? "🔵" : "⚪";
    }
    return out;
}

function renderShieldIcons(current: number, max: number): string
{
    if (max > 15)
    {
        return `🛡️ ${current}/${max}`;
    }
    let out = "";
    for (let i = 1; i <= max; i++)
    {
        out += i <= current ? "🛡️" : "▫️";
    }
    return out;
}

function renderFighterCard(fighter: Fighter, showBossBadge: boolean): string
{
    const hpPercent = Math.max(0, Math.min(100, (fighter.hp / fighter.maxHp) * 100));
    const barColor = hpPercent > 50 ? "#2ecc71" : hpPercent > 25 ? "#f1c40f" : "#e74c3c";

    const bossTag = showBossBadge ? `<span class="boss-badge">BOSS</span>` : "";
    const affixTag = fighter.affix ? `<span class="affix-badge">${fighter.affix}</span>` : "";
    const poisonTag = fighter.poisonTurns > 0 ?
        `<span class="poison-badge">☠️ Veleno (${fighter.poisonTurns}t)</span>` :
        "";

    return `
    <div><b>${fighter.name}</b> (${fighter.job}) ${bossTag} ${affixTag} ${poisonTag}</div>
    <div class="hp-bar-bg">
      <div class="hp-bar-fill" style="width: ${hpPercent}%; background-color: ${barColor};"></div>
      <div class="hp-bar-text">HP: ${fighter.hp} / ${fighter.maxHp}</div>
    </div>
    <div class="stat-row">PA: ${renderApDots(fighter.ap, fighter.maxAp)}</div>
    <div class="stat-row">Difesa: ${renderShieldIcons(fighter.def, fighter.maxDef)}</div>
  `;
}

function renderBoostPanel(state: GameState): void
{
    const panel = document.getElementById("boost-panel");
    if (!panel) { return; }

    if (!state.isEndless)
    {
        panel.classList.add("hidden");
        return;
    }

    panel.classList.remove("hidden");
    const toNextBoss = 10 - ((state.stats.kills + 1) % 10 || 10);
    const bossInfo = state.isBoss ?
        "🔥 <b>BOSS IN CORSO!</b>" :
        `Prossimo Boss tra: <b>${toNextBoss}</b> uccisioni`;

    panel.innerHTML = `
    <div><b>🎁 Boost Ottenuti</b> | ${bossInfo} | 🏆 Record: <b>${state.stats.bestKills}</b></div>
    <div>
      ⚔️ Atk: <b>+${state.boosts.atk}</b> (Tot +${state.p1.atkBonus}) |
      💚 HP Max: <b>+${state.boosts.hp}</b> |
      🛡️ Dif Max: <b>+${state.boosts.def}</b> |
      💥 Crit: <b>+${state.boosts.critPct}%</b> (Tot ${Math.round(state.p1.crit * 100)}%) |
      🔵 PA Max: <b>+${state.boosts.maxApBonus}</b> (Tot ${state.p1.maxAp}) |
      ⚡ Elisir: <b>${state.boosts.elixirs}</b>
    </div>
  `;
}

export function showLootPanel(isBoss: boolean, currentMaxAp: number): void
{
    const mult = isBoss ? 2 : 1;
    document.getElementById("loot-panel")?.classList.remove("hidden");

    const title = document.getElementById("loot-title");
    if (title)
    {
        title.innerHTML = isBoss ?
            "<b>👑 BOTTINO DEL BOSS (Raddoppiato!):</b>" :
            "<b>🎁 Scegli un Bottino:</b>";
    }

    const setText = (id: string, text: string) =>
    {
        const el = document.getElementById(id);
        if (el) { el.textContent = text; }
    };

    setText("loot-atk", `+${2 * mult} Atk Bonus`);
    setText("loot-hp", `+${8 * mult} HP Max`);
    setText("loot-def", `+${4 * mult} Difesa Max`);
    setText("loot-crit", `+${8 * mult}% Critico`);
    setText("loot-elixir", `Elisir (${currentMaxAp} PA + ${10 * mult} HP)`);
    setText("loot-ap", currentMaxAp >= 6 ? "PA Max (6/6)" : "+1 PA Max");
}

export function hideLootPanel(): void
{
    document.getElementById("loot-panel")?.classList.add("hidden");
}

export function showEventPanel(): void
{
    document.getElementById("event-panel")?.classList.remove("hidden");
}

export function hideEventPanel(): void
{
    document.getElementById("event-panel")?.classList.add("hidden");
}

export function renderEndSummary(state: GameState): void
{
    const box = document.getElementById("end-summary");
    if (!box) { return; }

    box.classList.remove("hidden");
    const endlessExtra = state.isEndless ?
        ` | Mostri sconfitti: <b>${state.stats.kills}</b> | ` +
        `Boss battuti: <b>${state.stats.bossesKilled}</b> | Record: <b>${state.stats.bestKills}</b>` :
        "";

    box.innerHTML = `
    <div><b>📊 Statistiche Partita</b></div>
    <div>
      Danni totali inflitti: <b>${state.stats.totalDamageDealt}</b> |
      Colpi critici: <b>${state.stats.totalCritsLanded}</b>${endlessExtra}
    </div>
  `;
}

export function hideEndSummary(): void
{
    document.getElementById("end-summary")?.classList.add("hidden");
}

export function updateBattleUI(state: GameState, inputBlocked: boolean): void
{
    const p1Box = document.getElementById("info-p1");
    const p2Box = document.getElementById("info-p2");
    if (p1Box) { p1Box.innerHTML = renderFighterCard(state.p1, false); }
    if (p2Box) { p2Box.innerHTML = renderFighterCard(state.p2, state.isEndless && state.isBoss); }

    renderBoostPanel(state);

    const actionsDiv = document.getElementById("actions");
    if (actionsDiv)
    {
        actionsDiv.classList.toggle("hidden", inputBlocked);
    }

    const debugPanel = document.getElementById("debug-panel");
    if (debugPanel)
    {
        debugPanel.classList.toggle("hidden", !state.isEndless || state.gameOver);
    }

    const turnText = document.getElementById("turn-text");
    if (!turnText) { return; }

    if (state.gameOver)
    {
        turnText.textContent = state.isEndless ?
            `Game Over! Mostri uccisi: ${state.stats.kills} (Record: ${state.stats.bestKills})` :
            "Fine partita";
    }
    else if (state.choosingLoot)
    {
        turnText.textContent = "Scegli il tuo bottino prima di continuare!";
    }
    else if (state.choosingEvent)
    {
        turnText.textContent = "Un evento casuale blocca il cammino: fai la tua scelta!";
    }
    else if (state.cpuThinking)
    {
        turnText.textContent = `Turno di ${state.p2.name} (${state.p2.ap} PA)...`;
    }
    else
    {
        const active = state.turn === 1 ? state.p1 : state.p2;
        turnText.textContent = state.isEndless ?
            `Mostri sconfitti: ${state.stats.kills} | Tocca a ${active.name} (${active.ap} PA)` :
            `Tocca a ${active.name} (${active.ap} PA)`;
    }
}

export function switchScreenToBattle(): void
{
    document.getElementById("setup")?.classList.add("hidden");
    document.getElementById("battle")?.classList.remove("hidden");
    document.getElementById("btn-reset")?.classList.add("hidden");
}

export function switchScreenToSetup(): void
{
    document.getElementById("btn-reset")?.classList.add("hidden");
    document.getElementById("battle")?.classList.add("hidden");
    document.getElementById("setup")?.classList.remove("hidden");
}

export function showResetButton(): void
{
    document.getElementById("btn-reset")?.classList.remove("hidden");
}
