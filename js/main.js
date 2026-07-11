document.addEventListener('DOMContentLoaded', () => {
    // Input elements
    const inputs = {
        name: document.getElementById('tenant-name'),
        date: document.getElementById('receipt-date'),
        rent: document.getElementById('rent-amount'),
        waterPrev: document.getElementById('water-prev'),
        waterPres: document.getElementById('water-pres'),
        waterRate: document.getElementById('water-rate'),
        motorToggle: document.getElementById('toggle-motor'),
        motorAmount: document.getElementById('motor-amount'),
        maintenanceToggle: document.getElementById('toggle-maintenance'),
        maintenanceAmount: document.getElementById('maintenance-amount')
    };

    // Receipt elements
    const receipt = {
        name: document.getElementById('r-name'),
        date: document.getElementById('r-date'),
        rentVal: document.getElementById('r-rent-val'),
        wPres: document.getElementById('r-w-pres'),
        wPrev: document.getElementById('r-w-prev'),
        wDiff: document.getElementById('r-w-diff'),
        wRate: document.getElementById('r-w-rate'),
        waterVal: document.getElementById('r-water-val'),
        rowMotor: document.getElementById('r-row-motor'),
        motorVal: document.getElementById('r-motor-val'),
        rowMaintenance: document.getElementById('r-row-maintenance'),
        maintenanceVal: document.getElementById('r-maintenance-val'),
        totalVal: document.getElementById('r-total-val')
    };

    // Groups to hide/show
    const motorGroup = document.getElementById('motor-input-group');
    const maintenanceGroup = document.getElementById('maintenance-input-group');

    // Set default date to today
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    inputs.date.value = `${yyyy}-${mm}-${dd}`;
    
    // Formatting function
    const formatNumber = (num) => {
        if (isNaN(num) || num === null) return "0";
        return Number(num).toLocaleString('en-IN');
    };

    const formatDateForReceipt = (dateString) => {
        if (!dateString) return "";
        const d = new Date(dateString);
        if (isNaN(d.getTime())) return ""; // Handle Invalid Date
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear()).slice(-2); // get last 2 digits
        return `${day}/${month}/${year}`;
    };

    // Calculate and update receipt
    const updateReceipt = () => {
        // Handle Motor toggle
        if (inputs.motorToggle.checked) {
            motorGroup.classList.remove('hidden');
            receipt.rowMotor.style.display = 'flex';
        } else {
            motorGroup.classList.add('hidden');
            receipt.rowMotor.style.display = 'none';
        }

        // Handle Maintenance toggle
        if (inputs.maintenanceToggle.checked) {
            maintenanceGroup.classList.remove('hidden');
            receipt.rowMaintenance.style.display = 'flex';
        } else {
            maintenanceGroup.classList.add('hidden');
            receipt.rowMaintenance.style.display = 'none';
        }

        // Get values
        const name = inputs.name.value.trim();
        const date = inputs.date.value;
        const rent = parseFloat(inputs.rent.value) || 0;
        const prevW = parseInt(inputs.waterPrev.value) || 0;
        const presW = parseInt(inputs.waterPres.value) || 0;
        const rateW = parseFloat(inputs.waterRate.value) || 0;
        
        let motor = 0;
        if (inputs.motorToggle.checked) {
            motor = parseFloat(inputs.motorAmount.value) || 0;
        }

        let maintenance = 0;
        if (inputs.maintenanceToggle.checked) {
            maintenance = parseFloat(inputs.maintenanceAmount.value) || 0;
        }

        // Calculations
        const wDiff = Math.max(0, presW - prevW) || 0;
        const waterBill = Math.round(wDiff * rateW) || 0;
        const total = (rent + waterBill + motor + maintenance) || 0;

        // Update DOM
        receipt.name.textContent = name || "Name";
        receipt.date.textContent = `Date: ${formatDateForReceipt(date)}`;
        
        receipt.rentVal.textContent = formatNumber(rent);
        
        receipt.wPres.textContent = presW;
        receipt.wPrev.textContent = prevW;
        receipt.wDiff.textContent = formatNumber(wDiff);
        receipt.wRate.textContent = rateW;
        receipt.waterVal.textContent = formatNumber(waterBill);

        receipt.motorVal.textContent = formatNumber(motor);
        receipt.maintenanceVal.textContent = formatNumber(maintenance);

        receipt.totalVal.textContent = formatNumber(total);
    };

    // Add event listeners to all inputs
    Object.values(inputs).forEach(input => {
        if (input.type === 'checkbox') {
            input.addEventListener('change', updateReceipt);
        } else {
            input.addEventListener('input', updateReceipt);
        }
    });

    // Initial render
    updateReceipt();

    // Download functionality
    const downloadBtn = document.getElementById('download-btn');
    const receiptBox = document.getElementById('receipt');

    downloadBtn.addEventListener('click', () => {
        downloadBtn.textContent = "Generating...";
        downloadBtn.disabled = true;

        html2canvas(receiptBox, {
            scale: 2, // Higher resolution
            backgroundColor: "#ffffff",
            logging: false
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = `Receipt_${inputs.name.value.trim() || 'Tenant'}_${inputs.date.value}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
            
            downloadBtn.textContent = "Download Receipt";
            downloadBtn.disabled = false;
        }).catch(err => {
            console.error("Error generating image:", err);
            alert("Failed to generate receipt image.");
            downloadBtn.textContent = "Download Receipt";
            downloadBtn.disabled = false;
        });
    });
});
