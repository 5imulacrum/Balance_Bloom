function createPopup(id){
    const popupNode = document.querySelector(id);
    if (!popupNode) return () => {};

    const overlay = popupNode.querySelector(".overlay");
    const cancelBtn = popupNode.querySelector(".cancel-btn");

    function fitPopup(){
        if (!content) return;
        const designW = parseFloat(getComputedStyle(content).getPropertyValue('--design-w')) || 640;
        
        const vw = Math.min(window.innerWidth, document.documentElement.clientWidth);
        const margin = vw * 0.08;
        const avail = Math.max(200, vw - margin);
        
        const scale = Math.min(avail / designW, 1);
        content.style.setProperty('--popup-scale', scale.toString());
    }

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