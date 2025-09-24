"use strict"

const datetxtEL = document.querySelector('.datetxt');
const datesEL = document.querySelector('.dates');
const btnEL = document.querySelectorAll('.calendar_headings .fa-solid');
const monthYearEL = document.querySelector('.month_year');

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

let dayName = dmObj.days[dateObj.getDay()];
let month = dateObj.getMonth();
let year = dateObj.getFullYear();
let date = dateObj.getDate();