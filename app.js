const frontFile = document.getElementById("frontFile");
const backFile = document.getElementById("backFile");
const frontPreview = document.getElementById("frontPreview");
const backPreview = document.getElementById("backPreview");
const generateBtn = document.getElementById("generateBtn");
const printBtn = document.getElementById("printBtn");
const savePdfBtn = document.getElementById("savePdfBtn");
const paperSize = document.getElementById("paperSize");
const singlePageSheet = document.getElementById("singlePageSheet");
const autoDetectBtn =
    document.getElementById("autoDetectBtn");

let frontManager = null;
let backManager = null;

class EasyBoxCrop {
    constructor(fileInput, wrapperId, canvasId, imgId) {
        this.fileInput = fileInput;
        this.wrapper = document.getElementById(wrapperId);
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext("2d");
        this.img = document.getElementById(imgId);
        
        // Define default box (x, y, width, height) to match ID proportions
        // 85.6mm x 54mm is the standard ID size
        this.box = {
    x: 50,
    y: 50,
    w: 247,
    h: 160
};
        this.dragMode = null; 
        this.dragOffset = { x: 0, y: 0 };

        this.fileInput.addEventListener("change", (e) => this.handleFile(e));
        this.initEvents();
    }

    handleFile(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            this.img.src = event.target.result;
            this.img.onload = () => {
    this.setupCanvas();
    // this.autoDetect();
};
        };
        reader.readAsDataURL(file);
    }

    setupCanvas() {
        const displayWidth = Math.min(this.wrapper.parentElement.clientWidth - 30, 600);
        const scale = displayWidth / this.img.naturalWidth;
        this.canvas.width = displayWidth;
        this.canvas.height = this.img.naturalHeight * scale;
        this.wrapper.style.display = "block";
        this.draw();
    }

    draw() {
this.box.x = Math.max(
        0,
        Math.min(
            this.box.x,
            this.canvas.width - this.box.w
        )
    );

    this.box.y = Math.max(
        0,
        Math.min(
            this.box.y,
            this.canvas.height - this.box.h
        )
    );

    this.ctx.clearRect(
        0,
        0,
        this.canvas.width,
        this.canvas.height
    );
        this.ctx.drawImage(this.img, 0, 0, this.canvas.width, this.canvas.height);
// Dark overlay
this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
this.ctx.fillRect(
    0,
    0,
    this.canvas.width,
    this.canvas.height
);

// Clear crop area
this.ctx.save();

this.ctx.beginPath();
this.ctx.rect(
    this.box.x,
    this.box.y,
    this.box.w,
    this.box.h
);

this.ctx.clip();

this.ctx.drawImage(
    this.img,
    0,
    0,
    this.canvas.width,
    this.canvas.height
);

this.ctx.restore();

        // Draw main box
       this.ctx.strokeStyle = "#2563eb";
this.ctx.lineWidth = 4;
this.ctx.strokeRect(
    this.box.x,
    this.box.y,
    this.box.w,
    this.box.h
);

        // Draw drag handles
       this.ctx.fillStyle = "#16a34a";
this.ctx.fillRect(
    this.box.x + this.box.w - 10,
    this.box.y + this.box.h - 10,
    20,
    20
);
    }

    initEvents() {
this.canvas.addEventListener("dblclick", (e) => {

    const rect = this.canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.box = {
        x: x - 247 / 2,
        y: y - 160 / 2,
        w: 247,
        h: 160
    };

    this.draw();
});
this.canvas.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];

    this.canvas.dispatchEvent(
        new MouseEvent("mousedown", {
            clientX: touch.clientX,
            clientY: touch.clientY
        })
    );

    e.preventDefault();
});
    this.canvas.addEventListener("mousedown", (e) => {

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Green resize handle
        if (
            Math.hypot(
                x - (this.box.x + this.box.w),
                y - (this.box.y + this.box.h)
            ) < 25
        ) {
            this.dragMode = "resize";
        }

        // Inside blue box = move
        else if (
            x > this.box.x &&
            x < this.box.x + this.box.w &&
            y > this.box.y &&
            y < this.box.y + this.box.h
        ) {
            this.dragMode = "move";

            this.dragOffset = {
                x: x - this.box.x,
                y: y - this.box.y
            };
        }

        // Outside blue box = create new standard box
        // Outside blue box = draw new box
else {

    this.dragMode = "draw";

    this.startX = x;
    this.startY = y;

    this.box = {
        x: x,
        y: y,
        w: 0,
        h: 0
    };
}

        this.draw();
    });
this.canvas.addEventListener("touchmove", (e) => {
    const touch = e.touches[0];

    window.dispatchEvent(
        new MouseEvent("mousemove", {
            clientX: touch.clientX,
            clientY: touch.clientY
        })
    );

    e.preventDefault();
});

    window.addEventListener("mousemove", (e) => {

        if (!this.dragMode) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (this.dragMode === "move") {

    this.box.x = x - this.dragOffset.x;
    this.box.y = y - this.dragOffset.y;

}
else if (this.dragMode === "resize") {

    this.box.w = Math.max(50, x - this.box.x);
this.box.h = this.box.w / 1.585;

}
else if (this.dragMode === "draw") {

    this.box.x = Math.min(this.startX, x);
    this.box.y = Math.min(this.startY, y);

    const w = Math.abs(x - this.startX);

this.box.w = w;
this.box.h = w / 1.585;

}

        this.draw();
    });
window.addEventListener("touchend", () => {
    this.dragMode = null;
});
window.addEventListener("keydown", (e) => {

    if (e.key === "ArrowLeft") this.box.x--;

    if (e.key === "ArrowRight") this.box.x++;

    if (e.key === "ArrowUp") this.box.y--;

    if (e.key === "ArrowDown") this.box.y++;

    this.draw();
});
    window.addEventListener("mouseup", () => {
        this.dragMode = null;
    });
}
autoDetect() {

console.log("autoDetect running");
    const temp = document.createElement("canvas");
    temp.width = this.img.naturalWidth;
    temp.height = this.img.naturalHeight;

    const ctx = temp.getContext("2d");
    ctx.drawImage(this.img, 0, 0);

    const data = ctx.getImageData(
        0,
        0,
        temp.width,
        temp.height
    ).data;

const marginX = temp.width * 0.10;
    const marginY = temp.height * 0.10;

    let minX = temp.width;
    let minY = temp.height;
    let maxX = 0;
    let maxY = 0;

    const threshold = 120;

    for (let y = marginY; y < temp.height - marginY; y++) {
    for (let x = marginX; x < temp.width - marginX; x++) {

            const i = (y * temp.width + x) * 4;

            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const avg = (r + g + b) / 3;
if (
    avg < threshold &&
    x > temp.width * 0.15 &&
    x < temp.width * 0.85 &&
    y > temp.height * 0.15 &&
    y < temp.height * 0.85
) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
}
    }
}
    const scale = this.canvas.width / this.img.naturalWidth;

console.log(minX, minY, maxX, maxY);

if (maxX <= minX || maxY <= minY) {
    this.draw();
    return;
}

this.box = {
    x: minX * scale,
    y: minY * scale,
    w: (maxX - minX) * scale,
    h: (maxY - minY) * scale
};

this.draw();
}
    getCropResult() {
        const scale = this.img.naturalWidth / this.canvas.width;
        const cropCanvas = document.createElement("canvas");
        cropCanvas.width = this.box.w * scale;
        cropCanvas.height = this.box.h * scale;
        cropCanvas.getContext("2d").drawImage(this.img, 
            this.box.x * scale, this.box.y * scale, this.box.w * scale, this.box.h * scale, 
            0, 0, cropCanvas.width, cropCanvas.height);
        return { dataUrl: cropCanvas.toDataURL("image/jpeg", 0.95) };
    }
}

frontManager = new EasyBoxCrop(frontFile, "frontWrapper", "frontCanvas", "frontRaw");
backManager = new EasyBoxCrop(backFile, "backWrapper", "backCanvas", "backRaw");

generateBtn.addEventListener("click", () => {
    frontPreview.src = frontManager.getCropResult().dataUrl;
    backPreview.src = backManager.getCropResult().dataUrl;
});
autoDetectBtn.addEventListener("click", () => {

    if (frontManager.img.src)
        frontManager.autoDetect();

    if (backManager.img.src)
        backManager.autoDetect();
});

paperSize.addEventListener("change", () => singlePageSheet.className = "print-sheet size-" + paperSize.value);
printBtn.addEventListener("click", () => window.print());
savePdfBtn.addEventListener("click", () => window.print());
