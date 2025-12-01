export default async function handler(req, res) {
  // Enable CORS for all origins
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get query parameters from the request
    const { search_query, start = '0', max_results = '20' } = req.query;

    if (!search_query) {
      return res.status(400).json({ error: 'search_query parameter is required' });
    }

    // Build arXiv API URL
    const arxivUrl = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(search_query)}&start=${start}&max_results=${max_results}`;
    
    console.log('Fetching from arXiv:', arxivUrl);

    // Fetch from arXiv API
    const response = await fetch(arxivUrl, {
      headers: {
        'User-Agent': 'Scholarly-Insight-App/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`arXiv API returned status ${response.status}`);
    }

    const data = await response.text();
    
    console.log('Successfully fetched data, length:', data.length);

    // Return the XML data with proper content type
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(data);

  } catch (error) {
    console.error('Error in arXiv proxy:', error);
    res.status(500).json({ 
      error: 'Failed to fetch from arXiv API', 
      details: error.message 
    });
  }
}
