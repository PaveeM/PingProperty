function splitThaiEnglish(text) {
    if (!text) return ['', ''];
    const match = text.match(/[฀-๿]\s+[A-Z]/);
    if (!match) return [text, ''];
    const thaiPart = text.substring(0, match.index + 1).trim();
    const englishPart = text.substring(match.index + 1).trimStart();
    return [thaiPart, englishPart];
}

// Get the property ID from the URL
const urlParams = new URLSearchParams(window.location.search);
const rawPropertyId = urlParams.get('id');
const propertyId = rawPropertyId ? Number(rawPropertyId) : null; // Convert to number if valid

function renderPropertyDetail(property)
{
    document.getElementById('property-detail').innerHTML = `
        <div class="property-detail-card">
            <div class="property-info">
                <h1>${property.Title}</h1>
                <p><strong>Type:</strong> ${property.Type}</p>
                <p><strong>Location:</strong> ${property.Location}</p>
                <p><strong>Price:</strong> ฿${Number(property.Price).toLocaleString()}${property.SaleOrRent === 'Rent' ? '/month' : ''}</p>
                <p><strong>Bedrooms:</strong> ${property.Bedrooms}</p>
                <p><strong>Bathrooms:</strong> ${property.Bathrooms}</p>
                <p><strong>Area:</strong> ${property.Area} sqm</p>
                ${(() => {
                    const [thaiDetail, englishDetail] = splitThaiEnglish(property.HouseDetail);
                    return `
                <div class="house-detail-section">
                    <p><strong>House Detail:</strong></p>
                    <p class="detail-thai">${thaiDetail}</p>
                    ${englishDetail ? `<p class="detail-english">${englishDetail}</p>` : ''}
                </div>`;
                })()}
            </div>
            <div id="photo-gallery" class="photo-gallery"></div>
        </div>
    `;

    // Display photo slider (same as before)
    const galleryContainer = document.getElementById('photo-gallery');
    const imageUrls = Object.keys(property)
        .filter(key => key.startsWith('ImageURL') && property[key])
        .map(key => property[key]);
    if (imageUrls.length > 0)
    {
        galleryContainer.innerHTML = `
            <div class="slider">
                <div class="slider-wrapper">
                    ${imageUrls.map(url => `
                        <div class="slider-item">
                            <img src="${url}" alt="Property Image" class="slider-image">
                        </div>
                    `).join('')}
                </div>
                <button class="slider-button prev">❮</button>
                <button class="slider-button next">❯</button>
            </div>
            <div class="thumbnail-container">
                ${imageUrls.map((url, index) => `
                    <img src="${url}" alt="Thumbnail" class="thumbnail-image" data-index="${index}">
                `).join('')}
            </div>
        `;
        // Slider functionality
        const sliderWrapper = galleryContainer.querySelector('.slider-wrapper');
        const prevButton = galleryContainer.querySelector('.prev');
        const nextButton = galleryContainer.querySelector('.next');
        const thumbnails = galleryContainer.querySelectorAll('.thumbnail-image');
        let currentIndex = 0;

        function updateSlider()
        {
            const offset = -currentIndex * 100;
            sliderWrapper.style.transform = `translateX(${offset}%)`;
            thumbnails.forEach((thumb, index) =>
            {
                thumb.classList.toggle('active', index === currentIndex);
            });
        }

        prevButton.addEventListener('click', () =>
        {
            currentIndex = (currentIndex > 0) ? currentIndex - 1 : imageUrls.length - 1;
            updateSlider();
        });

        nextButton.addEventListener('click', () =>
        {
            currentIndex = (currentIndex < imageUrls.length - 1) ? currentIndex + 1 : 0;
            updateSlider();
        });

        thumbnails.forEach(thumb =>
        {
            thumb.addEventListener('click', () =>
            {
                currentIndex = Number(thumb.dataset.index);
                updateSlider();
            });
        });

        // Initialize slider
        updateSlider();
    }
    else
    {
        galleryContainer.innerHTML = '<p>No additional photos available.</p>';
    }
}

async function fetchPropertyDetails()
{
    // Try to get property from sessionStorage first
    const propertyStr = sessionStorage.getItem('selectedProperty');
    if (propertyStr)
    {
        try
        {
            const property = JSON.parse(decodeURIComponent(propertyStr));
            if (property && property.id === propertyId)
            {
                renderPropertyDetail(property);
                return;
            }
        }
        catch (e)
        {
            // Ignore and fallback to fetch
        }
    }

    // Fallback: fetch from API if not found in sessionStorage
    try
    {
        const response = await fetch('https://script.google.com/macros/s/AKfycbwW4GAsbTCa54NZhCXX1Q8jl040hlJL4ItqgA0PeePgYj730YXh4u42xWGuBVU7UPbO/exec');
        const properties = await response.json();
        const property = properties.find(prop => prop.id === propertyId);
        if (!property)
        {
            document.getElementById('property-detail').innerHTML = '<p>Property not found.</p>';
            return;
        }
        renderPropertyDetail(property);
    }
    catch (error)
    {
        console.error('Error fetching property details:', error);
        document.getElementById('property-detail').innerHTML = '<p>Error loading property details. Please try again later.</p>';
    }
}
// Load property details on page load
fetchPropertyDetails();