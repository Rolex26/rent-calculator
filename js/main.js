document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY_SUGGESTIONS = 'rent_calc_custom_charge_names_v1';
    const DEFAULT_SUGGESTIONS = [
        'Balance',
        'Cleaning',
        'Electricity',
        'Repairs',
        'Parking',
        'Water Tanker',
        'Garbage',
        'Advance'
    ];

    const form = document.getElementById('rent-form');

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
        extraRows: document.getElementById('r-extra-rows'),
        totalVal: document.getElementById('r-total-val')
    };

    // Toggle groups and dynamic extra-charges containers
    const motorGroup = document.getElementById('motor-input-group');
    const maintenanceGroup = document.getElementById('maintenance-input-group');
    const addChargeBtn = document.getElementById('add-charge-btn');
    const quickChargeChips = document.querySelectorAll('.quick-chip');
    const extraChargesList = document.getElementById('extra-charges-list');
    const chargeSuggestionsList = document.getElementById('charge-name-suggestions');

    /**
     * Parses a numeric input safely, returning a finite number or fallback.
     * @param {string|number} value
     * @param {number} fallback
     * @returns {number}
     */
    const parseFiniteNumber = (value, fallback = 0) => {
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    };

    /**
     * Parses an integer input safely, returning a finite integer or fallback.
     * @param {string|number} value
     * @param {number} fallback
     * @returns {number}
     */
    const parseFiniteInt = (value, fallback = 0) => {
        const parsed = parseInt(value, 10);
        return Number.isFinite(parsed) ? parsed : fallback;
    };

    /**
     * Rounds currency values to 2 decimal places to prevent floating-point drift.
     * @param {number} value
     * @returns {number}
     */
    const roundCurrency = (value) => {
        if (!Number.isFinite(value)) return 0;
        return Math.round((value + Number.EPSILON) * 100) / 100;
    };

    /**
     * Formats numbers using Indian locale grouping.
     * @param {number} num
     * @returns {string}
     */
    const formatNumber = (num) => {
        if (!Number.isFinite(num) || num === null) return '0';
        const normalized = roundCurrency(num) === 0 ? 0 : roundCurrency(num);
        return normalized.toLocaleString('en-IN', { maximumFractionDigits: 2 });
    };

    /**
     * Formats YYYY-MM-DD strings into DD/MM/YY without UTC timezone shifts.
     * @param {string} dateString
     * @returns {string}
     */
    const formatDateForReceipt = (dateString) => {
        if (!dateString) return '';
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
        if (match) {
            return `${match[3]}/${match[2]}/${match[1].slice(-2)}`;
        }
        const d = new Date(dateString);
        if (Number.isNaN(d.getTime())) return '';
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear()).slice(-2);
        return `${day}/${month}/${year}`;
    };

    /**
     * Normalizes typed charge names so receipt rows consistently end with " -".
     * @param {string} rawName
     * @returns {string}
     */
    const formatReceiptChargeLabel = (rawName) => {
        const cleaned = rawName.trim().replace(/[\s\-–:]+$/, '');
        return `${cleaned || 'Other'} -`;
    };

    /**
     * Sets default date input to today's local date.
     */
    const setDefaultTodayDate = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        inputs.date.value = `${yyyy}-${mm}-${dd}`;
    };

    /**
     * Loads saved custom charge suggestions from localStorage safely.
     * @returns {string[]}
     */
    const loadSavedSuggestions = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_SUGGESTIONS);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed)
                ? parsed.filter((item) => typeof item === 'string' && item.trim() !== '')
                : [];
        } catch {
            return [];
        }
    };

    /**
     * Populates the charge name datalist with defaults plus previously used custom names.
     */
    const syncSuggestionDatalist = () => {
        if (!chargeSuggestionsList) return;
        const seen = new Set();
        const combined = [...DEFAULT_SUGGESTIONS, ...loadSavedSuggestions()];
        const fragment = document.createDocumentFragment();

        combined.forEach((label) => {
            const trimmed = label.trim();
            const key = trimmed.toLowerCase();
            if (!trimmed || seen.has(key)) return;
            seen.add(key);

            const option = document.createElement('option');
            option.value = trimmed;
            fragment.appendChild(option);
        });

        chargeSuggestionsList.replaceChildren(fragment);
    };

    /**
     * Saves a newly typed charge name to localStorage suggestions for future reuse.
     * @param {string} rawName
     */
    const saveCustomSuggestion = (rawName) => {
        const cleaned = rawName.trim().replace(/[\s\-–:]+$/, '');
        if (!cleaned) return;

        const defaultSet = new Set(DEFAULT_SUGGESTIONS.map((item) => item.toLowerCase()));
        if (defaultSet.has(cleaned.toLowerCase())) return;

        try {
            const existing = loadSavedSuggestions();
            const exists = existing.some((item) => item.toLowerCase() === cleaned.toLowerCase());
            if (exists) return;

            const updated = [cleaned, ...existing].slice(0, 20);
            localStorage.setItem(STORAGE_KEY_SUGGESTIONS, JSON.stringify(updated));
            syncSuggestionDatalist();
        } catch {
            // Ignore storage errors (e.g., private browsing or quota limits)
        }
    };

    /**
     * Sets or clears inline validation error state on a form field.
     * @param {HTMLInputElement} inputEl
     * @param {HTMLElement} errorEl
     * @param {string} message
     */
    const setFieldError = (inputEl, errorEl, message) => {
        if (message) {
            inputEl.classList.add('input-invalid');
            inputEl.setAttribute('aria-invalid', 'true');
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        } else {
            inputEl.classList.remove('input-invalid');
            inputEl.removeAttribute('aria-invalid');
            errorEl.textContent = '';
            errorEl.classList.add('hidden');
        }
    };

    /**
     * Handles toggleable fixed charges (Motor, Maintenance) consistently.
     * @param {HTMLInputElement} toggleEl
     * @param {HTMLElement} groupEl
     * @param {HTMLElement} rowEl
     * @param {HTMLInputElement} amountInputEl
     * @param {HTMLElement} valueEl
     * @returns {number}
     */
    const applyToggleCharge = (toggleEl, groupEl, rowEl, amountInputEl, valueEl) => {
        const isActive = toggleEl.checked;
        groupEl.classList.toggle('hidden', !isActive);
        rowEl.style.display = isActive ? 'flex' : 'none';

        const amount = isActive ? parseFiniteNumber(amountInputEl.value, 0) : 0;
        valueEl.textContent = formatNumber(amount);
        return amount;
    };

    /**
     * Creates and appends an extra charge input row in the form.
     * @param {{ name?: string, amount?: string, focusTarget?: 'name' | 'amount' }} options
     */
    const createExtraChargeRow = ({ name = '', amount = '', focusTarget = 'name' } = {}) => {
        const row = document.createElement('div');
        row.className = 'extra-charge-row';

        const nameWrap = document.createElement('div');
        nameWrap.className = 'extra-charge-name-wrap';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'extra-charge-name';
        nameInput.maxLength = 50;
        nameInput.setAttribute('list', 'charge-name-suggestions');
        nameInput.placeholder = 'Charge name (e.g. Balance, Cleaning)';
        nameInput.setAttribute('aria-label', 'Extra charge name');
        nameInput.value = name;

        const nameError = document.createElement('span');
        nameError.className = 'row-error hidden';
        nameError.setAttribute('role', 'alert');

        nameWrap.appendChild(nameInput);
        nameWrap.appendChild(nameError);

        const amountWrap = document.createElement('div');
        amountWrap.className = 'extra-charge-amount-wrap';

        const amountInput = document.createElement('input');
        amountInput.type = 'number';
        amountInput.className = 'extra-charge-amount';
        amountInput.step = 'any';
        amountInput.placeholder = 'Amount (Rs)';
        amountInput.setAttribute('aria-label', 'Extra charge amount');
        amountInput.value = amount;

        const amountError = document.createElement('span');
        amountError.className = 'row-error hidden';
        amountError.setAttribute('role', 'alert');

        amountWrap.appendChild(amountInput);
        amountWrap.appendChild(amountError);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-charge-btn';
        removeBtn.title = 'Remove charge';
        removeBtn.setAttribute('aria-label', 'Remove extra charge');
        removeBtn.textContent = '×';

        nameInput.addEventListener('input', updateReceipt);
        nameInput.addEventListener('blur', () => saveCustomSuggestion(nameInput.value));
        amountInput.addEventListener('input', updateReceipt);
        removeBtn.addEventListener('click', () => {
            row.remove();
            updateReceipt();
        });

        row.appendChild(nameWrap);
        row.appendChild(amountWrap);
        row.appendChild(removeBtn);
        extraChargesList.appendChild(row);

        if (focusTarget === 'amount') {
            amountInput.focus();
        } else {
            nameInput.focus();
        }

        updateReceipt();
    };

    /**
     * Collects, validates, and returns active custom extra charges from the form.
     * @returns {{ label: string, amount: number }[]}
     */
    const collectExtraCharges = () => {
        const rows = extraChargesList.querySelectorAll('.extra-charge-row');
        const activeCharges = [];

        rows.forEach((row) => {
            const nameInput = row.querySelector('.extra-charge-name');
            const amountInput = row.querySelector('.extra-charge-amount');
            const nameError = row.querySelector('.extra-charge-name-wrap .row-error');
            const amountError = row.querySelector('.extra-charge-amount-wrap .row-error');

            const rawName = nameInput.value.trim();
            const rawAmount = amountInput.value.trim();
            const hasBadNumber = amountInput.validity && amountInput.validity.badInput;

            let amount = 0;
            let amountErrMsg = '';
            let nameErrMsg = '';

            if (hasBadNumber) {
                amountErrMsg = 'Enter a valid number';
            } else if (rawAmount !== '') {
                const parsed = Number(rawAmount);
                if (!Number.isFinite(parsed)) {
                    amountErrMsg = 'Enter a finite amount';
                } else {
                    amount = roundCurrency(parsed);
                }
            }

            if (rawName === '' && amount !== 0) {
                nameErrMsg = 'Enter a charge name';
            }

            setFieldError(nameInput, nameError, nameErrMsg);
            setFieldError(amountInput, amountError, amountErrMsg);

            const hasAnyEntry = rawName !== '' || (rawAmount !== '' && !hasBadNumber);
            if (hasAnyEntry) {
                activeCharges.push({
                    label: formatReceiptChargeLabel(rawName),
                    amount
                });
            }
        });

        return activeCharges;
    };

    /**
     * Renders dynamic extra charge rows inside the receipt preview.
     * @param {{ label: string, amount: number }[]} charges
     */
    const renderExtraReceiptRows = (charges) => {
        const fragment = document.createDocumentFragment();

        charges.forEach((charge) => {
            const row = document.createElement('div');
            row.className = 'receipt-row r-extra-row';

            const labelEl = document.createElement('div');
            labelEl.className = 'r-label';
            labelEl.textContent = charge.label;

            const valueEl = document.createElement('div');
            valueEl.className = 'r-value';
            valueEl.textContent = formatNumber(charge.amount);

            row.appendChild(labelEl);
            row.appendChild(valueEl);
            fragment.appendChild(row);
        });

        receipt.extraRows.replaceChildren(fragment);
    };

    /**
     * Recalculates all charges and updates the live receipt preview.
     */
    function updateReceipt() {
        const name = inputs.name.value.trim();
        const date = inputs.date.value;
        const rent = parseFiniteNumber(inputs.rent.value, 0);
        const prevW = parseFiniteInt(inputs.waterPrev.value, 0);
        const presW = parseFiniteInt(inputs.waterPres.value, 0);
        const rateW = parseFiniteNumber(inputs.waterRate.value, 0);

        const motor = applyToggleCharge(
            inputs.motorToggle,
            motorGroup,
            receipt.rowMotor,
            inputs.motorAmount,
            receipt.motorVal
        );

        const maintenance = applyToggleCharge(
            inputs.maintenanceToggle,
            maintenanceGroup,
            receipt.rowMaintenance,
            inputs.maintenanceAmount,
            receipt.maintenanceVal
        );

        const extraCharges = collectExtraCharges();
        renderExtraReceiptRows(extraCharges);
        const extraTotal = extraCharges.reduce((sum, item) => sum + item.amount, 0);

        const wDiff = Math.max(0, presW - prevW);
        const waterBill = Math.round(wDiff * rateW) || 0;
        const total = roundCurrency(rent + waterBill + motor + maintenance + extraTotal);

        receipt.name.textContent = name || 'Name';
        receipt.date.textContent = `Date: ${formatDateForReceipt(date)}`;
        receipt.rentVal.textContent = formatNumber(rent);

        receipt.wPres.textContent = String(presW);
        receipt.wPrev.textContent = String(prevW);
        receipt.wDiff.textContent = formatNumber(wDiff);
        receipt.wRate.textContent = String(rateW);
        receipt.waterVal.textContent = formatNumber(waterBill);

        receipt.totalVal.textContent = formatNumber(total);
    }

    // Prevent accidental Enter-key form submission from wiping custom charges
    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
        });
    }

    // Bind static input listeners
    Object.values(inputs).forEach((input) => {
        if (!input) return;
        const eventName = input.type === 'checkbox' ? 'change' : 'input';
        input.addEventListener(eventName, updateReceipt);
    });

    // Add blank custom charge row
    if (addChargeBtn) {
        addChargeBtn.addEventListener('click', () => {
            createExtraChargeRow({ focusTarget: 'name' });
        });
    }

    // Quick-add preset chips (reuses trailing empty row if present)
    quickChargeChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const presetName = chip.dataset.chargeName || '';
            const rows = extraChargesList.querySelectorAll('.extra-charge-row');
            const lastRow = rows[rows.length - 1];

            if (lastRow) {
                const lastNameInput = lastRow.querySelector('.extra-charge-name');
                const lastAmountInput = lastRow.querySelector('.extra-charge-amount');
                if (lastNameInput.value.trim() === '' && lastAmountInput.value.trim() === '') {
                    lastNameInput.value = presetName;
                    lastAmountInput.focus();
                    updateReceipt();
                    return;
                }
            }

            createExtraChargeRow({ name: presetName, focusTarget: 'amount' });
        });
    });

    // Initialize defaults and render
    setDefaultTodayDate();
    syncSuggestionDatalist();
    updateReceipt();

    // Download receipt image
    const downloadBtn = document.getElementById('download-btn');
    const receiptBox = document.getElementById('receipt');

    downloadBtn.addEventListener('click', () => {
        if (typeof html2canvas !== 'function') {
            alert('Receipt image generator could not load. Please check your internet connection and reload.');
            return;
        }

        downloadBtn.textContent = 'Generating...';
        downloadBtn.disabled = true;

        html2canvas(receiptBox, {
            scale: 2,
            backgroundColor: '#ffffff',
            logging: false
        })
            .then((canvas) => {
                const rawTenant = inputs.name.value.trim() || 'Tenant';
                const safeTenant = rawTenant.replace(/[\\/:*?"<>|]+/g, '_');
                const safeDate = (inputs.date.value || 'receipt').replace(/[\\/:*?"<>|]+/g, '-');

                const link = document.createElement('a');
                link.download = `Receipt_${safeTenant}_${safeDate}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            })
            .catch((err) => {
                console.error('Error generating image:', err);
                alert('Failed to generate receipt image.');
            })
            .finally(() => {
                downloadBtn.textContent = 'Download Receipt';
                downloadBtn.disabled = false;
            });
    });
});
