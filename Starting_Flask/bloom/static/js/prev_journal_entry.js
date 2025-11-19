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

  cards.forEach(card => {
      card.style.cursor = "pointer";

      card.addEventListener("click", () => {
          const entryId = card.dataset.id;
          console.log("Card clicked:", entryId);

          // Example action (you can replace this with fetch request):
          alert("You clicked entry: " + entryId);
      });
  });
});
