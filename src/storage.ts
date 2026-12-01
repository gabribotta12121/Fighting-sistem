const BEST_KILLS_KEY = "arena_dnd_best_kills";

export function loadBestKills(): number
{
    try
    {
        const raw = localStorage.getItem(BEST_KILLS_KEY);
        return raw ? parseInt(raw, 10) || 0 : 0;
    }
    catch
    {
        return 0;
    }
}

export function saveBestKills(kills: number): void
{
    try
    {
        localStorage.setItem(BEST_KILLS_KEY, String(kills));
    }
    catch
    {
    // Storage non disponibile nel contesto corrente
    }
}

export function clearBestKills(): void
{
    try
    {
        localStorage.removeItem(BEST_KILLS_KEY);
    }
    catch
    {
    // Storage non disponibile nel contesto corrente
    }
}
