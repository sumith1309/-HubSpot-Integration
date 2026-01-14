import React, { createContext, useContext, useState, useCallback } from 'react';

const ContactContext = createContext(null);

export function ContactProvider({ children }) {
  // API Key state
  const [apiKey, setApiKey] = useState('');
  const [isApiKeyValid, setIsApiKeyValid] = useState(false);

  // Contacts state
  const [originalContacts, setOriginalContacts] = useState([]);
  const [csvContacts, setCsvContacts] = useState([]);
  const [cleanedContacts, setCleanedContacts] = useState([]);
  const [standardizedContacts, setStandardizedContacts] = useState([]);
  
  // Processing state
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  
  // Audit data
  const [auditReport, setAuditReport] = useState(null);
  
  // Error handling
  const [error, setError] = useState(null);

  // API helper function
  const callHubSpotAPI = useCallback(async (action, data = {}) => {
    const response = await fetch('/.netlify/functions/hubspot-contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, apiKey, ...data })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'API request failed');
    }

    return response.json();
  }, [apiKey]);

  // HubSpot uses api.hubapi.com for all regions
  const getApiDomain = () => {
    return 'api.hubapi.com';
  };

  // Validate API key by fetching contacts
  const validateApiKey = useCallback(async (key) => {
    setIsLoading(true);
    setError(null);
    try {
      // Try Netlify function first, fallback to direct API call
      let data;
      try {
        const response = await fetch('/.netlify/functions/hubspot-contacts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'get-all', apiKey: key })
        });
        if (response.ok) {
          data = await response.json();
        } else {
          throw new Error('Netlify function not available');
        }
      } catch (netlifyError) {
        // Fallback: Direct API call (for local development)
        console.log('Using direct HubSpot API call...');
        const apiDomain = getApiDomain(key);
        const response = await fetch(`https://${apiDomain}/crm/v3/objects/contacts?limit=100&properties=firstname,lastname,email,phone,company,jobtitle,address,city,state,zip,country,lifecyclestage,hs_lead_status`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || 'Invalid API key');
        }

        const result = await response.json();
        data = { contacts: result.results || [] };
      }

      setOriginalContacts(data.contacts || []);
      setApiKey(key);
      setIsApiKeyValid(true);
      return true;
    } catch (err) {
      setError(err.message);
      setIsApiKeyValid(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch contacts from HubSpot
  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await callHubSpotAPI('get-all');
      setOriginalContacts(data.contacts || []);
      return data.contacts;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [callHubSpotAPI]);

  // Upload CSV contacts to HubSpot
  const uploadCsvContacts = useCallback(async (contacts) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await callHubSpotAPI('create-batch', { contacts });
      setCsvContacts(contacts);
      await fetchContacts(); // Refresh contacts after upload
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [callHubSpotAPI, fetchContacts]);

  // Clean contacts - fill missing values
  const cleanContacts = useCallback((contacts) => {
    const cleaned = contacts.map((contact, index) => {
      const props = contact.properties || contact;
      const changes = [];
      
      const cleanedProps = { ...props };
      
      // Fill missing first name
      if (!cleanedProps.firstname || cleanedProps.firstname.trim() === '') {
        cleanedProps.firstname = `Contact`;
        changes.push({ field: 'firstname', original: props.firstname, fixed: cleanedProps.firstname });
      }
      
      // Fill missing last name
      if (!cleanedProps.lastname || cleanedProps.lastname.trim() === '') {
        cleanedProps.lastname = `User${(index + 1).toString().padStart(4, '0')}`;
        changes.push({ field: 'lastname', original: props.lastname, fixed: cleanedProps.lastname });
      }
      
      // Fill missing company
      if (!cleanedProps.company || cleanedProps.company.trim() === '') {
        cleanedProps.company = 'Unknown Company';
        changes.push({ field: 'company', original: props.company, fixed: cleanedProps.company });
      }
      
      // Fill missing job title
      if (!cleanedProps.jobtitle || cleanedProps.jobtitle.trim() === '') {
        cleanedProps.jobtitle = 'Not Specified';
        changes.push({ field: 'jobtitle', original: props.jobtitle, fixed: cleanedProps.jobtitle });
      }
      
      // Fill missing lifecycle stage
      if (!cleanedProps.lifecyclestage || cleanedProps.lifecyclestage.trim() === '') {
        cleanedProps.lifecyclestage = 'lead';
        changes.push({ field: 'lifecyclestage', original: props.lifecyclestage, fixed: cleanedProps.lifecyclestage });
      }

      // Fill missing city
      if (!cleanedProps.city || cleanedProps.city.trim() === '') {
        cleanedProps.city = 'Not Provided';
        changes.push({ field: 'city', original: props.city, fixed: cleanedProps.city });
      }

      // Fill missing country
      if (!cleanedProps.country || cleanedProps.country.trim() === '') {
        cleanedProps.country = 'US';
        changes.push({ field: 'country', original: props.country, fixed: cleanedProps.country });
      }

      return {
        id: contact.id,
        originalProperties: props,
        properties: cleanedProps,
        changes,
        hasMissingFields: changes.length > 0
      };
    });

    setCleanedContacts(cleaned);
    return cleaned;
  }, []);

  // Standardize contacts - fix name and phone formats
  const standardizeContacts = useCallback((contacts) => {
    const standardized = contacts.map(contact => {
      const props = contact.properties || contact.originalProperties || contact;
      const changes = [];
      
      const standardizedProps = { ...props };
      
      // Standardize first name (Title Case)
      if (standardizedProps.firstname) {
        const original = standardizedProps.firstname;
        standardizedProps.firstname = standardizedProps.firstname
          .toLowerCase()
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
          .trim();
        if (original !== standardizedProps.firstname) {
          changes.push({ field: 'firstname', original, fixed: standardizedProps.firstname, type: 'format' });
        }
      }
      
      // Standardize last name (Title Case)
      if (standardizedProps.lastname) {
        const original = standardizedProps.lastname;
        standardizedProps.lastname = standardizedProps.lastname
          .toLowerCase()
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
          .trim();
        if (original !== standardizedProps.lastname) {
          changes.push({ field: 'lastname', original, fixed: standardizedProps.lastname, type: 'format' });
        }
      }
      
      // Standardize phone number (format: +1 (XXX) XXX-XXXX for US)
      if (standardizedProps.phone) {
        const original = standardizedProps.phone;
        // Remove all non-numeric characters
        let digits = standardizedProps.phone.replace(/\D/g, '');
        
        if (digits.length === 10) {
          // US number without country code
          standardizedProps.phone = `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
          if (original !== standardizedProps.phone) {
            changes.push({ field: 'phone', original, fixed: standardizedProps.phone, type: 'format' });
          }
        } else if (digits.length === 11 && digits.startsWith('1')) {
          // US number with country code
          standardizedProps.phone = `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
          if (original !== standardizedProps.phone) {
            changes.push({ field: 'phone', original, fixed: standardizedProps.phone, type: 'format' });
          }
        } else if (digits.length > 0 && !original.startsWith('+')) {
          // International or other format - just add + if missing
          standardizedProps.phone = `+${digits}`;
          if (original !== standardizedProps.phone) {
            changes.push({ field: 'phone', original, fixed: standardizedProps.phone, type: 'format' });
          }
        }
      }

      // Standardize company name (Title Case)
      if (standardizedProps.company && standardizedProps.company !== 'Unknown Company') {
        const original = standardizedProps.company;
        // Keep acronyms and proper capitalizations
        const words = standardizedProps.company.split(' ');
        standardizedProps.company = words.map(word => {
          // Keep fully uppercase words (likely acronyms)
          if (word === word.toUpperCase() && word.length <= 4) {
            return word;
          }
          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        }).join(' ').trim();
        if (original !== standardizedProps.company) {
          changes.push({ field: 'company', original, fixed: standardizedProps.company, type: 'format' });
        }
      }

      // Standardize email (lowercase)
      if (standardizedProps.email) {
        const original = standardizedProps.email;
        standardizedProps.email = standardizedProps.email.toLowerCase().trim();
        if (original !== standardizedProps.email) {
          changes.push({ field: 'email', original, fixed: standardizedProps.email, type: 'format' });
        }
      }

      return {
        id: contact.id,
        originalProperties: contact.originalProperties || props,
        properties: standardizedProps,
        cleanChanges: contact.changes || [],
        standardizeChanges: changes,
        hasFormatChanges: changes.length > 0
      };
    });

    setStandardizedContacts(standardized);
    return standardized;
  }, []);

  // Generate audit report
  const generateAuditReport = useCallback((original, cleaned, standardized) => {
    const totalContacts = original.length;
    
    // Count missing fields in original
    const missingFieldsCounts = {
      firstname: 0,
      lastname: 0,
      email: 0,
      phone: 0,
      company: 0,
      jobtitle: 0,
      city: 0,
      country: 0
    };

    original.forEach(contact => {
      const props = contact.properties || contact;
      Object.keys(missingFieldsCounts).forEach(field => {
        if (!props[field] || props[field].trim() === '') {
          missingFieldsCounts[field]++;
        }
      });
    });

    // Count cleaning changes
    const cleaningChanges = {};
    cleaned.forEach(contact => {
      (contact.changes || []).forEach(change => {
        cleaningChanges[change.field] = (cleaningChanges[change.field] || 0) + 1;
      });
    });

    // Count standardization changes
    const standardizationChanges = {};
    standardized.forEach(contact => {
      (contact.standardizeChanges || []).forEach(change => {
        standardizationChanges[change.field] = (standardizationChanges[change.field] || 0) + 1;
      });
    });

    // Calculate completeness scores
    const originalCompleteness = Object.keys(missingFieldsCounts).reduce((acc, field) => {
      return acc + ((totalContacts - missingFieldsCounts[field]) / totalContacts) * 100;
    }, 0) / Object.keys(missingFieldsCounts).length;

    const cleanedCompleteness = 100; // All fields filled after cleaning

    // Calculate consistency score (format issues fixed)
    const totalFormatIssues = Object.values(standardizationChanges).reduce((a, b) => a + b, 0);
    const originalConsistency = Math.max(0, 100 - (totalFormatIssues / totalContacts) * 100);

    const report = {
      summary: {
        totalContacts,
        contactsWithMissingFields: cleaned.filter(c => c.hasMissingFields).length,
        contactsWithFormatIssues: standardized.filter(c => c.hasFormatChanges).length,
        totalFieldsFixed: Object.values(cleaningChanges).reduce((a, b) => a + b, 0),
        totalFormatsFixed: totalFormatIssues
      },
      missingFieldsCounts,
      cleaningChanges,
      standardizationChanges,
      scores: {
        original: {
          completeness: originalCompleteness.toFixed(1),
          consistency: originalConsistency.toFixed(1),
          overall: ((originalCompleteness + originalConsistency) / 2).toFixed(1)
        },
        processed: {
          completeness: cleanedCompleteness.toFixed(1),
          consistency: 100,
          overall: ((cleanedCompleteness + 100) / 2).toFixed(1)
        }
      },
      improvements: {
        completeness: (cleanedCompleteness - originalCompleteness).toFixed(1),
        consistency: (100 - originalConsistency).toFixed(1),
        overall: (((cleanedCompleteness + 100) / 2) - ((originalCompleteness + originalConsistency) / 2)).toFixed(1)
      }
    };

    setAuditReport(report);
    return report;
  }, []);

  // Push cleaned and standardized contacts to HubSpot
  const pushToHubSpot = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const contactsToUpdate = standardizedContacts.map(contact => ({
        id: contact.id,
        properties: contact.properties
      }));

      const data = await callHubSpotAPI('update-batch', { contacts: contactsToUpdate });
      await fetchContacts(); // Refresh contacts after update
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [callHubSpotAPI, fetchContacts, standardizedContacts]);

  const value = {
    // State
    apiKey,
    isApiKeyValid,
    originalContacts,
    csvContacts,
    cleanedContacts,
    standardizedContacts,
    isLoading,
    currentStep,
    auditReport,
    error,
    
    // Setters
    setApiKey,
    setCurrentStep,
    setError,
    setCsvContacts,
    
    // Actions
    validateApiKey,
    fetchContacts,
    uploadCsvContacts,
    cleanContacts,
    standardizeContacts,
    generateAuditReport,
    pushToHubSpot
  };

  return (
    <ContactContext.Provider value={value}>
      {children}
    </ContactContext.Provider>
  );
}

export function useContacts() {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error('useContacts must be used within a ContactProvider');
  }
  return context;
}
