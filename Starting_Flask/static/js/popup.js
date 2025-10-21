function createPopup(id){
    let popupNode = document.querySelector(id);
    let overlay = popupNode.querySelector("overlay");
    let cancelBtn = popupNode.querySelector("cancel-btn");
    
    function openPopup(){
        popupNode.classList.add("active");
    }
  
    function closePopup(){
        popupNode.classList.remove("active");
    }

    overlay.addEventListener("click", closePopup);
    cancelBtn.addEventListener("click", closePopup);
    return openPopup;
}

let popup = createPopup("#popup");
document.querySelector("#open-popup").addEventListener("click", popup);
