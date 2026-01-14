import React, { useState } from 'react';
import { useContacts } from '../context/ContactContext';
import { CheckCircle2, Upload, ArrowRight, AlertCircle, Sparkles, Wand2, BarChart3, Rocket, Shield, Clock, Check, X } from 'lucide-react';

export default function SummaryTab() {
  const { 
    originalContacts, 
    cleanedContacts, 
    standardizedContacts, 
    auditReport, 
    pushToHubSpot, 
    isLoading,
    error 
  } = useContacts();
  
  const [isPushing, setIsPushing] = useState(false);
  const [pushResult, setPushResult] = useState(null);
  const [confirmPush, setConfirmPush] = useState(false);

  const isReadyToPush = cleanedContacts.length > 0 && standardizedContacts.length > 0;

  const handlePush = async () => {
    if (!confirmPush) {
      setConfirmPush(true);
      return;
    }

    setIsPushing(true);
    setPushResult(null);
    
    try {
      const result = await pushToHubSpot();
      setPushResult({ 
        type: 'success', 
        message: `Successfully updated ${result.updated?.length || standardizedContacts.length} contacts!`,
        details: result
      });
      setConfirmPush(false);
    } catch (err) {
      setPushResult({ 
        type: 'error', 
        message: err.message || 'Failed to push contacts to HubSpot',
        details: err
      });
    } finally {
      setIsPushing(false);
    }
  };

  const cancelPush = () => {
    setConfirmPush(false);
  };

  // Pipeline steps
  const pipelineSteps = [
    {
      id: 'fetch',
      icon: Upload,
      label: 'Fetch Contacts',
      description: 'Retrieved contacts from HubSpot',
      completed: originalContacts.length > 0,
      count: originalContacts.length,
      color: 'blue'
    },
    {
      id: 'clean',
      icon: Sparkles,
      label: 'Clean Data',
      description: 'Fill missing fields with placeholders',
      completed: cleanedContacts.length > 0,
      count: cleanedContacts.filter(c => c.hasMissingFields).length,
      suffix: 'contacts fixed',
      color: 'amber'
    },
    {
      id: 'standardize',
      icon: Wand2,
      label: 'Standardize Formats',
      description: 'Fix name and phone formats',
      completed: standardizedContacts.length > 0,
      count: standardizedContacts.filter(c => c.hasFormatChanges).length,
      suffix: 'formats fixed',
      color: 'purple'
    },
    {
      id: 'audit',
      icon: BarChart3,
      label: 'Generate Report',
      description: 'Create comprehensive audit report',
      completed: auditReport !== null,
      count: auditReport ? `+${auditReport.improvements.overall}%` : 0,
      suffix: 'improvement',
      color: 'teal'
    }
  ];

  const completedSteps = pipelineSteps.filter(s => s.completed).length;
  const progress = (completedSteps / pipelineSteps.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-bold text-hubspot-dark">Summary & Push</h2>
        <p className="text-slate-500 mt-1">Review changes and push to HubSpot</p>
      </div>

      {/* Progress Overview */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-hubspot-dark">Processing Pipeline</h3>
          <span className="text-sm font-medium text-slate-500">{completedSteps} of {pipelineSteps.length} complete</span>
        </div>
        
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-6">
          <div 
            className="h-full bg-gradient-to-r from-hubspot-orange to-hubspot-teal rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {pipelineSteps.map((step, idx) => {
            const Icon = step.icon;
            const bgColor = step.color === 'blue' ? '#dbeafe' : 
                           step.color === 'amber' ? '#fef3c7' : 
                           step.color === 'purple' ? '#f3e8ff' : '#ccfbf1';
            const iconColor = step.color === 'blue' ? '#3b82f6' : 
                             step.color === 'amber' ? '#f59e0b' : 
                             step.color === 'purple' ? '#a855f7' : '#14b8a6';
            
            return (
              <div 
                key={step.id}
                className={`p-4 rounded-xl border-2 transition-all ${
                  step.completed 
                    ? 'border-emerald-200 bg-emerald-50/50' 
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: step.completed ? '#d1fae5' : bgColor }}
                  >
                    {step.completed ? (
                      <Check className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Icon className="w-5 h-5" style={{ color: iconColor }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${step.completed ? 'text-emerald-700' : 'text-slate-700'}`}>
                      {step.label}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-500 mb-2">{step.description}</p>
                {step.completed && (
                  <p className="text-sm font-medium text-emerald-600">
                    {step.count} {step.suffix || 'contacts'}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Stats */}
      {auditReport && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Fields Cleaned</p>
                <p className="text-3xl font-bold text-hubspot-dark">{auditReport.summary.totalFieldsFixed}</p>
              </div>
            </div>
          </div>
          
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                <Wand2 className="w-7 h-7 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Formats Fixed</p>
                <p className="text-3xl font-bold text-hubspot-dark">{auditReport.summary.totalFormatsFixed}</p>
              </div>
            </div>
          </div>
          
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
                <BarChart3 className="w-7 h-7 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Quality Improvement</p>
                <p className="text-3xl font-bold text-emerald-600">+{auditReport.improvements.overall}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Push Section */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-hubspot-orange to-hubspot-coral flex items-center justify-center flex-shrink-0">
            <Rocket className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-hubspot-dark mb-2">Push to HubSpot</h3>
            <p className="text-slate-500 mb-4">
              Update {standardizedContacts.length} contacts in your HubSpot account with cleaned and standardized data.
            </p>

            {/* Warnings */}
            {!isReadyToPush && (
              <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl text-amber-700 mb-4">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>Please complete all processing steps before pushing to HubSpot.</p>
              </div>
            )}

            {/* Confirmation Dialog */}
            {confirmPush && (
              <div className="p-4 bg-slate-50 rounded-xl mb-4 animate-fade-in">
                <p className="font-medium text-hubspot-dark mb-3">Are you sure you want to push these changes?</p>
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg mb-4">
                  <Shield className="w-5 h-5 text-hubspot-blue" />
                  <p className="text-sm text-slate-600">
                    This will update <strong>{standardizedContacts.length}</strong> contacts in your HubSpot account.
                    This action cannot be undone automatically.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={handlePush} className="btn-success flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>Yes, Push Changes</span>
                  </button>
                  <button onClick={cancelPush} className="btn-secondary flex items-center gap-2">
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}

            {/* Push Result */}
            {pushResult && (
              <div className={`flex items-center gap-3 p-4 rounded-xl mb-4 animate-fade-in ${
                pushResult.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}>
                {pushResult.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                )}
                <p>{pushResult.message}</p>
              </div>
            )}

            {/* Push Button */}
            {!confirmPush && (
              <button
                onClick={handlePush}
                disabled={!isReadyToPush || isLoading || isPushing}
                className="btn-primary flex items-center gap-2"
              >
                {isPushing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Pushing to HubSpot...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Push {standardizedContacts.length} Contacts to HubSpot</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* What Happens Next */}
      <div className="card p-6">
        <h3 className="font-semibold text-hubspot-dark mb-4">What happens when you push?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-blue-600">1</span>
            </div>
            <div>
              <p className="font-medium text-slate-700">Batch Update</p>
              <p className="text-sm text-slate-500">Contacts are updated in batches of 100 for efficiency</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-purple-600">2</span>
            </div>
            <div>
              <p className="font-medium text-slate-700">Property Update</p>
              <p className="text-sm text-slate-500">Only modified properties are updated, preserving other data</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-emerald-600">3</span>
            </div>
            <div>
              <p className="font-medium text-slate-700">Sync Complete</p>
              <p className="text-sm text-slate-500">Your HubSpot contacts are now clean and consistent</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="card p-6 bg-gradient-to-br from-slate-50 to-blue-50/30">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="font-medium text-hubspot-dark mb-1">Pro Tip</h4>
            <p className="text-sm text-slate-600">
              The push operation uses HubSpot's batch API for optimal performance. Large contact lists (1000+) may take a few moments to process. 
              You can safely navigate away during the update - just don't close the browser tab.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
