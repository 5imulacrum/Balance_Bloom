// Mood selection logic for journal entry
let selectedMood = "";

document.addEventListener("DOMContentLoaded", () => {
  const moodButtons = document.querySelectorAll('.mood-selection');
  const moodInput = document.getElementById('mood-input');

  if (moodButtons && moodInput) {
    // shows the perviously saved mood
    const savedMood = moodInput.value;
    if (savedMood){
      const selectedButton = document.querySelector(`.mood-selection[data-mood="${savedMood}"]`);
      if (selectedButton){
        selectedButton.classList.add('selected');
      }
    }

    moodButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        moodButtons.forEach(el => el.classList.remove('selected'));
        btn.classList.add('selected');
        moodInput.value = btn.getAttribute('data-mood');
      });
    });
  }
});