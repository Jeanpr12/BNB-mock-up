document.addEventListener('DOMContentLoaded', () => {

    // Slider Elements
    const ageInput = document.getElementById('age');
    const coverageInput = document.getElementById('coverage');

    // Display Elements
    const ageVal = document.getElementById('age-val');
    const genderVal = document.getElementById('gender-val');
    const coverageVal = document.getElementById('coverage-val');
    const summaryDetails = document.getElementById('summary-details');
    
    // Result Elements
    const monthlyPremiumDisplay = document.getElementById('monthly-premium');
    const coverageDetailsDisplay = document.getElementById('coverage-details');
    
    // Chart Element
    const chartArea = document.querySelector('.area-chart');

    // Matrix Elements
    // Form Input Collections
    const genderRadios = document.getElementsByName('genderType');
    const policyRadios = document.getElementsByName('policyType');
    const cvProgress = document.getElementById('cv-progress');
    const pfProgress = document.getElementById('pf-progress');
    const dbProgress = document.getElementById('db-progress');

    // Formatter
    const currencyFormatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    // Policy Configurations for Matrix and Multipliers
    const policyConfig = {
        term: {
            cv: '0%',     // No cash value
            pf: '10%',    // Little to no premium flexibility
            db: '20%',    // Fixed death benefit
            baseRate: 0.00003
        },
        whole: {
            cv: '100%',   // Strong cash value
            pf: '10%',    // Fixed premium
            db: '50%',    // Some paid-up additions possible
            baseRate: 0.00015
        },
        universal: {
            cv: '80%',    // Variable cash value
            pf: '100%',   // Highly flexible
            db: '100%',   // Highly adjustable
            baseRate: 0.00012
        }
    };

    // Initialize UI on load
    updateCalculator();
    
    // Add Event Listeners for inputs
    [ageInput, coverageInput].forEach(input => {
        input.addEventListener('input', updateCalculator);
    });

    // Add Event Listeners for Radio Buttons
    [...policyRadios, ...genderRadios].forEach(radio => {
        radio.addEventListener('change', updateCalculator);
    });

    function updateCalculator() {
        // 1. Get Values
        const age = parseInt(ageInput.value);
        const desiredCoverage = parseInt(coverageInput.value);
        const policyType = document.querySelector('input[name="policyType"]:checked').value;
        const gender = document.querySelector('input[name="genderType"]:checked').value;

        // 2. Update Label Displays
        ageVal.textContent = age;
        genderVal.textContent = gender.charAt(0).toUpperCase() + gender.slice(1);
        coverageVal.textContent = currencyFormatter.format(desiredCoverage);
        summaryDetails.textContent = `(${age} yr old ${gender.charAt(0).toUpperCase() + gender.slice(1)})`;

        // 3. Recommended Coverage Display (it matches input)
        coverageDetailsDisplay.innerHTML = `Coverage Selected: <strong>${currencyFormatter.format(desiredCoverage)}</strong>`;

        // 4. Calculate Premium Estimate
        // Logic: BaseRate * Coverage + Age factor + Gender factor
        let rate = policyConfig[policyType].baseRate;
        
        // Age aggressively scales the price
        const ageMultiplier = 1 + ((age - 18) * 0.03); 
        
        // Minor gender difference for mock data (statistically females live longer, so slight discount)
        const genderMultiplier = gender === 'female' ? 0.9 : 1.0;

        const estimatedPremium = desiredCoverage * rate * ageMultiplier * genderMultiplier;
        
        // Fallback or min boundary for highly realistic look
        const finalPremium = Math.max(10, estimatedPremium); // Min $10/mo

        monthlyPremiumDisplay.innerHTML = `${currencyFormatter.format(finalPremium)}<span class="sm-text">/mo</span>`;

        // 5. Update Chart Visual (simulated by height change)
        // Normalize coverage to a charting height %
        const minCoverage = 50000;
        const maxCoverage = 2500000;
        let pChart = (desiredCoverage / maxCoverage) * 100;
        // Keep it within visual bounds
        pChart = Math.max(15, Math.min(pChart, 90)); 
        chartArea.style.height = `${pChart}%`;

        // 6. Update Matrix visuals
        const metrics = policyConfig[policyType];
        cvProgress.style.width = metrics.cv;
        pfProgress.style.width = metrics.pf;
        dbProgress.style.width = metrics.db;

        // Update Slider Fill background (CSS trick)
        [ageInput, coverageInput].forEach(updateSliderBackground);
    }

    function updateSliderBackground(slider) {
        const val = (slider.value - slider.min) / (slider.max - slider.min) * 100;
        slider.style.background = `linear-gradient(to right, var(--primary) ${val}%, var(--border) ${val}%)`;
    }

    // Scroll Animation Observer Setup
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px', // Trigger slightly before it hits bottom
        threshold: 0.1
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal-up, .reveal-fade');
    revealElements.forEach(el => scrollObserver.observe(el));

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
