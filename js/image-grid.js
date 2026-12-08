// Sample image URLs
const imageUrls = [
    "image/HITUJI-full.webp",
    "image/SARU-full.webp",
    "image/USAGI-full.webp",
    // Add more image URLs as needed
];

const gridContainer = document.getElementById('grid-container');

// Function to create grid items with images
function createGridItem(imageUrl) {
    const gridItem = document.createElement('div');
    gridItem.classList.add('grid-item');

    const img = document.createElement('img');
    img.src = imageUrl;

    gridItem.appendChild(img);
    gridContainer.appendChild(gridItem);
}

// Populate the grid with images
imageUrls.forEach(createGridItem);
