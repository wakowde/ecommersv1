// Enhanced Search functionality (replace the existing initProductSearch function in script.js)
function initProductSearch() {
  // Create search input with enhanced styling
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.id = 'product-search';
  searchInput.placeholder = 'Search products by name or category...';
  searchInput.style.cssText = `
    padding: 16px 20px;
    border-radius: 12px;
    border: 1px solid rgba(255,255,255,0.1);
    background: var(--glass);
    backdrop-filter: blur(10px);
    color: inherit;
    font-family: inherit;
    font-size: 16px;
    margin-bottom: 40px;
    width: 100%;
    max-width: 500px;
    display: block;
    margin-left: auto;
    margin-right: auto;
    transition: all 0.3s ease;
  `;
  
  // Add search to products section
  const productsSection = document.querySelector('.products .container');
  if (productsSection) {
    const lede = productsSection.querySelector('.lede');
    if (lede) {
      lede.parentNode.insertBefore(searchInput, lede.nextSibling);
    }
  }

  // Add focus styles
  searchInput.addEventListener('focus', function() {
    this.style.borderColor = 'var(--accent4)';
    this.style.background = 'var(--glass-strong)';
    this.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1), 0 8px 25px rgba(0,0,0,0.1)';
    this.style.transform = 'translateY(-2px)';
  });

  searchInput.addEventListener('blur', function() {
    this.style.borderColor = 'rgba(255,255,255,0.1)';
    this.style.background = 'var(--glass)';
    this.style.boxShadow = 'none';
    this.style.transform = 'translateY(0)';
  });

  // Enhanced search functionality with category filtering
  searchInput.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    // Get all category sections and product cards
    const categoryDivs = document.querySelectorAll('.category-section');
    const allProductCards = document.querySelectorAll('.product-card:not(.empty-slot)');
    
    if (searchTerm === '') {
      // Show all categories and products when search is empty
      categoryDivs.forEach(category => {
        category.style.display = 'block';
      });
      allProductCards.forEach(card => {
        card.style.display = 'flex';
      });
      return;
    }

    // Track which categories have matching products
    const categoriesWithMatches = new Set();
    
    // Search through all products
    allProductCards.forEach(card => {
      const title = card.querySelector('.product-title')?.textContent.toLowerCase() || '';
      const description = card.querySelector('.product-description')?.textContent.toLowerCase() || '';
      
      // Check if product matches search term
      const productMatches = title.includes(searchTerm) || description.includes(searchTerm);
      
      if (productMatches) {
        card.style.display = 'flex';
        // Find which category this product belongs to
        const parentCategory = card.closest('.category-section');
        if (parentCategory) {
          categoriesWithMatches.add(parentCategory);
        }
      } else {
        card.style.display = 'none';
      }
    });

    // Also check if search term matches category names
    categoryDivs.forEach(category => {
      const categoryTitle = category.querySelector('.category-title')?.textContent.toLowerCase() || '';
      
      // If category name matches, add it to categories with matches
      if (categoryTitle.includes(searchTerm)) {
        categoriesWithMatches.add(category);
        // Show all products in this category
        const categoryProducts = category.querySelectorAll('.product-card:not(.empty-slot)');
        categoryProducts.forEach(card => {
          card.style.display = 'flex';
        });
      }
    });

    // Show/hide categories based on matches
    categoryDivs.forEach(category => {
      if (categoriesWithMatches.has(category)) {
        category.style.display = 'block';
        
        // Add search highlight animation
        category.style.animation = 'searchHighlight 0.5s ease';
        setTimeout(() => {
          category.style.animation = '';
        }, 500);
      } else {
        category.style.display = 'none';
      }
    });

    // Show "no results" message if no categories match
    showSearchResults(categoriesWithMatches.size, searchTerm);
  });

  // Add search highlight animation CSS
  if (!document.getElementById('search-styles')) {
    const style = document.createElement('style');
    style.id = 'search-styles';
    style.textContent = `
      @keyframes searchHighlight {
        0% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
        100% { transform: translateY(0); }
      }
      
      .search-results-message {
        text-align: center;
        padding: 40px 20px;
        background: var(--glass);
        backdrop-filter: blur(20px);
        border-radius: 16px;
        border: 1px solid rgba(255,255,255,0.1);
        margin: 40px auto;
        max-width: 600px;
      }
      
      .search-results-message h3 {
        color: var(--muted);
        font-size: 24px;
        margin: 0 0 16px;
        font-weight: 600;
      }
      
      .search-results-message p {
        color: var(--muted);
        font-size: 16px;
        margin: 0;
        opacity: 0.8;
      }
      
      .search-clear-btn {
        background: linear-gradient(135deg, var(--accent4), var(--accent5));
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        margin-top: 20px;
        transition: all 0.3s ease;
      }
      
      .search-clear-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
      }
    `;
    document.head.appendChild(style);
  }
}

// Function to show search results summary
function showSearchResults(matchCount, searchTerm) {
  // Remove existing results message
  const existingMessage = document.querySelector('.search-results-message');
  if (existingMessage) {
    existingMessage.remove();
  }

  const productsContainer = document.querySelector('.products .container');
  if (!productsContainer) return;

  if (matchCount === 0 && searchTerm) {
    // Create "no results" message
    const noResultsDiv = document.createElement('div');
    noResultsDiv.className = 'search-results-message';
    noResultsDiv.innerHTML = `
      <h3>No products found</h3>
      <p>No products match "${searchTerm}". Try searching with different keywords.</p>
      <button class="search-clear-btn" onclick="clearProductSearch()">Clear Search</button>
    `;
    
    // Insert after the search input
    const searchInput = document.getElementById('product-search');
    if (searchInput) {
      searchInput.parentNode.insertBefore(noResultsDiv, searchInput.nextSibling);
    }
  } else if (matchCount > 0 && searchTerm) {
    // Create results summary
    const resultsDiv = document.createElement('div');
    resultsDiv.className = 'search-results-message';
    resultsDiv.style.background = 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1))';
    resultsDiv.innerHTML = `
      <h3>Search Results</h3>
      <p>Found ${matchCount} ${matchCount === 1 ? 'category' : 'categories'} matching "${searchTerm}"</p>
      <button class="search-clear-btn" onclick="clearProductSearch()">Show All Products</button>
    `;
    
    // Insert after the search input
    const searchInput = document.getElementById('product-search');
    if (searchInput) {
      searchInput.parentNode.insertBefore(resultsDiv, searchInput.nextSibling);
    }
  }
}

// Global function to clear search
window.clearProductSearch = function() {
  const searchInput = document.getElementById('product-search');
  if (searchInput) {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input'));
  }
};

// Add product search suggestions based on available products
function addSearchSuggestions() {
  const searchInput = document.getElementById('product-search');
  if (!searchInput) return;

  // Get all product names for suggestions
  const productNames = [];
  const categoryNames = ['UPS', 'CCTV', 'Smartphones', 'Desktop Computers'];
  
  document.querySelectorAll('.product-card:not(.empty-slot) .product-title').forEach(title => {
    productNames.push(title.textContent.trim());
  });

  const allSuggestions = [...productNames, ...categoryNames];

  searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Focus out to trigger search
      this.blur();
    }
  });

  // Add placeholder cycling for better UX
  const placeholders = [
    'Search products by name or category...',
    'Try: "Xiaomi", "UPS", "CCTV", "Desktop"...',
    'Search: "Samsung Galaxy", "APC Smart", "Hikvision"...'
  ];
  
  let placeholderIndex = 0;
  setInterval(() => {
    if (searchInput && searchInput !== document.activeElement && !searchInput.value) {
      searchInput.placeholder = placeholders[placeholderIndex];
      placeholderIndex = (placeholderIndex + 1) % placeholders.length;
    }
  }, 3000);
}

// Update the main initialization to include the new search
document.addEventListener('DOMContentLoaded', function() {
  // ... existing code ...
  
  // Replace the existing initProductSearch() call with:
  setTimeout(() => {
    initProductSearch();
    addSearchSuggestions();
  }, 500); // Small delay to ensure DOM is fully loaded
  
  // ... rest of existing code ...
});