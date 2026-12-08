// DOM Elements
const progress = document.getElementById('progress');
const circles = document.querySelectorAll('.circle');
const stepLabels = document.querySelectorAll('.step-label');
const formSections = document.querySelectorAll('.form-section');

// Modal Elements
const modals = document.querySelectorAll('.modal');
const helpIcons = document.querySelectorAll('.help-icon');
const closeButtons = document.querySelectorAll('.close-modal');

// Welcome Section
const startBtn = document.getElementById('start-btn');

// Cat Info Section
const catForm = document.getElementById('cat-form');
const catPrevBtn = document.getElementById('cat-prev-btn');
const catNextBtn = document.getElementById('cat-next-btn');

// Food Info Section
const foodPrevBtn = document.getElementById('food-prev-btn');
const foodNextBtn = document.getElementById('food-next-btn');
const addDryFoodBtn = document.getElementById('add-dry-food-btn');
const addWetFoodBtn = document.getElementById('add-wet-food-btn');
const dryFoodContainer = document.getElementById('dry-food-container');
const wetFoodContainer = document.getElementById('wet-food-container');
const foodFormTemplate = document.getElementById('food-form-template');

// Results Section
const resultsPrevBtn = document.getElementById('results-prev-btn');
const printBtn = document.getElementById('print-btn');
const restartBtn = document.getElementById('restart-btn');
const resultsContent = document.getElementById('results-content');
const foodDistributionSlider = document.getElementById('food-distribution-slider');
const wetFoodPercentage = document.getElementById('wet-food-percentage');
const dryFoodPercentage = document.getElementById('dry-food-percentage');

// Global Variables
let currentActive = 1;
let dryFoodCount = 0;
let wetFoodCount = 0;
let catData = {};
let dryFoods = [];
let wetFoods = [];
let lastCalculatedResults = null; // Store the last calculated results

// ---------------------------------------------------------------------------
// Calculation core. Kept identical to the Android app (Cat Food Calculator
// 1.0.2, lib/utils/calculator.dart and lib/utils/food_analysis.dart).
// Change both together.
// ---------------------------------------------------------------------------

const LB_PER_KG = 2.20462;
const DEFAULT_WET_SHARE_PERCENT = 35;

// Highest energy factor used for an overweight cat: the top of FEDIAF's
// 52-75 range for indoor and/or neutered adults.
const OVERWEIGHT_MAX_ENERGY_FACTOR = 75;

// Daily energy need. cat: { weight (kg), targetWeight (kg, optional),
// neuteringStatus, weightStatus, activityLevel, ageCategory }
function explainDailyCalories(cat) {
    const neutered = cat.neuteringStatus === 'neutered';
    const hasTargetWeight = cat.targetWeight > 0 && cat.weightStatus !== 'ideal';
    const calculationWeightKg = hasTargetWeight ? cat.targetWeight : cat.weight;

    let energyFactor;
    let energyProfile;
    switch (cat.activityLevel) {
        case 'sleepy':
            energyFactor = neutered ? 52 : 75;
            energyProfile = neutered ? 'Low activity · neutered' : 'Low activity · intact';
            break;
        case 'outdoor':
            energyFactor = neutered ? 80 : 100;
            energyProfile = neutered ? 'Active outdoor · neutered' : 'Active outdoor · intact';
            break;
        default:
            energyFactor = neutered ? 63 : 95;
            energyProfile = neutered ? 'Active indoor · neutered' : 'Active indoor · intact';
    }

    // Overweight cats never use more than the top of the neutered/indoor
    // range, whatever activity profile was chosen.
    const overweightCapApplied = cat.weightStatus === 'overweight' &&
        energyFactor > OVERWEIGHT_MAX_ENERGY_FACTOR;
    if (overweightCapApplied) {
        energyFactor = OVERWEIGHT_MAX_ENERGY_FACTOR;
    }

    const ageMultiplier = cat.ageCategory === 'senior' ? 1.05 : 1.0;

    let bodyConditionMultiplier = 1.0;
    if (!hasTargetWeight) {
        if (cat.weightStatus === 'underweight') bodyConditionMultiplier = 1.1;
        if (cat.weightStatus === 'overweight') bodyConditionMultiplier = 0.9;
    }

    const baseCalories = Math.pow(calculationWeightKg, 0.67) * energyFactor;
    const dailyCalories = baseCalories * ageMultiplier * bodyConditionMultiplier;

    return {
        dailyCalories,
        baseCalories,
        energyFactor,
        energyProfile,
        ageMultiplier,
        bodyConditionMultiplier,
        calculationWeightKg,
        usedTargetWeight: hasTargetWeight,
        overweightCapApplied
    };
}

function calculateDailyCalories(cat) {
    return explainDailyCalories(cat).dailyCalories;
}

// Carbohydrates (NFE) implied by the label analysis, % as fed.
function impliedCarbs(food) {
    return 100 - (food.liquidPercent + food.proteinPercent + food.fatPercent +
        food.fibrePercent + food.ashPercent);
}

// Metabolizable energy of prepared cat food in kcal per 100 g as fed:
// the four-step predictive equation in FEDIAF 2025, Annex 7.2.2.2.
function fediafKcalPer100g(food) {
    const carbs = impliedCarbs(food);
    const dryMatter = 100 - food.liquidPercent;
    if (carbs < 0 || dryMatter <= 0) return 0;

    const grossEnergy = 5.7 * food.proteinPercent + 9.4 * food.fatPercent +
        4.1 * (carbs + food.fibrePercent);
    const fibreDryMatterPercent = food.fibrePercent * 100 / dryMatter;
    const energyDigestibility = 87.9 - 0.88 * fibreDryMatterPercent;
    const digestibleEnergy = grossEnergy * energyDigestibility / 100;
    const metabolizableEnergy = digestibleEnergy - 0.77 * food.proteinPercent;

    return metabolizableEnergy > 0 ? metabolizableEnergy : 0;
}

// Energy used for portions: the value printed on the packaging when given,
// otherwise the estimate from the analysis.
function resolvedKcalPer100g(food) {
    if (food.labelKcalPer100g > 0) return food.labelKcalPer100g;
    return fediafKcalPer100g(food);
}

// Returns null when the analysis is usable, otherwise a message for the user.
function validateFoodAnalysis(food) {
    const values = [food.liquidPercent, food.proteinPercent, food.fatPercent,
        food.fibrePercent, food.ashPercent];
    if (values.some(v => v < 0 || v > 100)) {
        return 'Each value must be between 0 and 100%.';
    }
    if (values.reduce((a, b) => a + b, 0) > 100.05) {
        return 'These percentages add up to more than 100%, which is not possible on one label. ' +
            'Double-check moisture, protein, fat, fibre, and ash.';
    }
    if (food.labelKcalPer100g > 700) {
        return 'That energy value seems unrealistically high for cat food (kcal per 100 g). Please double-check.';
    }
    if (resolvedKcalPer100g(food) <= 0) {
        return 'From these numbers the energy density would be zero or invalid. Please check the label.';
    }
    return null;
}

// Grams per day. Pass only the foods being fed; wetSharePercent is the share
// of calories from wet food and only matters when both are given.
function calculateFoodPortions(totalCalories, wetKcalPer100g, dryKcalPer100g, wetSharePercent) {
    const hasWet = wetKcalPer100g > 0;
    const hasDry = dryKcalPer100g > 0;
    let wetCalories = 0;
    let dryCalories = 0;
    if (hasWet && !hasDry) {
        wetCalories = totalCalories;
    } else if (!hasWet && hasDry) {
        dryCalories = totalCalories;
    } else if (hasWet && hasDry) {
        wetCalories = totalCalories * (wetSharePercent / 100);
        dryCalories = totalCalories - wetCalories;
    }
    return {
        wetCalories,
        dryCalories,
        wetGrams: hasWet ? wetCalories * 100 / wetKcalPer100g : 0,
        dryGrams: hasDry ? dryCalories * 100 / dryKcalPer100g : 0
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        explainDailyCalories, calculateDailyCalories, fediafKcalPer100g,
        resolvedKcalPer100g, validateFoodAnalysis, calculateFoodPortions
    };
}

// Example foods. Values come from the packaging or the manufacturer and must
// be checked against the current pack. `labelKcalPer100g` is the energy printed
// on the packaging; foods without a full analysis carry only that.
const predefinedDryFoods = [
    {
        name: "Purizon Adult Sterilised Grain-Free Chicken & Fish",
        liquidPercent: 10.0, proteinPercent: 46.0, fatPercent: 11.0, fibrePercent: 5.1, ashPercent: 8.9
    },
    {
        name: "Feringa Adult Cold-Pressed Chicken",
        liquidPercent: 10.0, proteinPercent: 57.8, fatPercent: 15.8, fibrePercent: 3.3, ashPercent: 8.3
    },
    // Listed without moisture or energy; moisture is the usual 10% assumed
    // for dry food.
    {
        name: "Whiskas 1+ Brokken met Rund",
        liquidPercent: 10.0, proteinPercent: 30.0, fatPercent: 11.5, fibrePercent: 1.9, ashPercent: 9.1
    },
    // States the energy but not the moisture, so it uses the printed energy only.
    { name: "Perfect Fit Adult 1+ rijk aan Kip", labelKcalPer100g: 386 }
];

const predefinedWetFoods = [
    {
        name: "Thrive Complete Adult Chicken Breast",
        liquidPercent: 80.0, proteinPercent: 16.0, fatPercent: 2.0, fibrePercent: 0.1, ashPercent: 1.5
    },
    {
        name: "Animonda Carny Beef & Chicken",
        liquidPercent: 79.0, proteinPercent: 11.5, fatPercent: 6.5, fibrePercent: 0.5, ashPercent: 1.8
    },
    {
        name: "Whiskas 1+ Classic Selectie in Saus",
        liquidPercent: 84.8, proteinPercent: 7.5, fatPercent: 4.0, fibrePercent: 0.35, ashPercent: 1.6,
        labelKcalPer100g: 71
    },
    {
        name: "Sheba Classics Paté met Kip",
        liquidPercent: 82.5, proteinPercent: 9.5, fatPercent: 5.0, fibrePercent: 0.3, ashPercent: 2.0,
        labelKcalPer100g: 83.5
    },
    {
        name: "AH Paté Zalm",
        liquidPercent: 83.0, proteinPercent: 8.5, fatPercent: 5.0, fibrePercent: 0.4, ashPercent: 2.5
    }
];

// Initialize the application
function init() {
    // Add initial food forms
    addDryFood();
    addWetFood();
    
    // Set up event listeners
    setupEventListeners();
    updateTargetWeightVisibility();
}

// Set up all event listeners
function setupEventListeners() {
    // Navigation buttons
    startBtn.addEventListener('click', () => goToStep(2));
    catPrevBtn.addEventListener('click', () => goToStep(1));
    catNextBtn.addEventListener('click', validateAndGoToFoodInfo);
    foodPrevBtn.addEventListener('click', () => goToStep(2));
    foodNextBtn.addEventListener('click', validateAndCalculateResults);
    resultsPrevBtn.addEventListener('click', () => goToStep(3));
    
    // Back links (mobile alternative to back buttons)
    document.getElementById('cat-prev-link').addEventListener('click', (e) => {
        e.preventDefault();
        goToStep(1);
    });
    document.getElementById('food-prev-link').addEventListener('click', (e) => {
        e.preventDefault();
        goToStep(2);
    });
    document.getElementById('results-prev-link').addEventListener('click', (e) => {
        e.preventDefault();
        goToStep(3);
    });
    
    // Food form buttons
    addDryFoodBtn.addEventListener('click', addDryFood);
    addWetFoodBtn.addEventListener('click', addWetFood);
    
    // Results buttons
    printBtn.addEventListener('click', printResults);
    restartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        resetApp();
        window.scrollTo({ top: 0 });
    });
    
    // Food distribution slider
    foodDistributionSlider.addEventListener('input', updateDistributionDisplay);
    document.getElementById('weight-status').addEventListener('change', updateTargetWeightVisibility);
    
    // Modal functionality
    helpIcons.forEach(icon => {
        icon.addEventListener('click', () => {
            const modalId = icon.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            modal.style.display = 'block';
        });
    });
    
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            modal.style.display = 'none';
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// Navigation Functions
function goToStep(step) {
    currentActive = step;
    updateUI();
    
    // If going to step 3 (food info), save cat data
    if (step === 3) {
        saveCatData();
    }
    
    // If going to step 4 (results), scroll to top of results section
    if (step === 4) {
        scrollToResultsTop();
    }
}

function updateUI() {
    // Update progress bar
    circles.forEach((circle, idx) => {
        if (idx < currentActive) {
            circle.classList.add('active');
        } else {
            circle.classList.remove('active');
        }
    });
    
    // Update step labels
    stepLabels.forEach((label, idx) => {
        if (idx < currentActive) {
            label.classList.add('active');
        } else {
            label.classList.remove('active');
        }
    });
    
    const actives = document.querySelectorAll('.circle.active');
    progress.style.width = ((actives.length - 1) / (circles.length - 1)) * 100 + '%';
    
    // Show active section
    formSections.forEach((section, idx) => {
        section.classList.remove('active');
    });
    formSections[currentActive - 1].classList.add('active');
}

// Validation Functions
function validateAndGoToFoodInfo() {
    const catName = document.getElementById('cat-name').value;
    const neuteringStatus = document.getElementById('neutering-status').value;
    const weightStatus = document.getElementById('weight-status').value;
    const activityLevel = document.getElementById('activity-level').value;
    const catAge = document.getElementById('cat-age').value;
    const catWeight = parseFloat(document.getElementById('cat-weight').value);
    const targetWeightText = document.getElementById('target-weight').value;

    if (!catName || !neuteringStatus || !weightStatus || !activityLevel || !catAge ||
            !document.getElementById('cat-weight').value) {
        alert('Please fill in all fields about your cat.');
        return;
    }

    if (!(catWeight > 0)) {
        alert("Please enter your cat's weight as a number above zero.");
        return;
    }

    if (weightStatus !== 'ideal' && targetWeightText !== '') {
        const targetWeight = parseFloat(targetWeightText);
        if (!(targetWeight > 0)) {
            alert('Please enter the target weight as a number above zero, or leave it empty.');
            return;
        }
        if (weightStatus === 'overweight' && targetWeight >= catWeight) {
            alert('For an overweight cat the target weight should be lower than the current weight.');
            return;
        }
        if (weightStatus === 'underweight' && targetWeight <= catWeight) {
            alert('For an underweight cat the target weight should be higher than the current weight.');
            return;
        }
    }

    goToStep(3);
}

function validateAndCalculateResults() {
    saveFoodData();

    if (dryFoods.length === 0 && wetFoods.length === 0) {
        alert('Please add at least one food. Give it a name and fill in the values from the packaging.');
        return;
    }

    for (const food of [...dryFoods, ...wetFoods]) {
        if (!food.complete && !food.labelKcalPer100g) {
            alert(`"${food.name}": fill in moisture, protein, fat, crude fibre and crude ash, or enter the energy from the packaging.`);
            return;
        }
        const problem = validateFoodAnalysis(food);
        if (problem) {
            alert(`${food.name}: ${problem}`);
            return;
        }
    }

    calculateResults();
    goToStep(4);
}

// Data Management Functions
function toKg(value, unit) {
    return unit === 'lb' ? value / LB_PER_KG : value;
}

function saveCatData() {
    const unit = document.getElementById('weight-unit').value;
    const weightStatus = document.getElementById('weight-status').value;
    const weight = toKg(parseFloat(document.getElementById('cat-weight').value), unit);
    const targetInput = parseFloat(document.getElementById('target-weight').value);

    catData = {
        name: document.getElementById('cat-name').value,
        neuteringStatus: document.getElementById('neutering-status').value,
        weightStatus: weightStatus,
        activityLevel: document.getElementById('activity-level').value,
        ageCategory: document.getElementById('cat-age').value,
        weight: weight,
        // Only used when the cat is not at its ideal weight
        targetWeight: weightStatus !== 'ideal' && targetInput > 0 ? toKg(targetInput, unit) : null
    };
}

function saveFoodData() {
    dryFoods = [];
    wetFoods = [];

    dryFoodContainer.querySelectorAll('.food-form').forEach(form => {
        const foodData = getFoodDataFromForm(form);
        if (foodData.name) { // Forms without a name are ignored
            dryFoods.push(foodData);
        }
    });

    wetFoodContainer.querySelectorAll('.food-form').forEach(form => {
        const foodData = getFoodDataFromForm(form);
        if (foodData.name) {
            wetFoods.push(foodData);
        }
    });
}

function getFoodDataFromForm(form) {
    const fields = ['.liquid-percent', '.protein-percent', '.fat-percent', '.fibre-percent', '.ash-percent']
        .map(selector => form.querySelector(selector).value.trim());
    const [liquidPercent, proteinPercent, fatPercent, fibrePercent, ashPercent] =
        fields.map(value => parseFloat(value) || 0);
    const labelKcal = parseFloat(form.querySelector('.label-kcal').value);

    const food = {
        name: form.querySelector('.food-name').value.trim(),
        type: form.closest('#dry-food-container') ? 'dry' : 'wet',
        complete: fields.every(value => value !== '' && !isNaN(parseFloat(value))),
        liquidPercent,
        proteinPercent,
        fatPercent,
        fibrePercent,
        ashPercent,
        labelKcalPer100g: labelKcal > 0 ? labelKcal : null
    };
    food.carbPercent = Math.max(0, impliedCarbs(food));
    food.caloriesPer100g = resolvedKcalPer100g(food);
    food.caloriesPerGram = food.caloriesPer100g / 100;
    return food;
}

// Food Form Management
function addDryFood() {
    if (dryFoodCount < 2) {
        addFoodForm(dryFoodContainer, ++dryFoodCount, 'dry');
    } else {
        alert('Maximum of 2 dry food options allowed.');
    }
}

function addWetFood() {
    if (wetFoodCount < 2) {
        addFoodForm(wetFoodContainer, ++wetFoodCount, 'wet');
    } else {
        alert('Maximum of 2 wet food options allowed.');
    }
}

function addFoodForm(container, count, foodType) {
    const template = foodFormTemplate.content.cloneNode(true);
    const foodForm = template.querySelector('.food-form');
    
    // Set food number
    foodForm.querySelector('.food-number').textContent = count;
    
    // Add predefined food options to the dropdown
    const foodSelection = foodForm.querySelector('.food-selection');
    const predefinedFoods = foodType === 'dry' ? predefinedDryFoods : predefinedWetFoods;
    
    // Clear existing options except the first one (Custom)
    while (foodSelection.options.length > 1) {
        foodSelection.remove(1);
    }
    
    // Add predefined food options
    predefinedFoods.forEach((food, index) => {
        const option = document.createElement('option');
        option.value = index.toString();
        option.textContent = food.name;
        foodSelection.appendChild(option);
    });
    
    // Add event listeners to calculate carbs automatically
    const liquidInput = foodForm.querySelector('.liquid-percent');
    const proteinInput = foodForm.querySelector('.protein-percent');
    const fatInput = foodForm.querySelector('.fat-percent');
    const fibreInput = foodForm.querySelector('.fibre-percent');
    const ashInput = foodForm.querySelector('.ash-percent');
    const carbInput = foodForm.querySelector('.carb-percent');
    const labelKcalInput = foodForm.querySelector('.label-kcal');
    const energyReadout = foodForm.querySelector('.energy-readout');
    
    // Set default moisture value for dry food
    if (foodType === 'dry') {
        liquidInput.value = '10.0';
    }
    
    // Add hint for moisture content based on food type
    const liquidLabel = liquidInput.previousElementSibling;
    if (foodType === 'dry') {
        // Create a hint element for dry food
        const hint = document.createElement('small');
        hint.className = 'form-hint';
        hint.textContent = 'If the packaging does not state moisture, use 10% for dry food.';
        hint.style.display = 'block';
        hint.style.color = '#666';
        hint.style.fontSize = '0.8em';
        hint.style.marginTop = '2px';
        
        // Insert the hint after the label
        liquidLabel.parentNode.insertBefore(hint, liquidInput.nextSibling);
    } else if (foodType === 'wet') {
        // Create a hint element for wet food
        const hint = document.createElement('small');
        hint.className = 'form-hint';
        hint.textContent = 'Wet food typically has 75-85% moisture content. Check the packaging for exact values.';
        hint.style.display = 'block';
        hint.style.color = '#666';
        hint.style.fontSize = '0.8em';
        hint.style.marginTop = '2px';
        
        // Insert the hint after the label
        liquidLabel.parentNode.insertBefore(hint, liquidInput.nextSibling);
    }
    
    const updateCarbs = () => {
        const food = getFoodDataFromForm(foodForm);
        carbInput.value = food.complete ? food.carbPercent.toFixed(1) : '';

        if (food.labelKcalPer100g) {
            energyReadout.textContent = `Energy used: ${food.labelKcalPer100g.toFixed(1)} kcal per 100 g (from the packaging)`;
        } else if (food.complete && food.caloriesPer100g > 0) {
            energyReadout.textContent = `Estimated energy: ${food.caloriesPer100g.toFixed(1)} kcal per 100 g`;
        } else {
            energyReadout.textContent = '';
        }

        const total = food.liquidPercent + food.proteinPercent + food.fatPercent +
            food.fibrePercent + food.ashPercent;
        foodForm.querySelector('.analysis-warning').textContent = total > 100.05
            ? 'These percentages add up to more than 100%. Please check the label.'
            : '';
    };

    // Add event listener to handle food selection
    foodSelection.addEventListener('change', function() {
        const selectedValue = this.value;
        const nameInput = foodForm.querySelector('.food-name');
        
        if (selectedValue === 'custom') {
            // Clear all fields for custom input
            nameInput.value = '';
            nameInput.readOnly = false;
            
            // For dry food, set default moisture to 10%, otherwise clear it
            if (foodType === 'dry') {
                liquidInput.value = '10.0';
            } else {
                liquidInput.value = '';
            }
            
            proteinInput.value = '';
            fatInput.value = '';
            fibreInput.value = '';
            ashInput.value = '';
            labelKcalInput.value = '';
            updateCarbs();
        } else {
            // Fill in the values from the predefined food
            const selectedFood = predefinedFoods[parseInt(selectedValue)];
            nameInput.value = selectedFood.name;
            nameInput.readOnly = true; // Make name field read-only for predefined foods
            const valueOrBlank = value => (value === undefined ? '' : value);
            liquidInput.value = valueOrBlank(selectedFood.liquidPercent);
            proteinInput.value = valueOrBlank(selectedFood.proteinPercent);
            fatInput.value = valueOrBlank(selectedFood.fatPercent);
            fibreInput.value = valueOrBlank(selectedFood.fibrePercent);
            ashInput.value = valueOrBlank(selectedFood.ashPercent);
            labelKcalInput.value = valueOrBlank(selectedFood.labelKcalPer100g);
            updateCarbs();
        }
    });
    
    [liquidInput, proteinInput, fatInput, fibreInput, ashInput, labelKcalInput].forEach(input => {
        input.addEventListener('input', updateCarbs);
    });
    
    // Add event listener to remove button
    const removeBtn = foodForm.querySelector('.remove-food-btn');
    removeBtn.addEventListener('click', () => {
        if (document.querySelectorAll('#food-forms-container .food-form').length > 1) {
            foodForm.remove();
            if (foodType === 'dry') { dryFoodCount--; } else { wetFoodCount--; }
            container.querySelectorAll('.food-number').forEach((el, i) => { el.textContent = i + 1; });
        } else {
            alert('You need at least one food.');
        }
    });
    
    container.appendChild(foodForm);
}

// Calculation Functions

// Two foods of one type are fed half and half by weight, so their energy
// densities are averaged.
function summariseFoods(foods) {
    if (foods.length === 0) return null;
    const kcalPer100g = foods.reduce((sum, food) => sum + food.caloriesPer100g, 0) / foods.length;
    return { names: foods.map(food => food.name), kcalPer100g };
}

function calculateResults() {
    const details = explainDailyCalories(catData);
    const dry = summariseFoods(dryFoods);
    const wet = summariseFoods(wetFoods);
    const wetSharePercent = parseInt(foodDistributionSlider.value, 10);

    const portions = calculateFoodPortions(
        details.dailyCalories,
        wet ? wet.kcalPer100g : 0,
        dry ? dry.kcalPer100g : 0,
        wetSharePercent
    );

    if (dry) {
        dry.grams = Math.round(portions.dryGrams);
        dry.percent = wet ? 100 - wetSharePercent : 100;
    }
    if (wet) {
        wet.grams = Math.round(portions.wetGrams);
        wet.percent = dry ? wetSharePercent : 100;
    }

    lastCalculatedResults = { details, dryFood: dry, wetFood: wet, wetPercent: wetSharePercent };
    displayResults(lastCalculatedResults);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatWeight(kg) {
    return `${kg.toFixed(2).replace(/\.?0+$/, '')} kg (${(kg * LB_PER_KG).toFixed(1)} lb)`;
}

function foodRecommendationHtml(label, food) {
    if (!food) return '';
    const mixNote = food.names.length > 1
        ? '<p class="food-mix-note">(Mix these foods half and half by weight)</p>'
        : '';
    return `
        <div class="food-recommendation">
            <h3>${label} food: ${food.grams} grams per day</h3>
            <div class="recommendation-details">
                <p><strong>Food(s):</strong> ${food.names.map(escapeHtml).join(', ')}</p>
                ${mixNote}
                <p><strong>Share of daily calories:</strong> ${food.percent}%</p>
                <p><strong>Energy:</strong> ${food.kcalPer100g.toFixed(1)} kcal per 100 g</p>
            </div>
        </div>
    `;
}

function displayResults(results) {
    const resultsContent = document.getElementById('results-content');
    const catDetails = document.getElementById('cat-details');
    const details = results.details;

    const ageCategoryText = {
        'young-adult': 'Young Adult (1–6 years)',
        'early-senior': 'Mature Adult (7–11 years)',
        'senior': 'Senior (12+ years)'
    }[catData.ageCategory] || catData.ageCategory;

    const weightStatusText = {
        'underweight': 'Slightly underweight',
        'ideal': 'Ideal weight',
        'overweight': 'Overweight'
    }[catData.weightStatus] || catData.weightStatus;

    // The wet/dry slider only makes sense when both types are fed
    const bothTypes = Boolean(results.dryFood && results.wetFood);
    document.querySelector('.food-distribution-control').style.display = bothTypes ? '' : 'none';
    wetFoodPercentage.textContent = results.wetPercent;
    dryFoodPercentage.textContent = 100 - results.wetPercent;
    foodDistributionSlider.style.background = `linear-gradient(to right, #4a90e2 0%, #4a90e2 ${results.wetPercent}%, #2c3e50 ${results.wetPercent}%, #2c3e50 100%)`;

    // How this was calculated
    const steps = [
        `Profile: ${details.energyProfile}, energy factor ${details.energyFactor}.`,
        details.usedTargetWeight
            ? `Weight used: the target weight of ${formatWeight(details.calculationWeightKg)}.`
            : `Weight used: ${formatWeight(details.calculationWeightKg)}.`,
        `${details.energyFactor} × ${details.calculationWeightKg.toFixed(2)}<sup>0.67</sup> = ${details.baseCalories.toFixed(1)} kcal.`
    ];
    if (details.overweightCapApplied) {
        steps.push('Because this cat is overweight, the energy factor is limited to 75 to avoid overfeeding.');
    }
    if (details.ageMultiplier !== 1) {
        steps.push('Senior cat: +5%.');
    }
    if (details.bodyConditionMultiplier < 1) {
        steps.push('Overweight, no target weight given: −10%.');
    } else if (details.bodyConditionMultiplier > 1) {
        steps.push('Underweight, no target weight given: +10%.');
    }

    catDetails.innerHTML = `
        <h2 class="cat-name-header">${escapeHtml(catData.name)}'s Feeding Plan</h2>
        <div class="cat-info-summary">
            <p>Weight: ${formatWeight(catData.weight)} | Age: ${ageCategoryText}</p>
            <p>Activity: ${details.energyProfile.split(' · ')[0]} | Weight status: ${weightStatusText}</p>
            <p>Neutered: ${catData.neuteringStatus === 'neutered' ? 'Yes' : 'No'}${catData.targetWeight ? ` | Target weight: ${formatWeight(catData.targetWeight)}` : ''}</p>
        </div>

        <div class="result-item calories-needs">
            <p class="result-title">Daily energy need:</p>
            <p class="calories-value">${details.dailyCalories.toFixed(0)} kcal</p>
        </div>

        <details class="calculation-details">
            <summary>How this was calculated</summary>
            <ul>${steps.map(step => `<li>${step}</li>`).join('')}</ul>
            <p>The starting points come from the FEDIAF 2025 nutritional guidelines. This is an estimate: weigh your cat regularly and adjust.</p>
        </details>
    `;

    resultsContent.innerHTML = `
        ${foodRecommendationHtml('Dry', results.dryFood)}
        ${foodRecommendationHtml('Wet', results.wetFood)}
    `;

    document.getElementById('results-extra').innerHTML = `
        <div class="result-item feeding-advice">
            <p class="result-title">Feeding Schedule and Tips:</p>
            <ul class="feeding-tips">
                <li><strong>Feed your cat 2-3 times per day</strong> at regular times.</li>
                <li><strong>Never "free feed" your cat.</strong> It can lead to chronic dehydration, obesity, diabetes, and stress.</li>
                <li><strong>Weigh your cat once per week</strong> to keep track of their condition.</li>
                <li>Make adjustments to portion sizes based on your cat's weight trends.</li>
            </ul>
        </div>

        <div class="result-item">
            <p class="result-title">Note:</p>
            <p>This is a general recommendation. Always consult with your veterinarian for personalized advice for your cat's specific needs.</p>
        </div>
    `;
}

// Function to ensure the top of results section is visible
function scrollToResultsTop() {
    const resultsSection = document.getElementById('results-section');
    if (resultsSection) {
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }
}

// Utility Functions
function printResults() {
    window.print();
}

function resetApp() {
    // Reset to first step
    currentActive = 1;
    
    // Clear all form data
    document.getElementById('cat-form').reset();
    
    // Reset food containers
    dryFoodContainer.innerHTML = '';
    wetFoodContainer.innerHTML = '';
    dryFoodCount = 0;
    wetFoodCount = 0;
    
    // Add initial food forms
    addDryFood();
    addWetFood();
    
    // Reset data
    catData = {};
    dryFoods = [];
    wetFoods = [];
    lastCalculatedResults = null;
    foodDistributionSlider.value = DEFAULT_WET_SHARE_PERCENT;
    updateTargetWeightVisibility();
    
    // Update UI
    updateUI();
}

// Food Distribution Functions
// Moving the slider recalculates the portions straight away.
function updateDistributionDisplay() {
    if (lastCalculatedResults) {
        calculateResults();
    }
}

function updateTargetWeightVisibility() {
    const status = document.getElementById('weight-status').value;
    const show = status === 'overweight' || status === 'underweight';
    document.getElementById('target-weight-group').style.display = show ? '' : 'none';
    if (!show) {
        document.getElementById('target-weight').value = '';
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', init); 