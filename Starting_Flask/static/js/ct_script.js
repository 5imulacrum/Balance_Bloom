"use strict";

const datetxtEL = document.querySelector('.datetxt');
const datesEL = document.querySelector('.dates');
const btnEL = document.querySelectorAll('.calendar_headings .fa-solid');
const monthYearEL = document.querySelector('.month_year');
const markBtnEL = document.querySelector('.cycleBtn');

const projectionEL = document.querySelector('.projected_date');
const countdownEL = document.querySelector('.days_countdown');

let dmObj = {
    days: [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ],

    months: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ],
};

let dateObj = new Date();

let dayName = dmObj.days[dateObj.getDay()]; // day
let month = dateObj.getMonth(); // month
let year = dateObj.getFullYear(); // year
let date = dateObj.getDate(); // date

// today's date
datetxtEL.innerHTML = `${dayName}, ${dmObj.months[month]} ${date}, ${year}`;

const displayCalendar = () => {
    let firstDayofMonth = new Date(year, month, 1).getDay(); // first day of the month
    let LastDateofMonth = new Date(year, month + 1, 0).getDate(); // last date of the month
    let LastDayofMonth = new Date(year, month, LastDateofMonth).getDay(); // last day of month
    let LastDateofLastMonth = new Date(year, month, 0).getDate(); // last date of previous month
    let days = "";

    // previous month last days
    for (let i = firstDayofMonth; i > 0; i--) {
        days += `<li class="dummy">${LastDateofLastMonth - i + 1}</li>`;
    }

    for (let i = 1; i <= LastDateofMonth; i++) {
        let checkToday = i === dateObj.getDate() && 
        month === new Date().getMonth() && 
        year === new Date().getFullYear() 
        ? "today" 
        : "";

        days += `<li class="real-day ${checkToday}">${i}</li>`;
    }

    // next month first days
    for (let i = LastDayofMonth; i < 6; i++) {
        days += `<li class="dummy">${i - LastDayofMonth + 1}</li>`;
    }

    // display all days appropriate days for a month inside HTML file
    datesEL.innerHTML = days;

    // display current month & year
    monthYearEL.innerHTML = `${dmObj.months[month]}, ${year}`;
}

displayCalendar();

// previous and next month
btnEL.forEach((btns) => {
    btns.addEventListener('click', ()=>{
        month = btns.id === "prev" ? month - 1 : month + 1;

        if (month < 0 || month > 11) {
            date = new Date(year, month, new Date().getDate());
            year = date.getFullYear();
            month = date.getMonth();
        } else {
            date = new Date();
        }

        displayCalendar();
    })
})

datesEL.addEventListener('click', (e) => {
    const day = e.target.closest('.real-day');
    if (!day || !datesEL.contains(day)) return;

    const allSelected = datesEL.querySelectorAll('.selected');
    allSelected.forEach(d => d.classList.remove('selected'))

    day.classList.add('selected');
})

markBtnEL.addEventListener('click', () => {
    const selectedDay = datesEL.querySelector('.selected');
    if (!selectedDay) return;

    if (selectedDay.classList.contains('marked')) {
        selectedDay.classList.remove('marked');
    } else {
        selectedDay.classList.add('marked');
    }
    
    if (selectedDay) {
        const dayNum = parseInt(selectedDay.textContent);
        const thisDate = new Date(year, month, dayNum);

        if(!cycleStart) {
            cycleStart = thisDate;
            console.log(`Cycle started: ${cycleStart}`);
            countdownEL.innerHTML = `${periodLength - 1} days left`;
        } else if (!cycleEnd) {
            cycleEnd = thisDate;
            console.log(`Cycle ended: ${cycleEnd}`);
            countdownEL.innerHTML = `# days left`;

            preidctedStart = cyclePrediction(cycleStart);
            console.log(`Predicted next cycle start: ${preidctedStart}`);
            projectionEL.innerHTML = `Projected start date is ${dmObj.months[preidctedStart.getMonth()]} ${preidctedStart.getDate()}`;
            markPrediction();
        } else {
            cycleStart = thisDate;
            cycleEnd = null;
            console.log(`Cycle started: ${cycleStart}`);
            countdownEL.innerHTML = `${periodLength - 1} days left`;
            projectionEL.innerHTML = `Projected start date is --`;
        }
    }

    selectedDay.classList.remove('selected');
})

let periodLength = 4; // default value
let cycleLength = 28; // default value

let cycleStart = null;
let cycleEnd = null;
let preidctedStart = null;

function cyclePrediction(startDate) { // cycle prediction algorithm
    let next = new Date(startDate);
    next.setDate(next.getDate() + cycleLength - 1);
    return next;
}

function markPrediction() {
    if (!preidctedStart) return;

    if (preidctedStart.getMonth() === month && preidctedStart.getFullYear() === year) {
        const dayEl = document.querySelectorAll('.real-day');
        dayEl.forEach(el => {
            let dayNum = parseInt(el.textContent);
            if (dayNum === preidctedStart.getDate()) {
                el.classList.add('predicted');
            }
        })
    }
}

cyclePrediction();