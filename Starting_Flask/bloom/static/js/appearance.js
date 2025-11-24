document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const colorSwatches = document.querySelectorAll('.color-swatch');

    colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            const newColor = swatch.value;
            body.dataset.accentColor = newColor;
        });
    });
});