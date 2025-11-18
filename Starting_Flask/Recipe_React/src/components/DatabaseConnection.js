function cleanFavorite(item) {
    return {
    id: item.id,
    image: item.image,
    title: item.title,
    sourceUrl: item.sourceUrl
  };
}

export function captureFavorites(favorites, options = { pretty: false }) {
    if (!favorites) {
        console.warn("captureFavorites called with falsy favorites", favorites);
    }

    console.log("captureFavorites received", Array.isArray(favorites) ? `${favorites.length} items` : typeof favorites);

    const cleaned = favorites.map(cleanFavorite);
    console.log("cleaned:", cleaned);

    /*if (options.pretty) { // shows all data about favorites that were fetched from the API
        console.log("Favorites (pretty):", JSON.stringify(favorites, null, 2));
    } else {
        console.log("Favorites (raw)", favorites[0]);
    }*/

    return cleaned; // will later change this to be sent to the database

    /* // placeholder/reference that will change to be related to recipes
    sendCycleEntry({
        end_dates: expEndDates.slice(),
        period_length: periodLength,
        cycle_length: cycleLength,
        marked_dates: expCycleDays.slice(),
        client_ts: new Date().toISOString()
    });
    */
}

/* // placeholder/reference that will change to be related to recipes
async function sendCycleEntry(payload) {
    try {
        const url = window.CYCLE_ENTRY_API || "/cycle_entry";
        const res = await fetch(url, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            credentials: "same-origin",
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            console.warn("cycle-entry error", err);
        }
        return res.ok;
    } catch (e) {
        console.error("sendCycleEntry failed", e);
        return false;
    }
}
*/