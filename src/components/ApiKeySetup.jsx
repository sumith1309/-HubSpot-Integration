import React, { useState } from 'react';
import { useContacts } from '../context/ContactContext';
import { Key, ArrowRight, ArrowLeft, AlertCircle, Users, Shield, Zap } from 'lucide-react';

export default function ApiKeySetup({ onBack }) {
  const [inputKey, setInputKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [localError, setLocalError] = useState('');
  const { validateApiKey } = useContacts();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputKey.trim()) {
      setLocalError('Please enter your HubSpot API key');
      return;
    }

    setIsValidating(true);
    setLocalError('');

    try {
      const isValid = await validateApiKey(inputKey.trim());
      if (!isValid) {
        setLocalError('Invalid API key. Please check and try again.');
      }
    } catch (err) {
      console.error('Validation error:', err);
      setLocalError(err.message || 'Failed to validate API key');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Back Button */}
        {onBack && (
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-2 text-slate-500 hover:text-hubspot-orange transition-colors animate-fade-in"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Home</span>
          </button>
        )}
        
        {/* Logo & Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-hubspot-orange to-hubspot-coral flex items-center justify-center shadow-2xl shadow-hubspot-orange/30 mb-6">
            <Users className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-hubspot-dark mb-2">
            HubSpot Contact Manager
          </h1>
          <p className="text-slate-500">
            Clean, standardize, and manage your contacts with AI-powered tools
          </p>
        </div>

        {/* API Key Form */}
        <div className="card p-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-hubspot-orange/10 flex items-center justify-center">
              <Key className="w-5 h-5 text-hubspot-orange" />
            </div>
            <div>
              <h2 className="font-semibold text-hubspot-dark">Connect to HubSpot</h2>
              <p className="text-sm text-slate-500">Enter your private app access token</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-slate-700 mb-2">
                API Key / Access Token
              </label>
              <input
                type="password"
                id="apiKey"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="pat-na1-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="input"
                disabled={isValidating}
              />
            </div>

            {localError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-red-600">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{localError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isValidating}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isValidating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Connect to HubSpot</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-500 text-center">
              Your API key is only stored in memory and never saved to disk.
              <br />
              Create a private app in HubSpot Settings → Integrations → Private Apps
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mt-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="text-center p-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
              <Shield className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-medium text-sm text-hubspot-dark">Secure</h3>
            <p className="text-xs text-slate-500 mt-1">API keys stay in memory</p>
          </div>
          <div className="text-center p-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-100 flex items-center justify-center mb-3">
              <Zap className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-medium text-sm text-hubspot-dark">Fast</h3>
            <p className="text-xs text-slate-500 mt-1">Batch processing</p>
          </div>
          <div className="text-center p-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-purple-100 flex items-center justify-center mb-3">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-medium text-sm text-hubspot-dark">Smart</h3>
            <p className="text-xs text-slate-500 mt-1">AI-powered cleaning</p>
          </div>
        </div>
      </div>
    </div>
  );
}
