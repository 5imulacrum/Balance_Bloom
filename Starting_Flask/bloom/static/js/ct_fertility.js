"use strict";

let mainDate;

export function calcOvulationDays(cycleLength, predictedStart) {    
    let ovulationDates = [];

    let currentOvulationDate = new Date(predictedStart);
    currentOvulationDate.setDate(currentOvulationDate.getDate() + (cycleLength - 15));

    mainDate = new Date(currentOvulationDate);

    for (let i = 0; i < 12; i++) { // calculates ovulation days for 12 months
        let dateKey = `${currentOvulationDate.getMonth() + 1}-${currentOvulationDate.getDate()}-${currentOvulationDate.getFullYear()}`;
        //console.log(`Ovulation date is: ${dateKey}`);
        ovulationDates.push(dateKey);
        
        currentOvulationDate.setDate(currentOvulationDate.getDate() + (cycleLength - 1))
    }

    console.log(`Ovulation dates calculated: ${ovulationDates}`);

    return ovulationDates;
}

export function calcFertileDays(cycleLength) {    
    let fertileDates = [];

    let currentFertileDates = new Date(mainDate);
    currentFertileDates.setDate(currentFertileDates.getDate() - 5);

    console.log(`Current date for fertility checking: ${currentFertileDates}`);

    for (let i = 0; i < 12; i++) { // calculates fertile dates for 12 months
        for (let j = 0; j < 6; j++) { // calculates 5 days ahead of ovulation date
            let dateKey = `${currentFertileDates.getMonth() + 1}-${currentFertileDates.getDate() + j}-${currentFertileDates.getFullYear()}`;
            
            if (j == 5) { // accounts for the day after ovulation date
                dateKey = `${currentFertileDates.getMonth() + 1}-${currentFertileDates.getDate() + j + 1}-${currentFertileDates.getFullYear()}`;
                fertileDates.push(dateKey);
                break;
            }

            fertileDates.push(dateKey);
        }
        currentFertileDates.setDate(currentFertileDates.getDate() + (cycleLength - 1));
    }

    console.log(`Fertile dates calculated: ${fertileDates}`);

    return fertileDates;
}