class UTCFormatter {
    constructor(element) {
        if (!element || !element.dataset.utc) {
            console.warn('UTCFormatter: Element or data-utc attribute missing.', element);
            return;
        }

        this.element = element;
        this.utcString = element.dataset.utc;
        this.format();
    }

    format() {
        const utcDate = new Date(this.utcString);

        if (isNaN(utcDate)) {
            console.warn('UTCFormatter: Invalid date string:', this.utcString);
            return;
        }

        const formatted = utcDate.toLocaleString([], {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        this.element.textContent = `${formatted}`;
    }
}

//Locates all scripts with data.utc use
document.addEventListener('DOMContentLoaded', () => {
    const elementsToFormat = document.querySelectorAll('[data-utc]');
    
    elementsToFormat.forEach(el => {
        new UTCFormatter(el);
    });
});