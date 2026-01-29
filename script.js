document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const qrText = document.getElementById('qrText');
    const themeColor = document.getElementById('themeColor');
    const frameBtns = document.querySelectorAll('.frame-opt');
    const frameTextGroup = document.getElementById('frameTextGroup');
    const frameTextInput = document.getElementById('frameText');
    const logoInput = document.getElementById('logoInput');
    const fileNameDisplay = document.getElementById('fileName');

    // Actions
    const btnGenerate = document.getElementById('btnGenerate');
    const btnDownload = document.getElementById('btnDownload');
    const canvasContainer = document.getElementById('canvasContainer');

    // State
    let currentFrame = 'none';
    let currentLogo = null;
    let qrCode = null;

    // --- 1. Init QR Library ---
    qrCode = new QRCodeStyling({
        width: 300,
        height: 300,
        type: "canvas",
        data: "https://example.com",
        image: "",
        dotsOptions: { color: "#1e3a8a", type: "rounded" },
        backgroundOptions: { color: "#ffffff" },
        imageOptions: { crossOrigin: "anonymous", margin: 10 }
    });

    // --- 2. Theme Customization ---
    themeColor.addEventListener('input', (e) => {
        const color = e.target.value;
        // Update CSS Variable for UI
        document.documentElement.style.setProperty('--primary', color);
        // Calculate a light version for hover states
        document.documentElement.style.setProperty('--primary-light', hexToRgba(color, 0.1));
    });

    function hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    // --- 3. Frame Selection ---
    frameBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            frameBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFrame = btn.dataset.frame;

            if (currentFrame === 'none') {
                frameTextGroup.classList.add('hidden');
            } else {
                frameTextGroup.classList.remove('hidden');
            }
        });
    });

    // --- 4. Logo Upload ---
    logoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            fileNameDisplay.innerText = file.name;
            const reader = new FileReader();
            reader.onload = () => {
                currentLogo = reader.result;
            };
            reader.readAsDataURL(file);
        } else {
            fileNameDisplay.innerText = "";
            currentLogo = null;
        }
    });

    // --- 5. Generate Logic ---
    btnGenerate.addEventListener('click', generateQR);

    async function generateQR() {
        const text = qrText.value.trim();
        const primaryColor = themeColor.value;

        if (!text) return;

        // Update QR Config
        qrCode.update({
            data: text,
            dotsOptions: { color: primaryColor },
            image: currentLogo || ""
        });

        // clear container
        canvasContainer.innerHTML = '';

        // Generate Temp Canvas
        const tempDiv = document.createElement('div');
        qrCode.append(tempDiv);

        // Wait for render
        setTimeout(() => {
            const rawCanvas = tempDiv.querySelector('canvas');
            if (rawCanvas) {
                const finalCanvas = compositeFrame(rawCanvas, primaryColor);
                canvasContainer.appendChild(finalCanvas);
                btnDownload.disabled = false;
            }
        }, 100);
    }

    // --- 6. Frame Compositing ---
    function compositeFrame(qrCanvas, color) {
        if (currentFrame === 'none') return qrCanvas;

        const size = qrCanvas.width; // 300 usually
        const padding = 20;
        const textHeight = 60;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Calculate new dimensions
        let cw = size + padding * 2;
        let ch = size + padding * 2 + textHeight; // text space

        canvas.width = cw;
        canvas.height = ch;

        // Background White
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cw, ch);

        // Frame Border config
        ctx.strokeStyle = color;
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';

        // Draw Border Rect
        // Depending on type, we adjust where the border goes
        // Standard full border
        ctx.strokeRect(5, 5, cw - 10, ch - 10);

        // Draw Text Background
        ctx.fillStyle = color;

        const text = (frameTextInput.value || "SCAN ME").toUpperCase();
        ctx.font = "bold 24px sans-serif";
        ctx.textAlign = "center";

        if (currentFrame === 'scanme-bottom') {
            // Text at bottom
            ctx.fillRect(5, ch - textHeight - 5, cw - 10, textHeight);

            // Draw QR
            ctx.drawImage(qrCanvas, padding, padding);

            // Text
            ctx.fillStyle = "#ffffff";
            ctx.fillText(text, cw / 2, ch - 20); // rough vertical center of text block
        }
        else if (currentFrame === 'scanme-top') {
            // Text at top
            ctx.fillRect(5, 5, cw - 10, textHeight);

            // Draw QR
            ctx.drawImage(qrCanvas, padding, textHeight + padding);

            // Text
            ctx.fillStyle = "#ffffff";
            ctx.fillText(text, cw / 2, 45);
        }

        return canvas;
    }

    // --- 7. Download ---
    btnDownload.addEventListener('click', () => {
        const canvas = canvasContainer.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = `QR-${Date.now()}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
        }
    });

    // Init with default generate
    setTimeout(generateQR, 500);
});
