console.log("prev_journal_entry.js loaded");

document.addEventListener("DOMContentLoaded", () => {
  const collapsibles = document.querySelectorAll(".collapsible");

  collapsibles.forEach((item) => {
    item.addEventListener("click", () => {
      console.log("Collapsible clicked!");
      item.classList.toggle("active");

      const content = item.nextElementSibling;

      if (content.style.maxHeight) {
        content.style.maxHeight = null;
      } else {
        content.style.maxHeight = content.scrollHeight + "px";
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", function() {
  const createdAtEl = document.getElementById("createdAt");
  if (createdAtEl && createdAtEl.dataset.utc) {
    const utcDate = new Date(createdAtEl.dataset.utc);
    if (!isNaN(utcDate)) {
      // Format it using device's local timezone and locale
      const formatted = utcDate.toLocaleString([], {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      createdAtEl.textContent = `(${formatted})`;
    }
  }
});

// used for clickable past entries
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".entry-card");
  const buttonsDiv = document.getElementById("btns");
  const backButton = document.getElementById("back_Button");
  const entryColor = document.querySelector(".latest-entry");

  cards.forEach(card => {
      card.style.cursor = "pointer";

      card.addEventListener("click", async () => {
        const entryId = card.dataset.id;

        const response = await fetch("/journal/get-entry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entry_id: entryId })
        });

        const data = await response.json();
        if (data.error) {
            console.error(data.error);
            return;
        }

        // Update UI
        document.querySelector(".current-title h2").textContent = data.title;
        document.querySelector(".current-content p").textContent = data.content;
        document.querySelector(".entry-mood").src =
            `/static/img/${data.mood_filename}`;
        document.querySelector(".current-date p").textContent =
            data.created_at.slice(0, 10)
        
        entryColor.dataset.mood = data.mood;
        
        buttonsDiv.style.display = "none";
        backButton.style.display = "flex";
          
      });
  });
});

// Clear button: reset filters and show all entries
document.addEventListener("DOMContentLoaded", () => {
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
});
