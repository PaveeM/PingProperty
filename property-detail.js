// Get the property ID from the URL
const urlParams = new URLSearchParams(window.location.search);
const rawPropertyId = urlParams.get('id'); 
const propertyId = rawPropertyId ? Number(rawPropertyId) : null; // Convert to number if valid

// Fetch property data
async function fetchPropertyDetails()
{
    try
    {
        const response = await fetch('https://script.google.com/macros/s/AKfycbwW4GAsbTCa54NZhCXX1Q8jl040hlJL4ItqgA0PeePgYj730YXh4u42xWGuBVU7UPbO/exec'); // Replace with your API URL
        const properties = await response.json();

        if (!propertyId || isNaN(propertyId))
        {
            document.getElementById('property-detail').innerHTML = '<p>Invalid or missing property ID in the URL.</p>';
            return;
        }

        // Find the property with the matching ID
        const property = properties.find(prop => prop.id === propertyId); 

        if (!property)
        {
            document.getElementById('property-detail').innerHTML = '<p>Property not found.</p>';
            return;
        }

        // Display property details
        document.getElementById('property-detail').innerHTML = `
            <div class="property-detail-card">
                <div class="property-img" style="background-image: url('${property.ImageURL || 'https://via.placeholder.com/600x400'}');"></div>
                <div class="property-info">
                    <h1>${property.Title}</h1>
                    <p>${property.Description || 'No description available.'}</p>
                    <p><strong>Type:</strong> ${property.Type}</p>
                    <p><strong>Location:</strong> ${property.Location}</p>
                    <p><strong>Price:</strong> $${Number(property.Price).toLocaleString()}</p>
                    <p><strong>Bedrooms:</strong> ${property.Bedrooms}</p>
                    <p><strong>Bathrooms:</strong> ${property.Bathrooms}</p>
                    <p><strong>Area:</strong> ${property.Area} sqm</p>
                    <p><strong>House Detail:</strong> ${property.HouseDetail}</p>
                </div>
            </div>
        `;
    }
    catch (error)
    {
        console.error('Error fetching property details:', error);
        document.getElementById('property-detail').innerHTML = '<p>Error loading property details. Please try again later.</p>';
    }
}
// Load property details on page load
fetchPropertyDetails();