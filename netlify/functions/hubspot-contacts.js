// Netlify Function to interact with HubSpot Contacts API
export async function handler(event, context) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { action, apiKey, contacts, contactId, properties } = body;

    if (!apiKey) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'API key is required' })
      };
    }

    const hubspotHeaders = {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    };

    // HubSpot uses api.hubapi.com for all regions - the token routes internally
    const apiDomain = 'api.hubapi.com';
    const baseUrl = `https://${apiDomain}/crm/v3/objects/contacts`;

    switch (action) {
      case 'get-all': {
        // Fetch all contacts with pagination
        let allContacts = [];
        let after = undefined;
        let hasMore = true;

        console.log('Using API domain:', apiDomain);
        console.log('Base URL:', baseUrl);

        while (hasMore) {
          const url = new URL(baseUrl);
          url.searchParams.append('limit', '100');
          url.searchParams.append('properties', 'firstname,lastname,email,phone,company,jobtitle,address,city,state,zip,country,lifecyclestage,hs_lead_status');
          if (after) {
            url.searchParams.append('after', after);
          }

          console.log('Fetching from:', url.toString());

          const response = await fetch(url.toString(), {
            method: 'GET',
            headers: hubspotHeaders
          });

          console.log('Response status:', response.status);

          if (!response.ok) {
            const errorText = await response.text();
            console.log('Error response:', errorText);
            let errorData;
            try {
              errorData = JSON.parse(errorText);
            } catch (e) {
              errorData = { message: errorText };
            }
            throw new Error(errorData.message || `API Error: ${response.status} - ${errorText}`);
          }

          const data = await response.json();
          allContacts = [...allContacts, ...data.results];

          if (data.paging?.next?.after) {
            after = data.paging.next.after;
          } else {
            hasMore = false;
          }

          // Safety limit to prevent infinite loops
          if (allContacts.length > 10000) {
            hasMore = false;
          }
        }

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ contacts: allContacts, total: allContacts.length })
        };
      }

      case 'create': {
        // Create a single contact
        const response = await fetch(baseUrl, {
          method: 'POST',
          headers: hubspotHeaders,
          body: JSON.stringify({ properties })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to create contact');
        }

        const data = await response.json();
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(data)
        };
      }

      case 'create-batch': {
        // Create multiple contacts in batch
        const batchSize = 100;
        const results = { created: [], errors: [] };

        for (let i = 0; i < contacts.length; i += batchSize) {
          const batch = contacts.slice(i, i + batchSize);
          const inputs = batch.map(contact => ({ properties: contact }));

          const response = await fetch(`${baseUrl}/batch/create`, {
            method: 'POST',
            headers: hubspotHeaders,
            body: JSON.stringify({ inputs })
          });

          if (!response.ok) {
            const errorData = await response.json();
            results.errors.push({
              batch: Math.floor(i / batchSize) + 1,
              error: errorData.message || 'Batch creation failed'
            });
          } else {
            const data = await response.json();
            results.created.push(...data.results);
          }
        }

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(results)
        };
      }

      case 'update': {
        // Update a single contact
        const response = await fetch(`${baseUrl}/${contactId}`, {
          method: 'PATCH',
          headers: hubspotHeaders,
          body: JSON.stringify({ properties })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to update contact');
        }

        const data = await response.json();
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(data)
        };
      }

      case 'update-batch': {
        // Update multiple contacts in batch
        const batchSize = 100;
        const results = { updated: [], errors: [] };

        for (let i = 0; i < contacts.length; i += batchSize) {
          const batch = contacts.slice(i, i + batchSize);
          const inputs = batch.map(contact => ({
            id: contact.id,
            properties: contact.properties
          }));

          const response = await fetch(`${baseUrl}/batch/update`, {
            method: 'POST',
            headers: hubspotHeaders,
            body: JSON.stringify({ inputs })
          });

          if (!response.ok) {
            const errorData = await response.json();
            results.errors.push({
              batch: Math.floor(i / batchSize) + 1,
              error: errorData.message || 'Batch update failed'
            });
          } else {
            const data = await response.json();
            results.updated.push(...data.results);
          }
        }

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(results)
        };
      }

      default:
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Invalid action' })
        };
    }
  } catch (error) {
    console.error('HubSpot API Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message || 'Internal server error' })
    };
  }
}
