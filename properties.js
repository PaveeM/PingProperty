// Web App URL from Google Apps Script
const sheetURL = 'https://script.google.com/macros/s/AKfycbwW4GAsbTCa54NZhCXX1Q8jl040hlJL4ItqgA0PeePgYj730YXh4u42xWGuBVU7UPbO/exec';

// Function to fetch and display properties
async function fetchProperties()
{
    try
    {
        const response = await fetch(sheetURL);
        const properties = await response.json();
        const isSalePage = window.location.pathname.includes('for-sale');
        const filteredProperties = properties.filter(prop =>
            isSalePage ? prop.Type === 'Sale' : prop.Type === 'Rent'
        );

        // Display properties immediately on page load
        displayProperties(filteredProperties);

        // Setup filters for user interaction
        setupFilters(properties);
    }
    catch (error)
    {
        console.error('Error fetching properties:', error);
        document.querySelector('.properties').innerHTML =
            '<p>Error loading properties. Please try again later.</p>';
    }
}

// Function to display properties in the HTML
function displayProperties(properties)
{
    const container = document.querySelector('.properties');

    if (properties.length === 0)
    {
        container.innerHTML = '<p>No properties found.</p>';
        return;
    }

    container.innerHTML = properties.map(property => `
        <div class="property-card">
            <div class="property-img" style="background-image: url('${property.ImageURL || 'https://via.placeholder.com/300x169'}');"></div>
            <div class="property-info">
                <div class="property-badges">
                    <span class="badge">For ${property.SaleOrRent}</span>
                    <span class="badge">${property.Type}</span>
                </div>
                <h3>${property.Title}</h3>
                <hr class="property-divider">
                <div class="property-detail-row">
                    <span class="detail-icon">📍</span>
                    <span>${property.Location}</span>
                </div>
                ${(property.Bedrooms > 0 || property.Bathrooms > 0 || property.Area) ? `
                <div class="property-detail-row">
                    <span class="detail-icon">🏠</span>
                    <span>
                        ${property.Bedrooms > 0 ? property.Bedrooms + ' Bed' : ''}${property.Bedrooms > 0 && property.Bathrooms > 0 ? ' &nbsp;|&nbsp; ' : ''}${property.Bathrooms > 0 ? property.Bathrooms + ' Bath' : ''}${(property.Bedrooms > 0 || property.Bathrooms > 0) && property.Area ? ' &nbsp;|&nbsp; ' : ''}${property.Area ? property.Area + ' ตารางวา (SQM)' : ''}
                    </span>
                </div>` : ''}
                <div class="property-detail-row property-price-row">
                    <span class="detail-icon">💰</span>
                    <span class="price">฿${Number(property.Price).toLocaleString()}${property.SaleOrRent === 'Rent' ? ' /month' : ''}</span>
                </div>
                <a href="property-detail.html?id=${property.id}" class="btn view-detail-btn" data-property='${encodeURIComponent(JSON.stringify(property))}'>View Details</a>
            </div>
        </div>
    `).join('');

    // Add event listeners to "View Details" buttons
    document.querySelectorAll('.view-detail-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Store property data in sessionStorage
            sessionStorage.setItem('selectedProperty', this.getAttribute('data-property'));
        });
    });
}

// Setup filters for dynamic interaction
function setupFilters(properties)
{
    const priceFilter = document.querySelector('[name="price"]');
    const bedsFilter = document.querySelector('[name="beds"]');
    const typeFilter = document.querySelector('[name="type"]');
    const saleRentFilter = document.querySelector('[name="saleRentFilter"]');

    // Function to apply filters and update the displayed properties
    function applyFilters()
    {
        const priceValue = priceFilter.value;
        const bedsValue = bedsFilter.value;
        const typeValue = typeFilter.value;
        const saleRentValue = saleRentFilter.value;

        const filtered = properties.filter(property =>
        {
            return (
                (priceValue === 'any' || checkPrice(property.Price, priceValue)) &&
                (bedsValue === 'any' || checkBeds(property.Bedrooms, bedsValue)) &&
                (typeValue === 'any' || checkType(property.Type, typeValue)) &&
                (saleRentValue === 'any' || checkSaleRent(property.SaleOrRent, saleRentValue))
            );
        });

        displayProperties(filtered);
    }

    // Add event listeners to filter dropdowns
    priceFilter.addEventListener('change', applyFilters);
    bedsFilter.addEventListener('change', applyFilters);
    typeFilter.addEventListener('change', applyFilters);
    saleRentFilter.addEventListener('change', applyFilters);

    // Apply filters on page load
    applyFilters();
}

// Helper function to filter by price
function checkPrice(price, filter)
{
    if (filter === '0-200')
    {
        return price <= 200000;
    }
    if (filter === '200-400')
    {
        return price > 200000 && price <= 400000;
    }
    if (filter === '400+')
    {
        return price > 400000;
    }
    return true;
}

// Helper function to filter by bedrooms
function checkBeds(beds, filter)
{
    if (filter === '1+')
    {
        return beds >= 1;
    }
    if (filter === '2+')
    {
        return beds >= 2;
    }
    if (filter === '3+')
    {
        return beds >= 3;
    }
    if (filter === '4+')
    {
        return beds >= 4;
    }
    return true;
}

//Helper function to filter by property type
function checkType(type, filter)
{
    console.log('Type:', type, 'Filter:', filter); 
    if (filter === 'any')
    {
        return true; 
    }
    return type.trim().toLowerCase() === filter.trim().toLowerCase();
}

//Helper function to filter by sale/rent
function checkSaleRent(type, filter)
{
    console.log('Type:', type, 'Filter:', filter); // Debugging
    if (filter === 'any')
    {
        return true;
    }
    return type.trim().toLowerCase() === filter.trim().toLowerCase();
}

// Fetch properties when the page loads
document.addEventListener('DOMContentLoaded', fetchProperties);