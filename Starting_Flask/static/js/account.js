document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('avatarFile');
    const previewImg = document.getElementById('avatarPreviewImg');

    if (fileInput && previewImg) {
        fileInput.addEventListener('change', () => {
            const file = fileInput.files?.[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = e => {
                previewImg.src = e.target.result;
                previewImg.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        });
    }
});