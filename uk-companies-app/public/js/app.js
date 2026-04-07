document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const apiKeyInput = document.getElementById('apiKey');
    const resultsGrid = document.getElementById('resultsGrid');
    const loader = document.getElementById('loader');
    const errorMsg = document.getElementById('errorMsg');
    const statusMsg = document.getElementById('statusMsg');

    // Make mock search trigger on enter
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    searchBtn.addEventListener('click', performSearch);

    async function performSearch() {
        const query = searchInput.value.trim();
        const apiKey = apiKeyInput.value.trim();

        if (!query) {
            showError('Please enter a company name or number to search.');
            return;
        }

        hideMessages();
        showLoader();
        resultsGrid.innerHTML = '';

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: {
                    'x-api-key': apiKey || ''
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch data');
            }

            if (data.mockData) {
                showInfo('Showing results from mock dataset. Enter an API key in the sidebar for live UK Companies House data.');
            } else if (data.total_results > 0) {
                showInfo(`Found ${data.total_results} result(s) from UK Companies House.`);
            }

            renderResults(data.items || []);
        } catch (err) {
            showError(`<i class="fa-solid fa-triangle-exclamation"></i> Error: ${err.message}`);
        } finally {
            hideLoader();
        }
    }

    function renderResults(items) {
        if (items.length === 0) {
            resultsGrid.innerHTML = `
                <div class="message" style="grid-column: 1 / -1; justify-content: center; background: transparent;">
                    <i class="fa-solid fa-folder-open" style="font-size: 2rem; color: var(--text-muted);"></i>
                    <p style="color: var(--text-muted); font-size: 1.1rem;">No companies found matching your search.</p>
                </div>
            `;
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'company-card';

            const statusClass = item.company_status === 'active' ? 'status-active' : 
                              (item.company_status ? 'status-dissolved' : 'status-badge');

            // Format Creation Date
            let dateStr = "Unknown";
            if (item.date_of_creation) {
                const d = new Date(item.date_of_creation);
                dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
            }

            card.innerHTML = `
                <div class="card-header">
                    <h3 class="company-name">${item.title}</h3>
                    <span class="status-badge ${statusClass}">${item.company_status || 'Unknown'}</span>
                </div>
                <div class="card-body">
                    <div class="detail-row">
                        <i class="fa-regular fa-building"></i>
                        <div class="detail-content">
                            <h4>Company Type</h4>
                            <p>${formatType(item.company_type || 'N/A')}</p>
                        </div>
                    </div>
                    <div class="detail-row">
                        <i class="fa-regular fa-calendar-alt"></i>
                        <div class="detail-content">
                            <h4>Incorporation Date</h4>
                            <p>${dateStr}</p>
                        </div>
                    </div>
                    <div class="detail-row">
                        <i class="fa-solid fa-location-dot"></i>
                        <div class="detail-content">
                            <h4>Registered Address</h4>
                            <p>${item.address_snippet || 'No address provided'}</p>
                        </div>
                    </div>
                    <div class="detail-row">
                        <i class="fa-solid fa-hashtag"></i>
                        <div class="detail-content">
                            <h4>Company Details</h4>
                            <p>${item.description || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            `;
            
            resultsGrid.appendChild(card);
        });
    }

    function formatType(type) {
        return type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    function showLoader() {
        loader.classList.remove('hidden');
    }

    function hideLoader() {
        loader.classList.add('hidden');
    }

    function showError(msg) {
        errorMsg.innerHTML = msg;
        errorMsg.classList.remove('hidden');
    }

    function showInfo(msg) {
        statusMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${msg}`;
        statusMsg.classList.remove('hidden');
    }

    function hideMessages() {
        errorMsg.classList.add('hidden');
        statusMsg.classList.add('hidden');
    }
    
    // Initial dummy search query
    setTimeout(() => {
        searchInput.value = 'Tesco';
        performSearch();
    }, 500);
});
