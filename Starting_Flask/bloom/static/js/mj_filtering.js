// holds the function for filtering previous journal entries

export function FilteringEntries(){
    
    const clearBtn = document.getElementById("filter-clear");
    const applyBtn = document.getElementById("filter-apply");
    if (!clearBtn) return;
  
    const fromInput = document.getElementById("filter-from");
    const toInput = document.getElementById("filter-to");
    const moodSelect = document.getElementById("filter-mood");
    const entryCards = Array.from(document.querySelectorAll(".entry-card"));
    const collapsibleHeader = document.querySelector(".collapsible");
    const noResultsEl = document.getElementById("no-results");
  
    function resetControls() {
      if (fromInput) fromInput.value = "";
      if (toInput) toInput.value = "";
      if (moodSelect) moodSelect.value = "";
    }
  
    function showAllEntries() {
      entryCards.forEach(card => card.style.display = "");
      if (noResultsEl) noResultsEl.style.display = "none";
      if (collapsibleHeader) collapsibleHeader.textContent = `${entryCards.length} Previous Entries`;
    }
  
    function applyFilters() {
        const selectedMood = moodSelect.value;
        let visibleCount = 0;
        entryCards.forEach(card => {
            const cardMood = card.dataset.mood || "";
            let show = true;
            // Mood filter
            if (selectedMood && cardMood !== selectedMood) {
                show = false;
            }
            card.style.display = show ? "" : "none";
            if (show) visibleCount++;
        });
        // Update collapsible header count
        if (collapsibleHeader) {
            collapsibleHeader.innerHTML = `${visibleCount} Previous Entries`;
        }
    }
  
    applyBtn.addEventListener("click", applyFilters);
  
    clearBtn.addEventListener("click", () => {
        resetControls();
        showAllEntries();
        // Remove filter params from URL without reloading
        if (window.location.search) {
            const url = new URL(window.location);
            url.search = "";
            window.history.replaceState({}, "", url.toString());
        }
    });
}