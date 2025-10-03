"use strict";

const datetxtEL = document.querySelector('.datetxt');
const datesEL = document.querySelector('.dates');
const btnEL = document.querySelectorAll('.calendar_headings .fa-solid');
const monthYearEL = document.querySelector('.month_year');

//const markBtnEL = document.querySelector('.start_stop');
const startEL = document.getElementById('start');
const stopEL = document.getElementById('stop');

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

let startDates = [];
let endDates = [];
let cycleDays = [];

let periodLength = 4; // default value
let cycleLength = 28; // default value

let cycleStart = null;
let cycleEnd = null;
let preidctedStart = null;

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
        const dateKey = `${month}-${LastDateofLastMonth - i + 1}-${year}`;
        if (startDates.includes(dateKey)) {
            days += `<li class="dummy start-marked">${LastDateofLastMonth - i + 1}</li>`;
        } else if (endDates.includes(dateKey)) {
            days += `<li class="dummy end-marked">${LastDateofLastMonth - i + 1}</li>`;
        } else {
            days += `<li class="dummy">${LastDateofLastMonth - i + 1}</li>`;
        }
    }

    for (let i = 1; i <= LastDateofMonth; i++) {
        let checkToday = i === dateObj.getDate() && 
        month === new Date().getMonth() && 
        year === new Date().getFullYear() 
        ? "today" 
        : "";

        const dateKey = `${month + 1}-${i}-${year}`;
        if (startDates.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} start-marked">${i}</li>`;
        } else if (endDates.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} end-marked">${i}</li>`;
        } else {
            days += `<li class="real-day ${checkToday}">${i}</li>`;
        }
    }

    // next month first days
    for (let i = LastDayofMonth; i < 6; i++) {
        const dateKey = `${month + 2}-${i - LastDayofMonth + 1}-${year}`;
        if (startDates.includes(dateKey)) {
            days += `<li class="dummy start-marked">${i - LastDayofMonth + 1}</li>`;
        } else if (endDates.includes(dateKey)) {
            days += `<li class="dummy end-marked">${i - LastDayofMonth + 1}</li>`;
        } else {
            days += `<li class="dummy">${i - LastDayofMonth + 1}</li>`;
        }
    }

    // display all days appropriate days for a month inside HTML file
    datesEL.innerHTML = days;

    document.querySelector('.dates').innerHTML = days;
    document.querySelectorAll('.dates li').forEach(li => {
        const dateKey = li.getAttribute("date-data");

        if (startDates.includes(dateKey)) {
            li.classList.add("start-day");
        }

        if (endDates.includes(dateKey)) {
            li.classList.add("end-day");
        }
    })

    // display current month & year
    monthYearEL.innerHTML = `${dmObj.months[month]}, ${year}`;
    markExpected();
    markPrediction();
}

displayCalendar();

function cyclePrediction(startDate) { // cycle prediction algorithm
    let next = new Date(startDate);
    next.setDate(next.getDate() + cycleLength - 1);
    return next;
}

function markExpected() {
    if (!cycleStart) return;

    if (cycleStart.getMonth() === month && cycleStart.getFullYear() === year) {
        const dayEl = document.querySelectorAll('.real-day');
        let p = 1;
        dayEl.forEach(el => {
            let dayNum = parseInt(el.textContent);
            if ((dayNum === (cycleStart.getDate() + p)) && (p < periodLength)) {
                el.classList.add('marked');
                p++;
            }
        })
    }
}

function deleteExpected() {
    if (!cycleStart) return;

    if (cycleStart.getMonth() === month && cycleStart.getFullYear() === year) {
        const dayEl = document.querySelectorAll('.real-day');
        let p = 1;
        dayEl.forEach(el => {
            let dayNum = parseInt(el.textContent);
            if ((dayNum === (cycleStart.getDate() + p)) && (p < periodLength)) {
                el.classList.remove('marked');
                p++;
            }
        })
        cycleStart = null;
    }
}

function markPrediction() {
    if (!preidctedStart) return;

    if (preidctedStart.getMonth() === month && preidctedStart.getFullYear() === year) {
        const dayEl = document.querySelectorAll('.real-day');
        let p = 1;
        dayEl.forEach(el => {
            let dayNum = parseInt(el.textContent);
            if (dayNum === preidctedStart.getDate()) {
                el.classList.add('predicted');
            } else if ((dayNum === (preidctedStart.getDate() + p)) && (p < periodLength)) {
                el.classList.add('predicted');
                p++;
            }
        })
    }
}

function deletePrediction() {
    if (!preidctedStart) return;

    if (preidctedStart.getMonth() === month && preidctedStart.getFullYear() === year) {
        const dayEl = document.querySelectorAll('.real-day');
        let p = 1;
        dayEl.forEach(el => {
            let dayNum = parseInt(el.textContent);
            if (dayNum === preidctedStart.getDate()) {
                el.classList.remove('predicted');
            } else if ((dayNum === (preidctedStart.getDate() + p)) && (p < periodLength)) {
                el.classList.remove('predicted');
                p++;
            }
        })
        preidctedStart = null;
    }
}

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

        startEL.checked = false;
        stopEL.checked = false;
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

const daysEL = datesEL.querySelectorAll('.real-day');

daysEL.forEach(dayEL => {
    dayEL.addEventListener('click', () => {
        document.querySelectorAll('.dates li.selected').forEach(el => {
            el.classList.remove('selected');
        })

        dayEL.classList.add('selected');

        onDaySelected(dayEL);
    })
})

function onDaySelected(selectedEL) {
    const day = parseInt(selectedEL.textContent);
    const dateKey = `${month + 1}-${day}-${year}`;

    startEL.checked = false;
    stopEL.checked = false;

    if (startDates.includes(dateKey)) startEL.checked = true;
    if (endDates.includes(dateKey)) stopEL.checked = true;
}

function handleToggle(toggleType, checked) {
    const selectedDay = document.querySelector('.selected');
    if (!selectedDay) {
        console.log('No day selected.');
        return;
    }

    const dayNum = parseInt(selectedDay.textContent);
    const dateKey = `${month + 1}-${dayNum}-${year}`;
    const thisDate = new Date(year, month, dayNum);
    const today = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());

    if (toggleType === 'start') {
        if (checked) {
            if (!startDates.includes(dateKey)) {
                cycleStart = thisDate;
                preidctedStart = cyclePrediction(cycleStart);

                startDates.push(dateKey);
                console.log(`${startDates}`);

                const dayCount = (today - cycleStart) / (1000 * 3600 * 24);
                
                if (today > cycleStart) {
                    countdownEL.innerHTML = `Day ${dayCount + 1}`;
                } else {
                    countdownEL.innerHTML = `Day --`
                }
                
                projectionEL.innerHTML = `Projected start date is ${dmObj.months[preidctedStart.getMonth()]} ${preidctedStart.getDate()}`;
            }
            selectedDay.classList.add('start-marked');
            markExpected();
            markPrediction();

        } else {
            startDates = startDates.filter(d => d !== dateKey);
            console.log('Removed start date.')

            selectedDay.classList.remove('start-marked');
            deleteExpected();
            deletePrediction();
        }
    }

    if (toggleType === 'end') {
        if (checked) {
            if (!endDates.includes(dateKey)) {
                cycleEnd = thisDate;
                
                projectionEL.innerHTML = `Projected start date is ${dmObj.months[preidctedStart.getMonth()]} ${preidctedStart.getDate()}`;
            
                let daysDiff = (preidctedStart - cycleStart) / (1000 * 3600 * 24);
                let todayOffset = (today - cycleStart) / (1000 * 3600 * 24);
                let daysLeft = Math.floor(daysDiff - todayOffset);

                countdownEL.innerHTML = `${daysLeft} days left`;
            
                endDates.push(dateKey);
                console.log(`${endDates}`);
            }
            selectedDay.classList.add('end-marked');
        } else {
            endDates = endDates.filter(d => d !== dateKey);
            console.log('Removed end date.')
            selectedDay.classList.remove('end-marked');
        }
    }
}

startEL.addEventListener('change', (e) => {
    handleToggle('start', e.target.checked);
})

stopEL.addEventListener('change', (e) => {
    handleToggle('end', e.target.checked);
})

// need to change

function makeDateKey(dateObj) {
  let year = dateObj.getFullYear();
  let month = dateObj.getMonth() + 1; // convert to 1–12
  let day = dateObj.getDate();
  return `${month}-${day}-${year}`;
}