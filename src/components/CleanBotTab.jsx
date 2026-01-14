import React, { useState, useEffect } from 'react';
import { useContacts } from '../context/ContactContext';
import { Sparkles, AlertTriangle, CheckCircle2, Play, RotateCcw, Eye, ChevronDown, ChevronUp } from 'lucide-react';

export default function CleanBotTab() {
  const { originalContacts, cleanedContacts, cleanContacts, isLoading } = useContacts();
  const [isProcessed, setIsProcessed] = useState(false);
  const [expandedContact, setExpandedContact] = useState(null);
  const [showOnlyMissing, setShowOnlyMissing] = useState(false);

  useEffect(() => {
    if (cleanedContacts.length > 0) {
      setIsProcessed(true);
    }
  }, [cleanedContacts]);

  const handleClean = () => {
    cleanContacts(originalContacts);
    setIsProcessed(true);
  };

  const handleReset = () => {
    setIsProcessed(false);
  };

  const missingFieldsStats = React.useMemo(() => {
    const stats = {
      firstname: 0,
      lastname: 0,
      email: 0,
      phone: 0,
      company: 0,
      jobtitle: 0,
      city: 0,
      country: 0,
      lifecyclestage: 0
    };

    originalContacts.forEach(contact => {
      const props = contact.properties || contact;
      Object.keys(stats).forEach(field => {
        if (!props[field] || props[field].trim() === '') {
          stats[field]++;
        }
      });
    });

    return stats;
  }, [originalContacts]);

  const contactsWithMissing = cleanedContacts.filter(c => c.hasMissingFields);
  const displayContacts = showOnlyMissing ? contactsWithMissing : cleanedContacts;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-hubspot-dark">Clean Bot</h2>
          <p className="text-slate-500 mt-1">Identify and fill missing fields in your contacts</p>
        </div>
        <div className="flex items-center gap-3">
          {isProcessed && (
            <button onClick={handleReset} className="btn-secondary flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
          <button
            onClick={handleClean}
            disabled={isLoading || originalContacts.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>{isProcessed ? 'Re-run' : 'Run'} Clean Bot</span>
          </button>
        </div>
      </div>

      {/* Missing Fields Analysis */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold text-hubspot-dark">Missing Fields Analysis</h3>
            <p className="text-sm text-slate-500">Analyzing {originalContacts.length} contacts</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(missingFieldsStats).map(([field, count]) => (
            <div key={field} className="p-4 bg-slate-50 rounded-xl">
              <p className="text-sm text-slate-500 capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-2xl font-bold ${count > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {count}
                </span>
                <span className="text-sm text-slate-400">
                  / {originalContacts.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${count > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ width: `${((originalContacts.length - count) / originalContacts.length) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Processing Results */}
      {isProcessed && cleanedContacts.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-hubspot-blue/10 flex items-center justify-center">
                  <Eye className="w-6 h-6 text-hubspot-blue" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Analyzed</p>
                  <p className="text-2xl font-bold text-hubspot-dark">{cleanedContacts.length}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Contacts with Missing Fields</p>
                  <p className="text-2xl font-bold text-amber-600">{contactsWithMissing.length}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Fields Auto-Filled</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    {cleanedContacts.reduce((acc, c) => acc + (c.changes?.length || 0), 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowOnlyMissing(!showOnlyMissing)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                showOnlyMissing 
                  ? 'bg-hubspot-orange text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {showOnlyMissing ? 'Showing contacts with issues' : 'Show only contacts with issues'}
            </button>
            <span className="text-sm text-slate-500">
              Showing {displayContacts.length} of {cleanedContacts.length} contacts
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
                      contact.hasMissingFields ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}>
                      {(contact.properties?.firstname || contact.originalProperties?.firstname || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-hubspot-dark">
                        {contact.properties?.firstname || 'Unknown'} {contact.properties?.lastname || ''}
                      </p>
                      <p className="text-sm text-slate-500">{contact.properties?.email || 'No email'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {contact.hasMissingFields ? (
                      <span className="badge badge-warning">
                        {contact.changes?.length || 0} fields filled
                      </span>
                    ) : (
                      <span className="badge badge-success">Complete</span>
                    )}
                    {contact.changes?.length > 0 && (
                      expandedContact === idx ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedContact === idx && contact.changes?.length > 0 && (
                  <div className="mt-4 pl-14 space-y-2 animate-fade-in">
                    <p className="text-sm font-medium text-slate-600 mb-3">Changes Applied:</p>
                    {contact.changes.map((change, changeIdx) => (
                      <div key={changeIdx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <span className="w-24 text-sm font-medium text-slate-500 capitalize">
                          {change.field.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <div className="flex items-center gap-2 flex-1">
                          <span className="px-2 py-1 bg-red-100 text-red-600 rounded text-sm line-through">
                            {change.original || 'empty'}
                          </span>
                          <span className="text-slate-400">→</span>
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-600 rounded text-sm">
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
      {!isProcessed && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-hubspot-orange/10 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-hubspot-orange" />
          </div>
          <h3 className="text-lg font-semibold text-hubspot-dark mb-2">Ready to Clean</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            Click "Run Clean Bot" to analyze your {originalContacts.length} contacts and automatically fill missing fields with consistent placeholder values.
          </p>
        </div>
      )}
    </div>
  );
}
