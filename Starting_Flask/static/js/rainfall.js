// document.addEventListener('DOMContentLoaded', () => {
//   document.querySelectorAll('.cute-container').forEach(cloud => {
//     cloud.addEventListener('click', function(e) {
//       for (let i = 0; i < 10; i++) {
//         const drop = document.createElement('div');
//         drop.classList.add('raindrop');

//         // Random horizontal position within the cloud
//         drop.style.left = `${Math.random() * 100}%`;

//         // Start slightly below the cloud shape
//         drop.style.top = `80%`;

//         // Append the raindrop to the clicked cloud
//         this.appendChild(drop);

//         // Remove raindrop after animation ends (1 second)
//         setTimeout(() => drop.remove(), 1000);
//       }
//     });
//   });
// });