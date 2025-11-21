// function for date formatt for past entries

export function formatCreatedAt(){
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
}