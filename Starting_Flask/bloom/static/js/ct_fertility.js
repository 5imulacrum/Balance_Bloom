"use strict";

export function calcOvulationDays(cycleLength, predictedStart) {    
    let ovulationDates = [];

    let currentOvulationDate = new Date(predictedStart);
    currentOvulationDate.setDate(currentOvulationDate.getDate() + (cycleLength - 15));

    for (let i = 0; i < 12; i++) {
        let dateKey = `${currentOvulationDate.getMonth() + 1}-${currentOvulationDate.getDate()}-${currentOvulationDate.getFullYear()}`;
        console.log(`Ovulation date is: ${dateKey}`);
        ovulationDates.push(dateKey);
        
        currentOvulationDate.setDate(currentOvulationDate.getDate() + (cycleLength - 1))
    }
    return ovulationDates;
}