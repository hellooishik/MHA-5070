const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Mock data fallback
const mockCompanies = [
  {
    title: "TESCO PLC",
    description: "00445790 - Incorporated on 27 November 1947",
    address_snippet: "Tesco House Shire Park, Kestrel Way, Welwyn Garden City, AL7 1GA",
    company_type: "plc",
    company_status: "active",
    date_of_creation: "1947-11-27",
  },
  {
    title: "BP P.L.C.",
    description: "00054251 - Incorporated on 14 April 1909",
    address_snippet: "1 St James's Square, London, SW1Y 4PD",
    company_type: "plc",
    company_status: "active",
    date_of_creation: "1909-04-14",
  },
  {
    title: "UNILEVER PLC",
    description: "00041424 - Incorporated on 21 June 1894",
    address_snippet: "Port Sunlight, Wirral, Merseyside, CH62 4WH",
    company_type: "plc",
    company_status: "active",
    date_of_creation: "1894-06-21",
  },
  {
    title: "ASTRAZENECA PLC",
    description: "02722826 - Incorporated on 17 June 1992",
    address_snippet: "1 Francis Crick Avenue, Cambridge Biomedical Campus, Cambridge, CB2 0AA",
    company_type: "plc",
    company_status: "active",
    date_of_creation: "1992-06-17",
  }
];

// Proxy API route
app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    const apiKey = req.headers['x-api-key'];

    if (!query) {
        return res.status(400).json({ error: 'Search query is required' });
    }

    // Use mock data if no API key is provided
    if (!apiKey) {
        console.log(`[Mock Mode] Searching for ${query}`);
        const results = mockCompanies.filter(c => c.title.toLowerCase().includes(query.toLowerCase()));
        return res.json({
            items: results.length > 0 ? results : [],
            total_results: results.length,
            mockData: true
        });
    }

    // Actual Companies House API Request
    try {
        const auth = Buffer.from(apiKey + ':').toString('base64');
        const response = await axios.get(`https://api.company-information.service.gov.uk/search/companies?q=${encodeURIComponent(query)}`, {
            headers: {
                'Authorization': `Basic ${auth}`
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('API Error:', error.response ? error.response.data : error.message);
        res.status(error.response ? error.response.status : 500).json({
            error: 'Failed to fetch external data',
            details: error.response ? error.response.data : error.message
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
