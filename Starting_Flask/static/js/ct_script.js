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

let expStartDates = []; // might want on mongodb
let expEndDates = []; // might want on mongodb
let expCycleDays = []; // might want on mongodb
let predCycleDays = []; // will keep locally

let cycleStart = null;
let cycleEnd = null;
let predictedStart = null;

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
        const dayNum = LastDateofLastMonth - i + 1;
        const dateKey = `${month}-${dayNum}-${year}`;
        if (expStartDates.includes(dateKey)) {
            days += `<li class="dummy start-marked">${dayNum}</li>`;
        } else if (expEndDates.includes(dateKey)) {
            days += `<li class="dummy end-marked">${dayNum}</li>`;
        } else if (expCycleDays.includes(dateKey)) {
            days += `<li class="dummy marked">${dayNum}</li>`;
        } else if (predCycleDays.includes(dateKey)) {
            days += `<li class="dummy predicted">${dayNum}</li>`;
        } else {
            days += `<li class="dummy">${dayNum}</li>`;
        }
    }

    for (let i = 1; i <= LastDateofMonth; i++) {
        let checkToday = i === dateObj.getDate() && 
        month === new Date().getMonth() && 
        year === new Date().getFullYear() 
        ? "today" 
        : "";

        const dateKey = `${month + 1}-${i}-${year}`;
        if (expStartDates.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} start-marked">${i}</li>`;
        } else if (expEndDates.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} end-marked">${i}</li>`;
        } else if (expCycleDays.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} marked">${i}</li>`;
        } else if (predCycleDays.includes(dateKey)) {
            days += `<li class="real-day ${checkToday} predicted">${i}</li>`;
        } else {
            days += `<li class="real-day ${checkToday}">${i}</li>`;
        }
    }

    // next month first days
    for (let i = LastDayofMonth; i < 6; i++) {
        const dayNum = i - LastDayofMonth + 1;
        const dateKey = `${month + 2}-${dayNum}-${year}`;
        if (expStartDates.includes(dateKey)) {
            days += `<li class="dummy start-marked">${dayNum}</li>`;
        } else if (expEndDates.includes(dateKey)) {
            days += `<li class="dummy end-marked">${dayNum}</li>`;
        } else if (expCycleDays.includes(dateKey)) {
            days += `<li class="dummy marked">${dayNum}</li>`;
        } else if (predCycleDays.includes(dateKey)) {
            days += `<li class="dummy predicted">${dayNum}</li>`;
        } else {
            days += `<li class="dummy">${dayNum}</li>`;
        }
    }

    // display all days appropriate days for a month inside HTML file
    datesEL.innerHTML = days;

    // display current month & year
    monthYearEL.innerHTML = `${dmObj.months[month]}, ${year}`;
    //markPrediction();
}

window.addEventListener("DOMContentLoaded", async () => {
    displayCalendar(); // always render calendar first
  
    try {
        const res = await fetch("/get_cycle");
        if (!res.ok) throw new Error("No data found");

        const data = await res.json();
    
        // only update local arrays if data exists
        if (data.start_dates) expStartDates = data.start_dates;
        if (data.end_dates) expEndDates = data.end_dates;
        if (data.marked_dates) expCycleDays = data.marked_dates;

        if (expStartDates.length > 0) {
            expStartDates = sortDates(expStartDates);
            expEndDates = sortDates(expEndDates);

            const lastStart = expStartDates[expStartDates.length - 1];
            const [m, d, y] = lastStart.split("-").map(Number);
            predictedStart = new Date(y, m - 1, d);
        }

        if (data.period_length) periodLength = data.period_length;
        if (data.cycle_length) cycleLength = data.cycle_length;

        // re-renders the calendar with fetched data
        displayCalendar();
        updateSummary();

    } catch (err) {
        console.log("No existing data or fetch failed:", err.message);
    }
});

function sortDates(arr) {
  return arr.sort((a, b) => {
    const [am, ad, ay] = a.split("-").map(Number);
    const [bm, bd, by] = b.split("-").map(Number);
    const da = new Date(ay, am - 1, ad);
    const db = new Date(by, bm - 1, bd);
    return da - db;
  });
}

function updateSummary() {
    if (!expStartDates.length || !cycleLength) return;

    const today = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const lastStart = expStartDates[expStartDates.length - 1];
    const [m, d, y] = lastStart.split("-").map(Number);
    const lastStartDate = new Date(y, m - 1, d);

    // Predicted next start
    const nextStart = new Date(lastStartDate);
    nextStart.setDate(lastStartDate.getDate() + cycleLength - 1);

    // Days left until next start
    const daysDiff = (nextStart - lastStartDate) / (1000 * 3600 * 24);
    const todayOffset = (today - lastStartDate) / (1000 * 3600 * 24);
    const daysLeft = Math.floor(daysDiff - todayOffset);

    projectionEL.innerHTML = `Projected start date is ${dmObj.months[nextStart.getMonth()]} ${nextStart.getDate()}`;
    if (daysLeft < 0) {
        if (daysLeft == -1) {
            countdownEL.innerHTML = `1 day late`; // accounts for negative numbers and late starts
        } else {
            countdownEL.innerHTML = `${Math.abs(daysLeft)} days late`;
        }
    } else {
        if (daysLeft == 1) {
            countdownEL.innerHTML = `1 day left`;
        } else {
            countdownEL.innerHTML = `${daysLeft} days left`;
        }
    }

    predictedStart = nextStart;
    markPrediction();
}

function cyclePrediction(expStartDate) { // cycle prediction algorithm
    let current = new Date(expStartDate);
    let nextStart;

    // generate future cycles for several years ahead
    for (let i = 0; i < 12; i++) { // 12 months for now
        const next = new Date(current);
        next.setDate(next.getDate() + cycleLength - 1);
        const dateKey = `${next.getMonth() + 1}-${next.getDate()}-${next.getFullYear()}`;
        if (i == 0) {
            nextStart = next;
        }
        predCycleDays.push(dateKey);
        current = next;
    }
    return nextStart;
}

function markExpected() {
    if (!cycleStart) return;

    document.querySelectorAll('.real-day').forEach(el => el.classList.remove('marked'));

    for (let i = 0; i < periodLength; i++) {
        const day = new Date(cycleStart);
        day.setDate(day.getDate() + i); // handles month/year rollover automatically
        const dateKey = `${day.getMonth() + 1}-${day.getDate()}-${day.getFullYear()}`;
        if (!expCycleDays.includes(dateKey)) {
            expCycleDays.push(dateKey);
        }
    }

    // update the DOM immediately
    document.querySelectorAll('.real-day').forEach(el => {
        const dayNum = parseInt(el.textContent);
        const elKey = `${month + 1}-${dayNum}-${year}`;
        if (expCycleDays.includes(elKey)) {
            el.classList.add('marked');
        }
    });

    console.log(`Marked expected days: ${expCycleDays}`);

    updateSummary();
}

function deleteExpected(clickedDay = null) {
    // remove start and end from arrays
    let startKey;
    if (clickedDay) {
        const dayNum = parseInt(clickedDay.textContent);
        startKey = `${month + 1}-${dayNum}-${year}`;
    } else if (cycleStart) {
        startKey = `${cycleStart.getMonth() + 1}-${cycleStart.getDate()}-${cycleStart.getFullYear()}`;
    } else {
        return; // nothing selected
    }

    // find the index of the start date
    const index = expStartDates.indexOf(startKey);
    if (index === -1) return; // not found

    // remove start and corresponding end
    const endKey = expEndDates[index];
    expStartDates.splice(index, 1);
    expEndDates.splice(index, 1);

    // rebuild expCycleDays from remaining start/end arrays
    const newMarked = [];
    for (let i = 0; i < expStartDates.length; i++) {
        const [sM, sD, sY] = expStartDates[i].split('-').map(Number);
        const [eM, eD, eY] = expEndDates[i].split('-').map(Number);
        let temp = new Date(sY, sM - 1, sD);
        const end = new Date(eY, eM - 1, eD);
        while (temp <= end) {
            const key = `${temp.getMonth() + 1}-${temp.getDate()}-${temp.getFullYear()}`;
            newMarked.push(key);
            temp.setDate(temp.getDate() + 1);
        }
    }
    expCycleDays = newMarked;

    console.log(`Updated expected days: ${expCycleDays}`);

    cycleStart = null; // clear current selection
    updateSummary();   // re-render calendar immediately
}

function markPrediction() {
    if (!predictedStart) return;

    predCycleDays = [];

    for (let cycle = 0; cycle < 12; cycle++) { // 12 months for now
        // compute start date for this cycle
        const cycleStart = new Date(predictedStart);
        cycleStart.setDate(cycleStart.getDate() + cycle * cycleLength);

        // generate all period days for this cycle
        for (let p = 0; p < periodLength; p++) {
            const day = new Date(cycleStart);
            day.setDate(day.getDate() + p); // consecutive days
            const dateKey = `${day.getMonth() + 1}-${day.getDate()}-${day.getFullYear()}`;
            if (!predCycleDays.includes(dateKey)) {
                predCycleDays.push(dateKey);
            }
        }
    }

    document.querySelectorAll('.real-day').forEach(el => {
        const dayNum = parseInt(el.textContent);
        const dateKey = `${month + 1}-${dayNum}-${year}`;
        if (predCycleDays.includes(dateKey)) {
            el.classList.add('predicted');
        }
    })

    console.log(`Predicted dates: ${predCycleDays}`);
}

function deletePrediction() {
    if (!predictedStart) return;

    /*if (predictedStart.getMonth() === month && predictedStart.getFullYear() === year) {
        const dayEl = document.querySelectorAll('.real-day');
        let p = 0;
        dayEl.forEach(el => {
            let dayNum = parseInt(el.textContent);
            const dateKey = `${month + 1}-${dayNum}-${year}`;
            if ((dayNum === (predictedStart.getDate() + p)) && (p < periodLength)) {
                predCycleDays = predCycleDays.filter(d => d !== dateKey)
                el.classList.remove('predicted');
                p++;
            }
        })
        predictedStart = null;
    }*/

    if (predictedStart.getMonth() === month && predictedStart.getFullYear() === year) {

        document.querySelectorAll('.real-day').forEach(el => el.classList.remove('predicted'));

        predCycleDays = [];
        predictedStart = null;
    }

    console.log(`Predicted dates: ${predCycleDays}`);
}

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
                predCycleDays = predCycleDays.filter(d => new Date(d) < cycleStart);
                predictedStart = cyclePrediction(cycleStart);

                expStartDates.push(dateKey);
                console.log(`Expected start dates: ${expStartDates}`);

                const dayCount = (today - cycleStart) / (1000 * 3600 * 24);
                
                if (today > cycleStart) {
                    countdownEL.innerHTML = `Day ${dayCount + 1}`;
                } else {
                    countdownEL.innerHTML = `Day --`
                }
                
                projectionEL.innerHTML = `Projected start date is ${dmObj.months[predictedStart.getMonth()]} ${predictedStart.getDate()}`;
            }
            selectedDay.classList.add('start-marked');
            markExpected();
            markPrediction();

            // log cycle start
            sendCycleEntry({
                start_dates: expStartDates.slice(),
                period_length: periodLength,
                cycle_length: cycleLength,
                marked_dates: expCycleDays.slice(),
                client_ts: new Date().toISOString()
            });
        } else {
            // Remove start/end and rebuild marked dates immediately
            deleteExpected(selectedDay); // pass the clicked day

            selectedDay.classList.remove('start-marked');
            deletePrediction(); // remove predicted highlights if needed

            // remove cycle start
            deleteCycleEntry({
                start_dates: `${month + 1}-${parseInt(selectedDay.textContent)}-${year}`,
                period_length: periodLength,
                cycle_length: cycleLength,
                marked_dates: expCycleDays.slice(),
                client_ts: new Date().toISOString()
            });

            console.log(`Updated start dates: ${expStartDates}`);
            console.log(`Updated marked dates: ${expCycleDays}`);
        }
    }

    if (toggleType === 'end') {
        if (checked) {
            if (!expEndDates.includes(dateKey)) {
                cycleEnd = thisDate;
                
                projectionEL.innerHTML = `Projected start date is ${dmObj.months[predictedStart.getMonth()]} ${predictedStart.getDate()}`;
            
                let daysDiff = (predictedStart - cycleStart) / (1000 * 3600 * 24);
                let todayOffset = (today - cycleStart) / (1000 * 3600 * 24);
                let daysLeft = Math.floor(daysDiff - todayOffset);

                countdownEL.innerHTML = `${daysLeft} days left`;
            
                expEndDates.push(dateKey);
                console.log(`Expected end dates: ${expEndDates}`);

                // log cycle end
                sendCycleEntry({
                    end_dates: expEndDates.slice(),
                    period_length: periodLength,
                    cycle_length: cycleLength,
                    marked_dates: expCycleDays.slice(),
                    client_ts: new Date().toISOString()
                });
            }
            selectedDay.classList.add('end-marked');
        } else {
            expEndDates = expEndDates.filter(d => d !== dateKey);

            // remove cycle end
            deleteCycleEntry({
                end_dates: dateKey,
                period_length: periodLength,
                cycle_length: cycleLength,
                marked_dates: expCycleDays.slice(),
                client_ts: new Date().toISOString()
            });

            console.log(`Removed end date: ${expEndDates}`)
            selectedDay.classList.remove('end-marked');
        }
    }
}

//To add logging capabilities later.
async function sendCycleEntry(payload) {
    try {
        const url = window.CYCLE_ENTRY_API || "/cycle_entry";
        const res = await fetch(url, {
            method: "PUT",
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

async function deleteCycleEntry(payload) {
    try {
        const url = window.CYCLE_DELETE || "/cycle_delete";
        const res = await fetch(url, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            credentials: "same-origin",
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            console.warn("cycle-delete error", err);
        }
        return res.ok;
    } catch (e) {
        console.error("deleteCycleEntry failed", e);
        return false;
    }
}

// previous and next month
btnEL.forEach((btns) => {
    btns.addEventListener('click', ()=> {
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
    onDaySelected(day);
})

startEL.addEventListener('change', (e) => {
    handleToggle('start', e.target.checked);
})

stopEL.addEventListener('change', (e) => {
    handleToggle('end', e.target.checked);
})