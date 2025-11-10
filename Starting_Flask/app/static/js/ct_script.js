"use strict";

// DOM elements that will be manipulated throughout the program
const datetxtEL = document.querySelector('.datetxt');
const datesEL = document.querySelector('.dates');
const btnEL = document.querySelectorAll('.calendar_headings .fa-solid');
const monthYearEL = document.querySelector('.month_year');
const startEL = document.getElementById('start');
const stopEL = document.getElementById('stop');
const projectionEL = document.querySelector('.projected_date');
const countdownEL = document.querySelector('.days_countdown');

let dmObj = { // stores names of days and months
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

let dateObj = new Date(); // represents today

let dayName = dmObj.days[dateObj.getDay()]; // day of the week
let month = dateObj.getMonth(); // month
let year = dateObj.getFullYear(); // year
let date = dateObj.getDate(); // date or day number of the month

let expStartDates = []; // might want on mongodb
let expEndDates = []; // might want on mongodb
let expCycleDays = []; // might want on mongodb
let predCycleDays = []; // will keep locally

let cycleStart = null; // temporarily holds marked start dates
let predictedStart = null; // temporarily holds predicted start dates

let periodLength = 4; // default value = 4 but can be changed
let cycleLength = 28; // default value = 28 but can be changed

// today's date
datetxtEL.innerHTML = `${dayName}, ${dmObj.months[month]} ${date}, ${year}`;

const displayCalendar = () => {
    let firstDayofMonth = new Date(year, month, 1).getDay(); // first day of the month
    let LastDateofMonth = new Date(year, month + 1, 0).getDate(); // last date of the month
    let LastDayofMonth = new Date(year, month, LastDateofMonth).getDay(); // last day of month
    let LastDateofLastMonth = new Date(year, month, 0).getDate(); // last date of previous month
    let days = ""; // will be appended with days that correlate to currently viewed month

    // previous month last days
    for (let i = firstDayofMonth; i > 0; i--) {
        const dayNum = LastDateofLastMonth - i + 1;
        const dateKey = `${month}-${dayNum}-${year}`;
        let cls = "dummy";

        if (expStartDates.includes(dateKey)) cls += " start-marked";
        else if (expEndDates.includes(dateKey)) cls += " end-marked";
        else if (expCycleDays.includes(dateKey)) cls += " marked";
        else if (predCycleDays.includes(dateKey)) cls += " predicted";
        days += `<li class="${cls}">${dayNum}</li>`;
    }

    // current month days
    for (let i = 1; i <= LastDateofMonth; i++) {
        let checkToday = i === dateObj.getDate() && 
            month === new Date().getMonth() && 
            year === new Date().getFullYear() ? "today" : "";
        const dateKey = `${month + 1}-${i}-${year}`;
        let cls = `real-day ${checkToday}`;

        if (expStartDates.includes(dateKey)) cls += " start-marked";
        else if (expEndDates.includes(dateKey)) cls += " end-marked";
        else if (expCycleDays.includes(dateKey)) cls += " marked";
        else if (predCycleDays.includes(dateKey)) cls += " predicted";
        days += `<li class="${cls}">${i}</li>`;
    }

    // next month first days
    for (let i = LastDayofMonth; i < 6; i++) {
        const dayNum = i - LastDayofMonth + 1;
        const dateKey = `${month + 2}-${dayNum}-${year}`;
        let cls = "dummy";
        if (expStartDates.includes(dateKey)) cls += " start-marked";
        else if (expEndDates.includes(dateKey)) cls += " end-marked";
        else if (expCycleDays.includes(dateKey)) cls += " marked";
        else if (predCycleDays.includes(dateKey)) cls += " predicted";
        days += `<li class="${cls}">${dayNum}</li>`;
    }

    datesEL.innerHTML = days; // display all days appropriate days for a month inside HTML file

    monthYearEL.innerHTML = `${dmObj.months[month]}, ${year}`; // display current month & year
}

window.addEventListener("DOMContentLoaded", async () => {
    displayCalendar(); // always renders calendar first regardless of database values
  
    try {
        const res = await fetch("/get_cycle");
        if (!res.ok) throw new Error("No data found"); // will happen if there is no data on MongoDB

        const data = await res.json();
    
        // only update local arrays if data exists
        if (data.start_dates) expStartDates = data.start_dates;
        if (data.end_dates) expEndDates = data.end_dates;
        if (data.marked_dates) expCycleDays = data.marked_dates;

        if (expStartDates.length > 0) { // sorts so that prediction only works off of latest dates, not necessarily last inputted dates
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
    return da - db; // if negative: a comes before b, if positive: a comes after b
  });
}

function updateSummary() {
    if (!expStartDates.length || !cycleLength) return;

    const today = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const lastStart = expStartDates[expStartDates.length - 1];
    const [m, d, y] = lastStart.split("-").map(Number);
    const lastStartDate = new Date(y, m - 1, d);

    // predicted next start
    const nextStart = new Date(lastStartDate);
    nextStart.setDate(lastStartDate.getDate() + cycleLength - 1);

    // days left until next start
    const daysDiff = (nextStart - lastStartDate) / (1000 * 3600 * 24);
    const todayOffset = (today - lastStartDate) / (1000 * 3600 * 24);
    const daysLeft = Math.floor(daysDiff - todayOffset);

    projectionEL.innerHTML = `Projected start date is ${dmObj.months[nextStart.getMonth()]} ${nextStart.getDate()}`;
    
    if (daysLeft < 0) { // accounts for negative numbers and late starts
        if (daysLeft == -1) {
            countdownEL.innerHTML = `1 day late`;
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

    predictedStart = nextStart; // ensures that predictedStart is the right date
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
            nextStart = next; // make nextStart equal to the first prediction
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

    // will add onto this functionality later
    /*const today = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());

    // calculate how many days to mark
    const defaultMarkDays = periodLength;
    const daysSinceStart = Math.floor((today - cycleStart) / (1000 * 3600 * 24)) + 1;
    const markDays = Math.max(defaultMarkDays, daysSinceStart); // ensures marking goes at least until today

    for (let i = 0; i < markDays; i++) {
        const day = new Date(cycleStart);
        day.setDate(day.getDate() + i);
        const dateKey = `${day.getMonth() + 1}-${day.getDate()}-${day.getFullYear()}`;
        if (!expCycleDays.includes(dateKey)) {
            expCycleDays.push(dateKey);
        }
    }*/

    // update the DOM immediately
    document.querySelectorAll('.real-day').forEach(el => {
        const dayNum = parseInt(el.textContent);
        const elKey = `${month + 1}-${dayNum}-${year}`;
        if (expCycleDays.includes(elKey)) {
            el.classList.add('marked');
        }
    });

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
    } else return; // nothing selected

    // find the index of the start date
    const index = expStartDates.indexOf(startKey);
    if (index === -1) return; // not found

    // remove start and corresponding end
    expStartDates.splice(index, 1);
    expEndDates.splice(index, 1);

    // clear predicted cycles if no start dates are left
    if (expStartDates.length === 0) {
        predCycleDays = [];
        predictedStart = null;
    }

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

    updateSummary();
    displayCalendar(); // rebuild calendar to refresh all markings

    cycleStart = null; // clear current selection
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

    // update the DOM immediately
    document.querySelectorAll('.real-day').forEach(el => {
        const dayNum = parseInt(el.textContent);
        const dateKey = `${month + 1}-${dayNum}-${year}`;
        if (predCycleDays.includes(dateKey)) {
            el.classList.add('predicted');
        }
    })
}

function deletePrediction() { // removes prediction in the current month 
    if (!predictedStart) return;

    if (predictedStart.getMonth() === month && predictedStart.getFullYear() === year) {
        document.querySelectorAll('.real-day').forEach(el => el.classList.remove('predicted'));

        predCycleDays = [];
        predictedStart = null;
    }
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
                expStartDates.push(dateKey);
                selectedDay.classList.add('start-marked');
                
                cycleStart = thisDate;
                predCycleDays = predCycleDays.filter(d => new Date(d) < cycleStart);
                predictedStart = cyclePrediction(cycleStart);
                
                markExpected();

                const dayCount = (today - cycleStart) / (1000 * 3600 * 24);
                
                if (today > cycleStart) {
                    countdownEL.innerHTML = `Day ${dayCount + 1}`;
                } else {
                    countdownEL.innerHTML = `Day --`
                }
                
                projectionEL.innerHTML = `Projected start date is ${dmObj.months[predictedStart.getMonth()]} ${predictedStart.getDate()}`;
                
                markPrediction();

                // log cycle start
                sendCycleEntry({
                    start_dates: expStartDates.slice(),
                    period_length: periodLength,
                    cycle_length: cycleLength,
                    marked_dates: expCycleDays.slice(),
                    client_ts: new Date().toISOString()
                });
            }
        } else {
            // remove start/end and rebuild marked dates immediately
            deleteExpected(selectedDay); // pass the clicked day
            selectedDay.classList.remove('start-marked');

            // remove cycle start
            deleteCycleEntry({
                start_dates: `${month + 1}-${parseInt(selectedDay.textContent)}-${year}`,
                period_length: periodLength,
                cycle_length: cycleLength,
                marked_dates: expCycleDays.slice(),
                client_ts: new Date().toISOString()
            });
        }
    }
    if (toggleType === 'end') {
        if (checked) {
            if (!expEndDates.includes(dateKey)) {                
                expEndDates.push(dateKey);
                selectedDay.classList.add('end-marked');

                projectionEL.innerHTML = `Projected start date is ${dmObj.months[predictedStart.getMonth()]} ${predictedStart.getDate()}`;
            
                let daysDiff = (predictedStart - cycleStart) / (1000 * 3600 * 24);
                let todayOffset = (today - cycleStart) / (1000 * 3600 * 24);
                let daysLeft = Math.floor(daysDiff - todayOffset);

                countdownEL.innerHTML = `${daysLeft} days left`;

                // log cycle end
                sendCycleEntry({
                    end_dates: expEndDates.slice(),
                    period_length: periodLength,
                    cycle_length: cycleLength,
                    marked_dates: expCycleDays.slice(),
                    client_ts: new Date().toISOString()
                });
            }
        } else {
            expEndDates = expEndDates.filter(d => d !== dateKey);
            selectedDay.classList.remove('end-marked');

            if (cycleStart) {
                const today = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
                const dayCount = Math.floor((today - cycleStart) / (1000 * 3600 * 24)) + 1;
                countdownEL.innerHTML = `Day ${dayCount}`;
            }

            // remove cycle end
            deleteCycleEntry({
                end_dates: dateKey,
                period_length: periodLength,
                cycle_length: cycleLength,
                marked_dates: expCycleDays.slice(),
                client_ts: new Date().toISOString()
            });
        }
    }
}

// sends changed data based on additions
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

// sends changed data based on deletions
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

// previous and next month buttons
btnEL.forEach((btns) => {
    btns.addEventListener('click', ()=> { // when a button is clicked
        month = btns.id === "prev" ? month - 1 : month + 1; // true: go back a month, false: go forward a month

        if (month < 0 || month > 11) { // constructs correct month/year from overflow
            date = new Date(year, month, new Date().getDate()); // date is a month behind/forward
            year = date.getFullYear();
            month = date.getMonth();
        } else {
            date = new Date();
        }

        displayCalendar(); // re-renders calendar
    })
})

datesEL.addEventListener('click', (e) => { // listens for when a day on the calendar is clicked (aka selected)
    const day = e.target.closest('.real-day'); // travels up the DOM to find the day with the specified class
    if (!day || !datesEL.contains(day)) return; // blocks dummy days from being selected

    const allSelected = datesEL.querySelectorAll('.selected');
    allSelected.forEach(d => d.classList.remove('selected')) // ensures that multiple days cannot be selected at the same time

    day.classList.add('selected'); // day officially becomes selected
    onDaySelected(day);
})

// ensures that toggles are only checked if the selected day is in the respective array
function onDaySelected(selectedEL) {
    const dayNum = parseInt(selectedEL.textContent);
    const dateKey = `${month + 1}-${dayNum}-${year}`;

    startEL.checked = false;
    stopEL.checked = false;

    if (expStartDates.includes(dateKey)) startEL.checked = true;
    if (expEndDates.includes(dateKey)) stopEL.checked = true;
}

startEL.addEventListener('change', (e) => { // listens for when the start toggle is checked
    handleToggle('start', e.target.checked);
})

stopEL.addEventListener('change', (e) => { // listens for when the stop toggle is checked
    handleToggle('end', e.target.checked);
})