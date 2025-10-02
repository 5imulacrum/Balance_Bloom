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
