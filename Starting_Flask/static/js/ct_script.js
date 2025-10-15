"use strict";

const datetxtEL = document.querySelector('.datetxt');
const datesEL = document.querySelector('.dates');
const btnEL = document.querySelectorAll('.calendar_headings .fa-solid');
const monthYearEL = document.querySelector('.month_year');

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

let expStartDates = [];
let expEndDates = [];
let expCycleDays = [];
let predCycleDays = [];

let cycleStart = null;
let cycleEnd = null;
let preidctedStart = null;

let periodLength = 4; // default value = 4
let cycleLength = 28; // default value = 28

// unit testing functions
function unit_test_one() { // short period and short cycle
    periodLength = 2;
    cycleLength = 21;
}

function unit_test_two() { // long period and short cycle
    periodLength = 7;
    cycleLength = 21;
}

function unit_test_three() { // short period and long cycle
    periodLength = 2;
    cycleLength = 35;
}

function unit_test_four() { // long period and long cycle
    periodLength = 7;
    cycleLength = 35;
}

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
        if (expStartDates.includes(dateKey) || expCycleDays.includes(dateKey) || expEndDates.includes(dateKey)) {
            days += `<li class="dummy marked">${LastDateofLastMonth - i + 1}</li>`;
        } else if (predCycleDays.includes(dateKey)) {
            days += `<li class="dummy predicted">${LastDateofLastMonth - i + 1}</li>`;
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
        if (expStartDates.includes(dateKey) || expCycleDays.includes(dateKey) || expEndDates.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} marked">${i}</li>`;
        } else if (predCycleDays.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} predicted">${i}</li>`;
        } else {
            days += `<li class="real-day ${checkToday}">${i}</li>`;
        }
    }

    // next month first days
    for (let i = LastDayofMonth; i < 6; i++) {
        const dateKey = `${month + 2}-${i - LastDayofMonth + 1}-${year}`;
        if (expStartDates.includes(dateKey) || expCycleDays.includes(dateKey) || expEndDates.includes(dateKey)) {
            days += `<li class="dummy marked">${i - LastDayofMonth + 1}</li>`;
        } else if (predCycleDays.includes(dateKey)) {
            days += `<li class="dummy predicted">${i - LastDayofMonth + 1}</li>`;
        } else {
            days += `<li class="dummy">${i - LastDayofMonth + 1}</li>`;
        }
    }

    // display all days appropriate days for a month inside HTML file
    datesEL.innerHTML = days;

    // display current month & year
    monthYearEL.innerHTML = `${dmObj.months[month]}, ${year}`;
    markPrediction();
}

displayCalendar();

function cyclePrediction(expStartDate) { // cycle prediction algorithm
    let next = new Date(expStartDate);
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
            const dateKey = `${month + 1}-${dayNum}-${year}`;
            if (dayNum === cycleStart.getDate()) {
                expCycleDays.push(dateKey);
                el.classList.add('marked');
            } else if ((dayNum === (cycleStart.getDate() + p)) && (p < periodLength)) {
                expCycleDays.push(dateKey);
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
            const dateKey = `${month + 1}-${dayNum}-${year}`;
            if ((dayNum === (cycleStart.getDate() + p)) && (p < periodLength)) {
                expCycleDays.push(dateKey);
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
            const dateKey = `${month + 1}-${dayNum}-${year}`;
            if (dayNum === preidctedStart.getDate()) {
                predCycleDays.push(dateKey);
                el.classList.add('predicted');
            } else if ((dayNum === (preidctedStart.getDate() + p)) && (p < periodLength)) {
                predCycleDays.push(dateKey);
                el.classList.add('predicted');
                p++;
            }
        })

        // log prediction update????????
        sendCycleEntry({
        event_type: "prediction",
        predicted_start_iso: preidctedStart ? preidctedStart.toISOString() : null,
        period_length: periodLength,
        cycle_length: cycleLength,
        predicted_dates: predCycleDays.slice(),
        client_ts: new Date().toISOString()
        });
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
    const dayNum = parseInt(selectedEL.textContent);
    const dateKey = `${month + 1}-${dayNum}-${year}`;

    startEL.checked = false;
    stopEL.checked = false;

    if (expStartDates.includes(dateKey)) startEL.checked = true;
    if (expEndDates.includes(dateKey)) stopEL.checked = true;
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
            if (!expStartDates.includes(dateKey)) {
                cycleStart = thisDate;
                preidctedStart = cyclePrediction(cycleStart);

                expStartDates.push(dateKey);
                console.log(`Expected start dates: ${expStartDates}`);

                // log cycle start
                sendCycleEntry({
                    event_type: "cycle_start",
                    start_date_iso: thisDate.toISOString(),
                    period_length: periodLength,
                    cycle_length: cycleLength,
                    marked_dates: expCycleDays.slice(),
                    predicted_dates: predCycleDays.slice(),
                    client_ts: new Date().toISOString()
                });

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
            console.log(`Predicted period dates: ${predCycleDays}`);

        } else {
            expStartDates = expStartDates.filter(d => d !== dateKey);
            console.log(`Removed start date: ${expStartDates}`)

            selectedDay.classList.remove('start-marked');
            deleteExpected();
            deletePrediction();
        }
    }

    if (toggleType === 'end') {
        if (checked) {
            if (!expEndDates.includes(dateKey)) {
                cycleEnd = thisDate;
                
                projectionEL.innerHTML = `Projected start date is ${dmObj.months[preidctedStart.getMonth()]} ${preidctedStart.getDate()}`;
            
                let daysDiff = (preidctedStart - cycleStart) / (1000 * 3600 * 24);
                let todayOffset = (today - cycleStart) / (1000 * 3600 * 24);
                let daysLeft = Math.floor(daysDiff - todayOffset);

                countdownEL.innerHTML = `${daysLeft} days left`;
            
                expEndDates.push(dateKey);
                console.log(`Expected end dates: ${expEndDates}`);

                // log cycle end
                sendCycleEntry({
                event_type: "cycle_end",
                end_date_iso: thisDate.toISOString(),
                period_length: periodLength,
                cycle_length: cycleLength,
                marked_dates: expCycleDays.slice(),
                predicted_dates: predCycleDays.slice(),
                client_ts: new Date().toISOString()
                });
            }
            selectedDay.classList.add('end-marked');
        } else {
            expEndDates = expEndDates.filter(d => d !== dateKey);
            console.log(`Removed end date: ${expEndDates}`)
            selectedDay.classList.remove('end-marked');
        }
    }
}

//To add logging capabilities later.
async function sendCycleEntry(payload) {
  try {
    const url = window.CYCLE_ENTRY_API || "/api/cycle-entry";
    const res = await fetch(url, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      credentials: "same-origin",
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>({}));
      console.warn("cycle-entry error", err);
    }
    return res.ok;
  } catch (e) {
    console.error("sendCycleEntry failed", e);
    return false;
  }
}


startEL.addEventListener('change', (e) => {
    handleToggle('start', e.target.checked);
})

stopEL.addEventListener('change', (e) => {
    handleToggle('end', e.target.checked);
})