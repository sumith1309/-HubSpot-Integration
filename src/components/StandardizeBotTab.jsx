import React, { useState, useEffect } from 'react';
import { useContacts } from '../context/ContactContext';
import { Wand2, Type, Phone, Building2, Mail, Play, RotateCcw, ChevronDown, ChevronUp, CheckCircle2, AlertCircle } from 'lucide-react';

export default function StandardizeBotTab() {
  const { cleanedContacts, standardizedContacts, standardizeContacts, isLoading } = useContacts();
  const [isProcessed, setIsProcessed] = useState(false);
  const [expandedContact, setExpandedContact] = useState(null);
  const [showOnlyChanged, setShowOnlyChanged] = useState(false);

  useEffect(() => {
    if (standardizedContacts.length > 0) {
      setIsProcessed(true);
    }
  }, [standardizedContacts]);

  const handleStandardize = () => {
    const contactsToProcess = cleanedContacts.length > 0 ? cleanedContacts : [];
    if (contactsToProcess.length === 0) {
      alert('Please run the Clean Bot first to prepare contacts for standardization.');
      return;
    }
    standardizeContacts(contactsToProcess);
    setIsProcessed(true);
  };

  const handleReset = () => {
    setIsProcessed(false);
  };

  // Calculate format issues
  const formatIssuesStats = React.useMemo(() => {
    const stats = {
      names: 0,
      phones: 0,
      emails: 0,
      companies: 0
    };

    standardizedContacts.forEach(contact => {
      (contact.standardizeChanges || []).forEach(change => {
        if (change.field === 'firstname' || change.field === 'lastname') {
          stats.names++;
        } else if (change.field === 'phone') {
          stats.phones++;
        } else if (change.field === 'email') {
          stats.emails++;
        } else if (change.field === 'company') {
          stats.companies++;
        }
      });
    });

    return stats;
  }, [standardizedContacts]);

  const contactsWithChanges = standardizedContacts.filter(c => c.hasFormatChanges);
  const displayContacts = showOnlyChanged ? contactsWithChanges : standardizedContacts;

  const totalChanges = standardizedContacts.reduce((acc, c) => acc + (c.standardizeChanges?.length || 0), 0);

  const formatCategories = [
    { icon: Type, label: 'Name Formatting', key: 'names', description: 'Title case conversion', color: 'purple' },
    { icon: Phone, label: 'Phone Formatting', key: 'phones', description: 'Standard US format', color: 'blue' },
    { icon: Mail, label: 'Email Formatting', key: 'emails', description: 'Lowercase normalization', color: 'teal' },
    { icon: Building2, label: 'Company Formatting', key: 'companies', description: 'Title case conversion', color: 'orange' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-hubspot-dark">Standardize Bot</h2>
          <p className="text-slate-500 mt-1">Fix name and phone number formats for consistency</p>
        </div>
        <div className="flex items-center gap-3">
          {isProcessed && (
            <button onClick={handleReset} className="btn-secondary flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
          <button
            onClick={handleStandardize}
            disabled={isLoading || cleanedContacts.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>{isProcessed ? 'Re-run' : 'Run'} Standardize Bot</span>
          </button>
        </div>
      </div>

      {/* Warning if Clean Bot not run */}
      {cleanedContacts.length === 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl text-amber-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>Please run the Clean Bot first to prepare your contacts for standardization.</p>
        </div>
      )}

      {/* Format Rules */}
      <div className="card p-6">
        <h3 className="font-semibold text-hubspot-dark mb-4">Standardization Rules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <Type className="w-5 h-5 text-purple-500" />
              <span className="font-medium text-slate-700">Name Formatting</span>
            </div>
            <p className="text-sm text-slate-500 mb-2">Convert to Title Case</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-1 bg-red-100 text-red-600 rounded">JOHN DOE</span>
              <span className="text-slate-400">→</span>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded">John Doe</span>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <Phone className="w-5 h-5 text-blue-500" />
              <span className="font-medium text-slate-700">Phone Formatting</span>
            </div>
            <p className="text-sm text-slate-500 mb-2">Standard US Format</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-1 bg-red-100 text-red-600 rounded">5551234567</span>
              <span className="text-slate-400">→</span>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded">+1 (555) 123-4567</span>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <Mail className="w-5 h-5 text-teal-500" />
              <span className="font-medium text-slate-700">Email Formatting</span>
            </div>
            <p className="text-sm text-slate-500 mb-2">Lowercase Normalization</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-1 bg-red-100 text-red-600 rounded">John@Example.COM</span>
              <span className="text-slate-400">→</span>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded">john@example.com</span>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <Building2 className="w-5 h-5 text-hubspot-orange" />
              <span className="font-medium text-slate-700">Company Formatting</span>
            </div>
            <p className="text-sm text-slate-500 mb-2">Title Case (preserves acronyms)</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-1 bg-red-100 text-red-600 rounded">acme CORP</span>
              <span className="text-slate-400">→</span>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded">Acme CORP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Processing Results */}
      {isProcessed && standardizedContacts.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {formatCategories.map(({ icon: Icon, label, key, description, color }) => (
              <div key={key} className="card p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-${color}-100 flex items-center justify-center`}
                       style={{ backgroundColor: color === 'purple' ? '#f3e8ff' : color === 'blue' ? '#dbeafe' : color === 'teal' ? '#ccfbf1' : '#ffedd5' }}>
                    <Icon className={`w-5 h-5`} style={{ color: color === 'purple' ? '#a855f7' : color === 'blue' ? '#3b82f6' : color === 'teal' ? '#14b8a6' : '#f97316' }} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="text-xl font-bold text-hubspot-dark">{formatIssuesStats[key]}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Overall Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-hubspot-blue/10 flex items-center justify-center">
                  <Wand2 className="w-6 h-6 text-hubspot-blue" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Processed</p>
                  <p className="text-2xl font-bold text-hubspot-dark">{standardizedContacts.length}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Type className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Contacts with Format Issues</p>
                  <p className="text-2xl font-bold text-purple-600">{contactsWithChanges.length}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Formats Fixed</p>
                  <p className="text-2xl font-bold text-emerald-600">{totalChanges}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowOnlyChanged(!showOnlyChanged)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                showOnlyChanged 
                  ? 'bg-hubspot-orange text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {showOnlyChanged ? 'Showing contacts with changes' : 'Show only contacts with changes'}
            </button>
            <span className="text-sm text-slate-500">
              Showing {displayContacts.length} of {standardizedContacts.length} contacts
            </span>
          </div>

          {/* Contacts List */}
          <div className="card divide-y divide-slate-100">
            {displayContacts.slice(0, 50).map((contact, idx) => (
              <div key={contact.id || idx} className="p-4">
                <div 
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedContact(expandedContact === idx ? null : idx)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${
                      contact.hasFormatChanges ? 'bg-purple-500' : 'bg-emerald-500'
                    }`}>
                      {(contact.properties?.firstname || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-hubspot-dark">
                        {contact.properties?.firstname || 'Unknown'} {contact.properties?.lastname || ''}
                      </p>
                      <p className="text-sm text-slate-500">{contact.properties?.email || 'No email'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {contact.hasFormatChanges ? (
                      <span className="badge bg-purple-100 text-purple-700">
                        {contact.standardizeChanges?.length || 0} formats fixed
                      </span>
                    ) : (
                      <span className="badge badge-success">Consistent</span>
                    )}
                    {contact.standardizeChanges?.length > 0 && (
                      expandedContact === idx ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedContact === idx && contact.standardizeChanges?.length > 0 && (
                  <div className="mt-4 pl-14 space-y-2 animate-fade-in">
                    <p className="text-sm font-medium text-slate-600 mb-3">Format Changes:</p>
                    {contact.standardizeChanges.map((change, changeIdx) => (
                      <div key={changeIdx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <span className="w-24 text-sm font-medium text-slate-500 capitalize">
                          {change.field.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <div className="flex items-center gap-2 flex-1">
                          <span className="px-2 py-1 bg-red-100 text-red-600 rounded text-sm font-mono">
                            {change.original}
                          </span>
                          <span className="text-slate-400">→</span>
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded text-sm font-mono">
                            {change.fixed}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {displayContacts.length > 50 && (
              <div className="p-4 text-center text-slate-500">
                Showing first 50 contacts. {displayContacts.length - 50} more contacts available.
              </div>
            )}
          </div>
        </>
      )}

      {/* Empty State */}
      {!isProcessed && cleanedContacts.length > 0 && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-100 flex items-center justify-center mb-4">
            <Wand2 className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-hubspot-dark mb-2">Ready to Standardize</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            Click "Run Standardize Bot" to fix name and phone number formats for {cleanedContacts.length} cleaned contacts.
          </p>
        </div>
      )}
    </div>
  );
}
