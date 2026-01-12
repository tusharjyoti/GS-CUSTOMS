/* --- Data Configuration --- */
const CONFIG = {
    whatsappNumber: "919859006151",
    whatsappAlt: "917002112255",
    pricing: {
        base: { hatchback: 0, sedan: 2000, suv: 5000, luxury: 15000 },
        multiplier: { hatchback: 1, sedan: 1.1, suv: 1.3, luxury: 1.8 }
    }
};

const carInventory = [
    {
        id: 1,
        name: "Toyota Hilux Modified",
        year: 2023,
        price: "₹35,00,000",
        kms: "12,000 km",
        fuel: "Diesel",
        location: "Guwahati",
        image: "img2.jpg",
        tags: ["Modified", "4x4"],
        rawPrice: 3500000
    },
    {
        id: 2,
        name: "Custom Canopy Camper",
        year: 2022,
        price: "₹12,50,000",
        kms: "25,000 km",
        fuel: "Diesel",
        location: "Guwahati",
        image: "img.jpg",
        tags: ["Camping Ready"],
        rawPrice: 1250000
    },
    {
        id: 3,
        name: "Sammitr Steel Canopy",
        year: 2024,
        price: "₹4,50,000",
        kms: "New",
        fuel: "N/A",
        location: "Pune",
        image: "img1.jpg",
        tags: ["Accessory", "New"],
        rawPrice: 450000
    },
    {
        id: 4,
        name: "Modified Toyota Fortuner",
        year: 2021,
        price: "₹28,00,000",
        kms: "45,000 km",
        fuel: "Diesel",
        location: "Guwahati",
        image: "img3.jpg",
        tags: ["Body Kit", "Black"],
        rawPrice: 2800000
    }
];

/* --- Initialization --- */
document.addEventListener('DOMContentLoaded', () => {
    // Hide Loader
    setTimeout(() => {
        document.getElementById('loader').style.display = 'none';
    }, 800);

    // Initialize Components
    renderCars(carInventory);
    setupEstimator();
    setupScrollAnimations();
    setupMobileMenu();
    setupContactForm();
});

/* --- Navbar Logic --- */
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

function setupMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active'); // Add css for X animation if needed
    });

    // Close menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });
}

/* --- Estimator Logic --- */
function setupEstimator() {
    const form = document.getElementById('estimatorForm');
    const inputs = form.querySelectorAll('input, select');
    
    inputs.forEach(input => {
        input.addEventListener('change', calculateEstimate);
    });
}

function calculateEstimate() {
    let minTotal = 0;
    let maxTotal = 0;
    let items = [];

    // Get Car Type Multiplier
    const carType = document.querySelector('input[name="cartype"]:checked').value;
    const baseCost = CONFIG.pricing.base[carType];
    const multiplier = CONFIG.pricing.multiplier[carType];

    // Base processing fee
    minTotal += 500; 
    maxTotal += 1500;

    // Checkboxes
    const checkboxes = document.querySelectorAll('.checkbox-grid input:checked');
    checkboxes.forEach(cb => {
        const cost = parseInt(cb.dataset.cost);
        // Apply multiplier for larger cars
        const adjCost = cost * multiplier;
        
        // Create range (example logic)
        minTotal += adjCost * 0.9;
        maxTotal += adjCost * 1.2;
        items.push(cb.parentNode.textContent.trim());
    });

    // Update UI
    const formatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumSignificantDigits: 3 });
    document.getElementById('costRange').textContent = `${formatter.format(minTotal)} - ${formatter.format(maxTotal)}`;
    
    // Time Estimate Logic (simple)
    const days = Math.max(1, Math.ceil(items.length * 1.5));
    document.getElementById('timeEst').textContent = `${days}-${days + 2} Days`;

    return { minTotal, maxTotal, items, carType };
}

function sendEstimateToWhatsApp() {
    const brand = document.getElementById('brandSelect').value;
    const { minTotal, maxTotal, items, carType } = calculateEstimate();
    
    if(items.length === 0) {
        showToast("Please select at least one service.");
        return;
    }

    const message = `*Estimate Request from Website*%0a
    Type: ${carType.toUpperCase()} (${brand})%0a
    Services: ${items.join(', ')}%0a
    Est. Cost: ₹${Math.round(minTotal)} - ₹${Math.round(maxTotal)}%0a
    Est. Time: ${document.getElementById('timeEst').textContent}%0a
    %0aPlease confirm final price.`;

    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${message}`, '_blank');
}

/* --- Cars Inventory Logic --- */
function renderCars(cars) {
    const grid = document.getElementById('carsGrid');
    grid.innerHTML = '';

    if(cars.length === 0) {
        grid.innerHTML = '<p style="color:white; text-align:center; grid-column:1/-1;">No vehicles found matching criteria.</p>';
        return;
    }

    cars.forEach(car => {
        const card = document.createElement('div');
        card.className = 'car-card reveal';
        card.innerHTML = `
            <img src="${car.image}" alt="${car.name}" class="car-img">
            <div class="car-details">
                <h3>${car.name}</h3>
                <div class="car-price">${car.price}</div>
                <div class="car-meta">
                    <span><i class="fa-solid fa-calendar"></i> ${car.year}</span>
                    <span><i class="fa-solid fa-road"></i> ${car.kms}</span>
                    <span><i class="fa-solid fa-gas-pump"></i> ${car.fuel}</span>
                </div>
                <p style="color:#666; font-size:0.8rem; margin-bottom:1rem"><i class="fa-solid fa-location-dot"></i> ${car.location}</p>
                <div class="car-actions">
                    <button class="btn-primary-outline" onclick="openCarModal(${car.id})">Details</button>
                    <button class="btn-primary" onclick="inquireCar(${car.id})">WhatsApp</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    // Re-trigger observer for new elements
    setupScrollAnimations();
}

// Filter Listeners
const searchInput = document.getElementById('carSearch');
const locationFilter = document.getElementById('locationFilter');

function filterCars() {
    const term = searchInput.value.toLowerCase();
    const loc = locationFilter.value;

    const filtered = carInventory.filter(car => {
        const matchesName = car.name.toLowerCase().includes(term);
        const matchesLoc = loc === 'all' || car.location === loc;
        return matchesName && matchesLoc;
    });

    renderCars(filtered);
}

searchInput.addEventListener('input', filterCars);
locationFilter.addEventListener('change', filterCars);

/* --- Modals & Actions --- */
const modal = document.getElementById('carModal');
const closeBtn = document.querySelector('.close-modal');

closeBtn.onclick = () => modal.style.display = "none";
window.onclick = (e) => { if(e.target == modal) modal.style.display = "none"; }

function openCarModal(id) {
    const car = carInventory.find(c => c.id === id);
    const body = document.getElementById('modalBody');
    body.innerHTML = `
        <h2 style="color:white">${car.name}</h2>
        <img src="${car.image}" style="width:100%; border-radius:8px; margin:1rem 0;">
        <p style="color:#ccc">Year: ${car.year} | Mileage: ${car.kms} | Location: ${car.location}</p>
        <h3 style="color:var(--accent); margin:1rem 0">${car.price}</h3>
        <p style="color:#999; margin-bottom:1.5rem">Premium vehicle available for immediate delivery. Fully inspected by GS Customs experts.</p>
        <button class="btn-primary full-width" onclick="inquireCar(${car.id})">Contact Seller on WhatsApp</button>
    `;
    modal.style.display = "block";
}

function openServiceModal(serviceName) {
    const body = document.getElementById('modalBody');
    body.innerHTML = `
        <h2 style="color:white">${serviceName}</h2>
        <p style="color:#ccc; margin:1rem 0">We provide top-tier ${serviceName.toLowerCase()} services using high-quality materials and expert craftsmanship.</p>
        <ul style="color:#999; margin-bottom:1.5rem; line-height:1.8">
            <li>• Professional Inspection</li>
            <li>• Premium Materials</li>
            <li>• Warranty on Paint/Parts</li>
        </ul>
        <button class="btn-primary full-width" onclick="openWhatsApp('Inquiry about ${serviceName}')">Book Appointment</button>
    `;
    modal.style.display = "block";
}

function inquireCar(id) {
    const car = carInventory.find(c => c.id === id);
    const msg = `Hi, I am interested in the ${car.name} listed for ${car.price}. Is it still available?`;
    openWhatsApp(msg);
}

function openWhatsApp(msg) {
    const text = msg ? msg : "Hi GS Customs, I would like to know more about your services.";
    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank');
}

/* --- Contact Form & Toast --- */
function setupContactForm() {
    const form = document.getElementById('contactForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('cName').value;
        const msg = document.getElementById('cMessage').value;
        
        // Show Toast
        showToast("Opening WhatsApp...");
        
        // Delay slightly for effect then open WA
        setTimeout(() => {
            const finalMsg = `*New Website Inquiry*%0aName: ${name}%0aMessage: ${msg}`;
            openWhatsApp(finalMsg);
            form.reset();
        }, 1000);
    });
}

function showToast(text) {
    const toast = document.getElementById('toast');
    toast.textContent = text;
    toast.classList.add('active');
    setTimeout(() => toast.classList.remove('active'), 3000);
}

/* --- Scroll Animations --- */
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal, .reveal-text').forEach(el => observer.observe(el));
}