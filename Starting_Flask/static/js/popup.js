function createPopup(id){
    const popupNode = document.querySelector(id);
    if (!popupNode) return () => {};

    const overlay = popupNode.querySelector(".overlay");
    const cancelBtn = popupNode.querySelector(".cancel-btn");

    function openPopup(){
        popupNode.classList.add("active");
        document.body.style.overflow = "hidden";
        
        const first = popupNode.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (first) first.focus();
        
        popupNode.__onKeydown = (e) => { if (e.key === "Escape") closePopup(); };
        document.addEventListener("keydown", popupNode.__onKeydown);
    }

    function closePopup(){
        popupNode.classList.remove("active");
        document.body.style.overflow = "";
        if (popupNode.__onKeydown){
            document.removeEventListener("keydown", popupNode.__onKeydown);
            popupNode.__onKeydown = null;
        }
    }

    overlay?.addEventListener("click", closePopup);
    cancelBtn?.addEventListener("click", closePopup);

    return openPopup;
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-open]").forEach(btn => {
        const id = btn.getAttribute("data-open");
        const open = createPopup("#" + id);
        btn.addEventListener("click", open);
    });
});