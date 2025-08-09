// Weather Dashboard JavaScript
class WeatherDashboard {
    constructor() {
        this.apiKey = 'a290098a8b34b23838f69b00dab02d0e'; // Replace with your OpenWeatherMap API key
        this.apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
        
        this.elements = {
            cityInput: document.getElementById('cityInput'),
            searchBtn: document.getElementById('searchBtn'),
            loadingSpinner: document.getElementById('loadingSpinner'),
            errorMessage: document.getElementById('errorMessage'),
            errorText: document.getElementById('errorText'),
            weatherCard: document.getElementById('weatherCard'),
            cityName: document.getElementById('cityName'),
            country: document.getElementById('country'),
            mainIcon: document.getElementById('mainIcon'),
            temperature: document.getElementById('temperature'),
            feelsLike: document.getElementById('feelsLike'),
            weatherDesc: document.getElementById('weatherDesc'),
            humidity: document.getElementById('humidity'),
            windSpeed: document.getElementById('windSpeed'),
            visibility: document.getElementById('visibility'),
            pressure: document.getElementById('pressure'),
            updateTime: document.getElementById('updateTime')
        };

        this.weatherIcons = {
            'clear sky': '☀️',
            'few clouds': '🌤️',
            'scattered clouds': '⛅',
            'broken clouds': '☁️',
            'overcast clouds': '☁️',
            'shower rain': '🌦️',
            'rain': '🌧️',
            'thunderstorm': '⛈️',
            'snow': '❄️',
            'mist': '🌫️',
            'fog': '🌫️',
            'haze': '🌫️',
            'dust': '🌪️',
            'sand': '🌪️',
            'tornado': '🌪️'
        };

        this.weatherThemes = {
            'clear': 'clear',
            'clouds': 'cloudy',
            'rain': 'rainy',
            'drizzle': 'rainy',
            'thunderstorm': 'stormy',
            'snow': 'snowy',
            'mist': 'foggy',
            'smoke': 'foggy',
            'haze': 'foggy',
            'dust': 'overcast',
            'fog': 'foggy',
            'sand': 'overcast',
            'ash': 'overcast',
            'squall': 'stormy',
            'tornado': 'stormy'
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.animateFloatingElements();
        this.initializePopularCities();
        
        // Demo mode for testing without API key
        if (this.apiKey === 'your_api_key_here') {
            this.enableDemoMode();
        }
    }

    bindEvents() {
        this.elements.searchBtn.addEventListener('click', () => this.handleSearch());
        this.elements.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        this.elements.cityInput.addEventListener('input', () => {
            this.clearError();
        });
    }

    enableDemoMode() {
        console.log('Demo mode enabled - using sample data');
        this.apiUrl = null; // Disable real API calls
    }

    async handleSearch() {
        const city = this.elements.cityInput.value.trim();
        
        if (!city) {
            this.showError('Please enter a city name! 🏙️');
            return;
        }

        this.showLoading();
        
        try {
            const weatherData = await this.fetchWeatherData(city);
            this.displayWeatherData(weatherData);
            this.updateTheme(weatherData.weather[0].main.toLowerCase());
            this.displayWeatherAdvice(weatherData.weather[0].main, weatherData.main.temp);
            this.addUnitToggle();
        } catch (error) {
            console.error('Weather fetch error:', error);
            this.showError(this.handleApiError(error));
        }
    }

    async fetchWeatherData(city) {
        // Demo mode - return sample data
        if (!this.apiUrl || this.apiKey === 'your_api_key_here') {
            return this.getDemoData(city);
        }

        const url = `${this.apiUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    }

    getDemoData(city) {
        // Sample weather data for demo purposes
        const demoWeatherTypes = ['clear', 'clouds', 'rain', 'snow', 'thunderstorm'];
        const randomWeather = demoWeatherTypes[Math.floor(Math.random() * demoWeatherTypes.length)];
        
        const weatherDescriptions = {
            'clear': 'clear sky',
            'clouds': 'scattered clouds',
            'rain': 'light rain',
            'snow': 'light snow',
            'thunderstorm': 'thunderstorm with rain'
        };

        return {
            name: city.charAt(0).toUpperCase() + city.slice(1),
            sys: { country: 'Demo' },
            main: {
                temp: Math.floor(Math.random() * 30) + 5,
                feels_like: Math.floor(Math.random() * 30) + 5,
                humidity: Math.floor(Math.random() * 40) + 40,
                pressure: Math.floor(Math.random() * 200) + 1000
            },
            weather: [{
                main: randomWeather.charAt(0).toUpperCase() + randomWeather.slice(1),
                description: weatherDescriptions[randomWeather]
            }],
            wind: {
                speed: Math.floor(Math.random() * 10) + 1
            },
            visibility: Math.floor(Math.random() * 5000) + 5000,
            dt: Date.now() / 1000
        };
    }

    displayWeatherData(data) {
        // Update weather information
        this.elements.cityName.textContent = `🏙️ ${data.name}`;
        this.elements.country.textContent = data.sys.country;
        this.elements.temperature.textContent = Math.round(data.main.temp);
        this.elements.feelsLike.textContent = Math.round(data.main.feels_like);
        this.elements.weatherDesc.textContent = data.weather[0].description;
        this.elements.humidity.textContent = `${data.main.humidity}%`;
        this.elements.windSpeed.textContent = `${data.wind.speed} m/s`;
        this.elements.visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
        this.elements.pressure.textContent = `${data.main.pressure} hPa`;
        
        // Update weather icon
        const weatherIcon = this.weatherIcons[data.weather[0].description] || 
                           this.weatherIcons[data.weather[0].main.toLowerCase()] || '🌈';
        this.elements.mainIcon.textContent = weatherIcon;

        // Update timestamp
        const updateTime = new Date(data.dt * 1000).toLocaleTimeString();
        this.elements.updateTime.textContent = updateTime;

        this.showWeatherCard();
    }

    updateTheme(weatherMain) {
        const body = document.body;
        
        // Remove all existing weather classes
        Object.values(this.weatherThemes).forEach(theme => {
            body.classList.remove(theme);
        });

        // Add new weather theme
        const theme = this.weatherThemes[weatherMain] || 'clear';
        body.classList.add(theme);

        // Update floating elements based on weather
        this.updateFloatingElements(weatherMain);
    }

    updateFloatingElements(weatherMain) {
        const floatingElements = document.querySelectorAll('.floating-element');
        
        const weatherElements = {
            'clear': ['☀️', '🌤️', '⭐', '✨'],
            'clouds': ['☁️', '⛅', '🌤️', '💨'],
            'rain': ['🌧️', '💧', '⛈️', '🌦️'],
            'drizzle': ['🌦️', '💧', '☔', '🌧️'],
            'thunderstorm': ['⛈️', '⚡', '🌩️', '💥'],
            'snow': ['❄️', '🌨️', '☃️', '❅'],
            'mist': ['🌫️', '💨', '🌬️', '☁️'],
            'fog': ['🌫️', '☁️', '💨', '🌬️']
        };

        const elements = weatherElements[weatherMain] || ['🌈', '⭐', '✨', '🌟'];
        
        floatingElements.forEach((element, index) => {
            element.textContent = elements[index % elements.length];
        });
    }

    showLoading() {
        this.elements.loadingSpinner.classList.remove('hidden');
        this.elements.weatherCard.classList.add('hidden');
        this.elements.errorMessage.classList.add('hidden');
    }

    showWeatherCard() {
        this.elements.loadingSpinner.classList.add('hidden');
        this.elements.errorMessage.classList.add('hidden');
        this.elements.weatherCard.classList.remove('hidden');
        
        // Add entrance animation
        this.elements.weatherCard.style.animation = 'none';
        setTimeout(() => {
            this.elements.weatherCard.style.animation = 'slideUp 0.8s ease-out';
        }, 10);
    }

    showError(message) {
        this.elements.errorText.textContent = message;
        this.elements.loadingSpinner.classList.add('hidden');
        this.elements.weatherCard.classList.add('hidden');
        this.elements.errorMessage.classList.remove('hidden');
        
        // Auto-hide error after 5 seconds
        setTimeout(() => {
            this.clearError();
        }, 5000);
    }

    clearError() {
        this.elements.errorMessage.classList.add('hidden');
    }

    animateFloatingElements() {
        const floatingElements = document.querySelectorAll('.floating-element');
        
        floatingElements.forEach((element, index) => {
            // Random starting positions
            element.style.top = Math.random() * 80 + '%';
            element.style.left = Math.random() * 80 + '%';
            
            // Random animation delays
            element.style.animationDelay = Math.random() * 3 + 's';
            
            // Add continuous movement
            this.animateElement(element, index);
        });
    }

    animateElement(element, index) {
        const moveElement = () => {
            const maxX = window.innerWidth - 100;
            const maxY = window.innerHeight - 100;
            
            const newX = Math.random() * maxX;
            const newY = Math.random() * maxY;
            
            element.style.transition = `all ${3 + Math.random() * 4}s ease-in-out`;
            element.style.transform = `translate(${newX}px, ${newY}px) rotate(${Math.random() * 360}deg)`;
        };
        
        // Initial movement
        setTimeout(moveElement, index * 1000);
        
        // Continuous movement
        setInterval(moveElement, (5 + Math.random() * 5) * 1000);
    }

    // Temperature conversion utilities
    celsiusToFahrenheit(celsius) {
        return (celsius * 9/5) + 32;
    }

    fahrenheitToCelsius(fahrenheit) {
        return (fahrenheit - 32) * 5/9;
    }

    // Enhanced error handling
    handleApiError(error) {
        console.error('API Error:', error);
        
        if (error.message.includes('404')) {
            return 'City not found! Please check the spelling and try again. 🔍';
        } else if (error.message.includes('401')) {
            return 'API key error! Please check your OpenWeatherMap API key. 🔑';
        } else if (error.message.includes('429')) {
            return 'Too many requests! Please wait a moment and try again. ⏰';
        } else {
            return 'Network error! Please check your connection and try again. 🌐';
        }
    }

    // Weather advice based on conditions
    getWeatherAdvice(weatherMain, temp) {
        const advice = {
            'clear': temp > 25 ? '☀️ Perfect weather for outdoor activities! Don\'t forget sunscreen!' : 
                               '🌤️ Beautiful clear day! Great time for a walk!',
            'clouds': '☁️ Partly cloudy day. Perfect for any outdoor plans!',
            'rain': '🌧️ Don\'t forget your umbrella! Stay dry and cozy!',
            'thunderstorm': '⛈️ Stay indoors and enjoy the dramatic sky show!',
            'snow': '❄️ Winter wonderland! Perfect for hot cocoa and warm clothes!',
            'mist': '🌫️ Visibility might be low. Drive carefully!',
            'fog': '🌫️ Mysterious foggy weather. Take it slow on the roads!'
        };
        
        return advice[weatherMain.toLowerCase()] || '🌈 Have a wonderful day!';
    }

    // Add weather advice to display
    displayWeatherAdvice(weatherMain, temp) {
        const advice = this.getWeatherAdvice(weatherMain, temp);
        
        // Create advice element if it doesn't exist
        let adviceElement = document.getElementById('weatherAdvice');
        if (!adviceElement) {
            adviceElement = document.createElement('div');
            adviceElement.id = 'weatherAdvice';
            adviceElement.className = 'weather-advice';
            this.elements.weatherCard.appendChild(adviceElement);
        }
        
        adviceElement.innerHTML = `<p>💡 ${advice}</p>`;
    }

    // Enhanced search with popular cities
    initializePopularCities() {
        const popularCities = [
            'London', 'New York', 'Tokyo', 'Paris', 'Sydney',
            'Mumbai', 'Berlin', 'Cairo', 'Rio de Janeiro', 'Moscow'
        ];

        const suggestionsContainer = document.createElement('div');
        suggestionsContainer.className = 'city-suggestions hidden';
        suggestionsContainer.id = 'citySuggestions';
        
        popularCities.forEach(city => {
            const cityBtn = document.createElement('button');
            cityBtn.textContent = `🏙️ ${city}`;
            cityBtn.className = 'city-suggestion-btn';
            cityBtn.addEventListener('click', () => {
                this.elements.cityInput.value = city;
                this.handleSearch();
                suggestionsContainer.classList.add('hidden');
            });
            suggestionsContainer.appendChild(cityBtn);
        });

        this.elements.cityInput.parentNode.appendChild(suggestionsContainer);

        // Show suggestions on focus
        this.elements.cityInput.addEventListener('focus', () => {
            if (!this.elements.cityInput.value) {
                suggestionsContainer.classList.remove('hidden');
            }
        });

        // Hide suggestions on blur
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                suggestionsContainer.classList.add('hidden');
            }
        });
    }

    // Add unit toggle functionality
    addUnitToggle() {
        // Remove existing toggle if it exists
        const existingToggle = document.getElementById('unitToggle');
        if (existingToggle) {
            existingToggle.parentNode.remove();
        }

        const toggleContainer = document.createElement('div');
        toggleContainer.className = 'unit-toggle';
        toggleContainer.innerHTML = `
            <button id="unitToggle" class="unit-btn">°F</button>
        `;
        
        this.elements.weatherCard.appendChild(toggleContainer);
        
        const unitToggle = document.getElementById('unitToggle');
        let isCelsius = true;
        
        unitToggle.addEventListener('click', () => {
            const tempElement = this.elements.temperature;
            const feelsLikeElement = this.elements.feelsLike;
            
            if (isCelsius) {
                // Convert to Fahrenheit
                const celsiusTemp = parseInt(tempElement.textContent);
                const celsiusFeels = parseInt(feelsLikeElement.textContent);
                
                tempElement.textContent = Math.round(this.celsiusToFahrenheit(celsiusTemp));
                feelsLikeElement.textContent = Math.round(this.celsiusToFahrenheit(celsiusFeels));
                
                document.querySelector('.temp-unit').textContent = '°F';
                document.querySelector('.temp-range span').innerHTML = 
                    `🌡️ Feels like ${feelsLikeElement.textContent}°F`;
                
                unitToggle.textContent = '°C';
                isCelsius = false;
            } else {
                // Convert to Celsius
                const fahrenheitTemp = parseInt(tempElement.textContent);
                const fahrenheitFeels = parseInt(feelsLikeElement.textContent);
                
                tempElement.textContent = Math.round(this.fahrenheitToCelsius(fahrenheitTemp));
                feelsLikeElement.textContent = Math.round(this.fahrenheitToCelsius(fahrenheitFeels));
                
                document.querySelector('.temp-unit').textContent = '°C';
                document.querySelector('.temp-range span').innerHTML = 
                    `🌡️ Feels like ${feelsLikeElement.textContent}°C`;
                
                unitToggle.textContent = '°F';
                isCelsius = true;
            }
        });
    }
}

// Initialize the weather dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const weatherDashboard = new WeatherDashboard();
    
    // Add some initial demo cities for quick testing
    const demoCities = ['London', 'New York', 'Tokyo', 'Paris', 'Mumbai'];
    console.log('🌤️ Weather Dashboard loaded! Try searching for:', demoCities.join(', '));
    
    // Optional: Auto-load weather for user's location (requires geolocation)
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('📍 Location detected, but city search is preferred for demo');
            },
            (error) => {
                console.log('📍 Location access denied, manual search available');
            }
        );
    }
});

// Add custom styles for new elements
const additionalStyles = `
    .weather-advice {
        background: rgba(255,255,255,0.1);
        padding: 15px;
        border-radius: 15px;
        margin-top: 20px;
        text-align: center;
        animation: fadeIn 1s ease-out;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.2);
    }
    
    .weather-advice p {
        margin: 0;
        font-size: 1rem;
        color: rgba(255,255,255,0.9);
    }
    
    .city-suggestions {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: rgba(255,255,255,0.95);
        border-radius: 15px;
        padding: 10px;
        margin-top: 5px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.3);
        z-index: 100;
        animation: fadeInUp 0.3s ease-out;
    }
    
    .city-suggestion-btn {
        background: rgba(0,0,0,0.1);
        border: none;
        padding: 8px 12px;
        border-radius: 20px;
        color: #333;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.3s ease;
    }
    
    .city-suggestion-btn:hover {
        background: rgba(0,0,0,0.2);
        transform: translateY(-2px);
    }
    
    .unit-toggle {
        text-align: center;
        margin-top: 15px;
    }
    
    .unit-btn {
        background: rgba(255,255,255,0.2);
        border: 2px solid rgba(255,255,255,0.3);
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
    }
    
    .unit-btn:hover {
        background: rgba(255,255,255,0.3);
        transform: scale(1.05);
    }
    
    .search-container {
        position: relative;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);