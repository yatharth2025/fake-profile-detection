// Mobile Menu Toggle
const mobileBtn = document.querySelector('.mobile-menuBtn');
const navLinks = document.querySelector('.nav-links');

mobileBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Sticky Nav on Scroll
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Scroll Animations
const scrollElements = document.querySelectorAll('.scroll-anim');

const elementInView = (el, dividend = 1) => {
    const elementTop = el.getBoundingClientRect().top;
    return (elementTop <= (window.innerHeight || document.documentElement.clientHeight) / dividend);
};

const displayScrollElement = (element) => {
    element.classList.add('visible');
};

const handleScrollAnimation = () => {
    scrollElements.forEach((el) => {
        if (elementInView(el, 1.25)) {
            displayScrollElement(el);
        }
    });
}

// Initial check on load
window.addEventListener('load', () => {
    handleScrollAnimation();
    initAnalyticsCharts();
});

window.addEventListener('scroll', () => {
    handleScrollAnimation();
});

// Demo Form Logic
const demoForm = document.getElementById('demo-form');
const analyzeBtn = document.getElementById('analyze-btn');
const loadingState = document.getElementById('loading-state');
const resultCard = document.getElementById('result-card');
const analysisResults = document.getElementById('analysis-results');

const resultBadge = document.getElementById('result-badge');
const resultUsername = document.getElementById('result-username');
const resRatio = document.getElementById('res-ratio');
const resActivity = document.getElementById('res-activity');

let chartInstance = null;

demoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const followers = parseInt(document.getElementById('followers').value);
    const following = parseInt(document.getElementById('following').value);
    const posts = parseInt(document.getElementById('posts').value);
    const bioLength = parseInt(document.getElementById('bio-length').value);

    // UI State update
    analyzeBtn.style.display = 'none';
    loadingState.style.display = 'flex';
    resultCard.style.display = 'flex';
    analysisResults.style.display = 'none';
    
    resultCard.innerHTML = `
        <span class="loader" style="width: 40px; height: 40px; border-width: 4px;"></span>
        <h3>Running Inference Model...</h3>
        <p>Analyzing behavioral patterns and network metrics.</p>
    `;

    // Call Python Flask Backend API
    fetch('http://127.0.0.1:5000/api/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username: username,
            followers: followers,
            following: following,
            posts: posts,
            bio_length: bioLength
        })
    })
    .then(response => response.json())
    .then(data => {
        loadingState.style.display = 'none';
        analyzeBtn.style.display = 'inline-flex';
        
        if (data.status === 'success') {
            const pred = data.prediction;
            
            resultCard.style.display = 'none';
            analysisResults.style.display = 'flex';
            
            resultUsername.textContent = username.startsWith('@') ? username : `@${username}`;
            resRatio.textContent = pred.follower_ratio;
            
            if (pred.is_fake) {
                resultBadge.textContent = 'FAKE';
                resultBadge.className = 'result-badge fake';
                resActivity.textContent = pred.activity_level;
                resActivity.className = 'value warning';
                document.querySelector('.metric:nth-child(3) .value').textContent = 'High';
                document.querySelector('.metric:nth-child(3) .value').className = 'value warning';
            } else {
                resultBadge.textContent = 'REAL';
                resultBadge.className = 'result-badge real';
                resActivity.textContent = pred.activity_level;
                resActivity.className = 'value';
                document.querySelector('.metric:nth-child(3) .value').textContent = 'Low';
                document.querySelector('.metric:nth-child(3) .value').className = 'value';
            }
            
            renderChart(pred.fake_probability, pred.real_probability);
        } else {
            // Handle error from backend
            resultCard.innerHTML = `
                <i class='bx bx-error' style="font-size: 3rem; color: #ff0844;"></i>
                <h3>API Error</h3>
                <p>${data.message || 'Failed to analyze profile'}</p>
            `;
        }
    })
    .catch(error => {
        loadingState.style.display = 'none';
        analyzeBtn.style.display = 'inline-flex';
        
        resultCard.innerHTML = `
            <i class='bx bx-server' style="font-size: 3rem; color: #ff0844;"></i>
            <h3>Server Offline</h3>
            <p>Could not connect to the Python ML Backend. Please ensure Flask is running on port 5000.</p>
        `;
    });
});

function renderChart(fake, real) {
    const ctx = document.getElementById('probabilityChart').getContext('2d');
    
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    Chart.defaults.color = '#8892b0';
    Chart.defaults.font.family = "'Inter', sans-serif";
    
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Fake Probability', 'Authentic Probability'],
            datasets: [{
                data: [fake.toFixed(1), real.toFixed(1)],
                backgroundColor: [
                    '#ff0844',
                    '#28c76f'
                ],
                borderColor: '#0b0f19',
                borderWidth: 2,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

// Initialize Analytics Charts
function initAnalyticsCharts() {
    Chart.defaults.color = '#8892b0';
    Chart.defaults.font.family = "'Inter', sans-serif";

    // Feature Importance Chart
    const featureCtx = document.getElementById('featureChart');
    if (featureCtx) {
        new Chart(featureCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['High Following', 'Zero Posts', 'No Bio', 'New Account'],
                datasets: [{
                    label: 'Flagging Weight (%)',
                    data: [88, 92, 65, 45],
                    backgroundColor: [
                        '#00f2fe',
                        '#4facfe',
                        '#7028e4',
                        '#ff0844'
                    ],
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // Activity Distribution Chart
    const distCtx = document.getElementById('distributionChart');
    if (distCtx) {
        new Chart(distCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [
                    {
                        label: 'Authentic Users',
                        data: [120, 150, 140, 180, 200, 230, 210],
                        borderColor: '#28c76f',
                        tension: 0.4,
                        borderWidth: 3
                    },
                    {
                        label: 'Bot Networks',
                        data: [50, 60, 450, 70, 80, 500, 60],
                        borderColor: '#ff0844',
                        tension: 0.4,
                        borderWidth: 3
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' }
                    },
                    x: {
                        grid: { color: 'rgba(255,255,255,0.05)' }
                    }
                }
            }
        });
    }
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if(targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if(targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});
