const projectName = document.querySelector("#projectName");
const projectLabel = document.querySelector("#projectLabel");
const hoodieModel = document.querySelector("#hoodieModel");
const hoodieColor = document.querySelector("#hoodieColor");
const designUpload = document.querySelector("#designUpload");
const designImage = document.querySelector("#designImage");
const emptyState = document.querySelector("#emptyState");
const uploadMessage = document.querySelector("#uploadMessage");
const saveStatus = document.querySelector("#saveStatus");
const savedProjectCard = document.querySelector("#savedProjectCard");
const viewLabel = document.querySelector("#viewLabel");

const controls = {
    size: document.querySelector("#designSize"),
    x: document.querySelector("#positionX"),
    y: document.querySelector("#positionY"),
    rotation: document.querySelector("#rotation"),
    opacity: document.querySelector("#opacity")
};

let currentView = "front";
let imageData = "";

function updateProjectName() {
    const name = projectName.value.trim();
    projectLabel.textContent = name || "Untitled Project";
    markAsChanged();
}

function updateHoodieColor() {
    hoodieModel.style.setProperty("--hoodie-color", hoodieColor.value);
    markAsChanged();
}

function updateDesign() {
    const size = Number(controls.size.value);
    const x = Number(controls.x.value);
    const y = Number(controls.y.value);
    const rotation = Number(controls.rotation.value);
    const opacity = Number(controls.opacity.value) / 100;

    designImage.style.width = `${size}%`;
    designImage.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${rotation}deg)`;
    designImage.style.opacity = opacity;

    document.querySelector("#designSizeValue").textContent = `${size}%`;
    document.querySelector("#positionXValue").textContent = x;
    document.querySelector("#positionYValue").textContent = y;
    document.querySelector("#rotationValue").textContent = `${rotation}°`;
    document.querySelector("#opacityValue").textContent = `${controls.opacity.value}%`;
    markAsChanged();
}

function markAsChanged() {
    saveStatus.textContent = "Changes not saved";
}

function setView(view) {
    currentView = view;
    hoodieModel.classList.toggle("back", view === "back");
    viewLabel.textContent = view === "front" ? "Front" : "Back";

    document.querySelectorAll(".view-button").forEach((button) => {
        button.classList.toggle("active", button.dataset.view === view);
    });

    markAsChanged();
}

function showUploadError(message) {
    uploadMessage.textContent = message;
    designUpload.value = "";
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    uploadMessage.textContent = "";

    if (!file) {
        return;
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
        showUploadError("Please choose a PNG, JPG, or WebP image.");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showUploadError("The image must be 5 MB or smaller.");
        return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
        imageData = reader.result;
        designImage.src = imageData;
        designImage.style.display = "block";
        emptyState.style.display = "none";
        uploadMessage.textContent = "Image added to the hoodie.";
        uploadMessage.style.color = "#067647";
        markAsChanged();
    });
    reader.readAsDataURL(file);
}

function getProjectData() {
    return {
        name: projectName.value.trim() || "Untitled Project",
        view: currentView,
        color: hoodieColor.value,
        imageData,
        controls: {
            size: controls.size.value,
            x: controls.x.value,
            y: controls.y.value,
            rotation: controls.rotation.value,
            opacity: controls.opacity.value
        },
        savedAt: new Date().toLocaleString()
    };
}

function saveProject() {
    const project = getProjectData();
    localStorage.setItem("ghostModelStudioProject", JSON.stringify(project));
    saveStatus.textContent = "Project saved";
    showSavedProject(project);
}

function showSavedProject(project) {
    savedProjectCard.classList.remove("empty-card");
    savedProjectCard.replaceChildren();
    const name = document.createElement("strong");
    name.textContent = project.name;
    const savedAt = document.createElement("span");
    savedAt.textContent = `Saved ${project.savedAt}`;
    savedProjectCard.append(name, savedAt);
}

function loadSavedProject() {
    const saved = localStorage.getItem("ghostModelStudioProject");
    if (!saved) {
        updateHoodieColor();
        saveStatus.textContent = "New project";
        return;
    }

    try {
        const project = JSON.parse(saved);
        projectName.value = project.name === "Untitled Project" ? "" : project.name;
        hoodieColor.value = project.color;
        imageData = project.imageData || "";

        Object.entries(project.controls).forEach(([key, value]) => {
            controls[key].value = value;
        });

        if (imageData) {
            designImage.src = imageData;
            designImage.style.display = "block";
            emptyState.style.display = "none";
        }

        setView(project.view || "front");
        updateProjectName();
        updateHoodieColor();
        updateDesign();
        showSavedProject(project);
        saveStatus.textContent = "Saved project loaded";
    } catch (error) {
        localStorage.removeItem("ghostModelStudioProject");
        saveStatus.textContent = "New project";
    }
}

function clearProject() {
    projectName.value = "";
    hoodieColor.value = "#1e293b";
    designUpload.value = "";
    imageData = "";
    designImage.removeAttribute("src");
    designImage.style.display = "none";
    emptyState.style.display = "block";
    uploadMessage.textContent = "";

    controls.size.value = 45;
    controls.x.value = 0;
    controls.y.value = 0;
    controls.rotation.value = 0;
    controls.opacity.value = 100;

    setView("front");
    updateProjectName();
    updateHoodieColor();
    updateDesign();
    saveStatus.textContent = "New project";
}

projectName.addEventListener("input", updateProjectName);
hoodieColor.addEventListener("change", updateHoodieColor);
designUpload.addEventListener("change", handleImageUpload);
Object.values(controls).forEach((control) => control.addEventListener("input", updateDesign));

document.querySelectorAll(".view-button").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelector("#saveProject").addEventListener("click", saveProject);
document.querySelector("#clearProject").addEventListener("click", clearProject);

loadSavedProject();
updateDesign();

