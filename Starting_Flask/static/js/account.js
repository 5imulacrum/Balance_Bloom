document.addEventListener('DOMContentLoaded', () => {
  const btn = document.querySelector('.avatar-action');
  if (btn) {
    btn.addEventListener('click', () => {
      console.log('Avatar button clicked');
    });
  }
});