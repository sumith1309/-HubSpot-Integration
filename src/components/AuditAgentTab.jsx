import React, { useState, useEffect } from 'react';
import { useContacts } from '../context/ContactContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { BarChart3, Play, FileText, TrendingUp, AlertTriangle, CheckCircle2, ArrowUp, Percent } from 'lucide-react';

export default function AuditAgentTab() {
  const { originalContacts, cleanedContacts, standardizedContacts, auditReport, generateAuditReport, isLoading } = useContacts();
  const [isGenerated, setIsGenerated] = useState(false);

  useEffect(() => {
    if (auditReport) {
      setIsGenerated(true);
    }
  }, [auditReport]);

  const handleGenerateReport = () => {
    if (cleanedContacts.length === 0 || standardizedContacts.length === 0) {
      alert('Please run both Clean Bot and Standardize Bot first to generate the audit report.');
      return;
    }
    generateAuditReport(originalContacts, cleanedContacts, standardizedContacts);
    setIsGenerated(true);
  };

  // Prepare chart data
  const missingFieldsChartData = auditReport ? 
    Object.entries(auditReport.missingFieldsCounts).map(([field, count]) => ({
      field: field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1'),
      missing: count,
      complete: auditReport.summary.totalContacts - count
    })) : [];

  const changesChartData = auditReport ? [
    ...Object.entries(auditReport.cleaningChanges).map(([field, count]) => ({
      field: field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1'),
      count,
      type: 'Cleaned'
    })),
    ...Object.entries(auditReport.standardizationChanges).map(([field, count]) => ({
      field: field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1'),
      count,
      type: 'Standardized'
    }))
  ] : [];

  const comparisonData = auditReport ? [
    {
      name: 'Original',
      completeness: parseFloat(auditReport.scores.original.completeness),
      consistency: parseFloat(auditReport.scores.original.consistency),
      overall: parseFloat(auditReport.scores.original.overall)
    },
    {
      name: 'Processed',
      completeness: parseFloat(auditReport.scores.processed.completeness),
      consistency: parseFloat(auditReport.scores.processed.consistency),
      overall: parseFloat(auditReport.scores.processed.overall)
    }
  ] : [];

  const radarData = auditReport ? [
    { metric: 'Completeness', original: parseFloat(auditReport.scores.original.completeness), processed: parseFloat(auditReport.scores.processed.completeness) },
    { metric: 'Consistency', original: parseFloat(auditReport.scores.original.consistency), processed: parseFloat(auditReport.scores.processed.consistency) },
    { metric: 'Quality', original: parseFloat(auditReport.scores.original.overall), processed: parseFloat(auditReport.scores.processed.overall) },
    { metric: 'Names', original: Math.max(0, 100 - (auditReport.standardizationChanges.firstname || 0) + (auditReport.standardizationChanges.lastname || 0)), processed: 100 },
    { metric: 'Contact Info', original: Math.max(0, 100 - ((auditReport.missingFieldsCounts.email + auditReport.missingFieldsCounts.phone) / auditReport.summary.totalContacts) * 100), processed: 100 },
  ] : [];

  const pieData = auditReport ? [
    { name: 'Complete Contacts', value: auditReport.summary.totalContacts - auditReport.summary.contactsWithMissingFields, color: '#00bda5' },
    { name: 'With Missing Fields', value: auditReport.summary.contactsWithMissingFields, color: '#f59e0b' },
  ] : [];

  const COLORS = ['#00bda5', '#f59e0b', '#ff7a59', '#0091ae', '#a855f7'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-hubspot-dark">Audit Agent</h2>
          <p className="text-slate-500 mt-1">Generate comprehensive data quality report</p>
        </div>
        <button
          onClick={handleGenerateReport}
          disabled={isLoading || cleanedContacts.length === 0 || standardizedContacts.length === 0}
          className="btn-primary flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          <span>{isGenerated ? 'Regenerate' : 'Generate'} Report</span>
        </button>
      </div>

      {/* Warning if bots not run */}
      {(cleanedContacts.length === 0 || standardizedContacts.length === 0) && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl text-amber-700">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p>Please run both Clean Bot and Standardize Bot first to generate the audit report.</p>
        </div>
      )}

      {/* Report Content */}
      {isGenerated && auditReport && (
        <>
          {/* Executive Summary */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-hubspot-blue/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-hubspot-blue" />
              </div>
              <div>
                <h3 className="font-semibold text-hubspot-dark">Executive Summary</h3>
                <p className="text-sm text-slate-500">Overview of data quality improvements</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-sm text-slate-500">Total Contacts</p>
                <p className="text-3xl font-bold text-hubspot-dark mt-1">{auditReport.summary.totalContacts}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl">
                <p className="text-sm text-amber-600">Contacts with Issues</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">{auditReport.summary.contactsWithMissingFields}</p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl">
                <p className="text-sm text-emerald-600">Fields Fixed</p>
                <p className="text-3xl font-bold text-emerald-600 mt-1">{auditReport.summary.totalFieldsFixed}</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-xl">
                <p className="text-sm text-purple-600">Formats Fixed</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">{auditReport.summary.totalFormatsFixed}</p>
              </div>
            </div>
          </div>

          {/* Score Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Before vs After Scores */}
            <div className="card p-6">
              <h3 className="font-semibold text-hubspot-dark mb-6">Data Quality Scores</h3>
              
              <div className="space-y-6">
                {/* Original Scores */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-600">Original Data</span>
                    <span className="text-2xl font-bold text-amber-600">{auditReport.scores.original.overall}%</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-sm text-slate-500 mb-1">
                        <span>Completeness</span>
                        <span>{auditReport.scores.original.completeness}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${auditReport.scores.original.completeness}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm text-slate-500 mb-1">
                        <span>Consistency</span>
                        <span>{auditReport.scores.original.consistency}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${auditReport.scores.original.consistency}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Processed Scores */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-600">Processed Data</span>
                    <span className="text-2xl font-bold text-emerald-600">{auditReport.scores.processed.overall}%</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-sm text-slate-500 mb-1">
                        <span>Completeness</span>
                        <span>{auditReport.scores.processed.completeness}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${auditReport.scores.processed.completeness}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm text-slate-500 mb-1">
                        <span>Consistency</span>
                        <span>{auditReport.scores.processed.consistency}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${auditReport.scores.processed.consistency}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Improvement */}
                <div className="p-4 bg-emerald-50 rounded-xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                    <ArrowUp className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-emerald-600">Overall Improvement</p>
                    <p className="text-2xl font-bold text-emerald-700">+{auditReport.improvements.overall}%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Radar Chart */}
            <div className="card p-6">
              <h3 className="font-semibold text-hubspot-dark mb-6">Quality Metrics Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Radar name="Original" dataKey="original" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                  <Radar name="Processed" dataKey="processed" stroke="#00bda5" fill="#00bda5" fillOpacity={0.5} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Missing Fields Chart */}
            <div className="card p-6">
              <h3 className="font-semibold text-hubspot-dark mb-6">Missing Fields by Type (Original Data)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={missingFieldsChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis dataKey="field" type="category" tick={{ fill: '#64748b', fontSize: 12 }} width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="complete" name="Complete" fill="#00bda5" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="missing" name="Missing" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div className="card p-6">
              <h3 className="font-semibold text-hubspot-dark mb-6">Contact Data Status (Original)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Changes Breakdown */}
          <div className="card p-6">
            <h3 className="font-semibold text-hubspot-dark mb-6">Changes Applied by Field</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={changesChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="field" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Bar dataKey="count" name="Changes" fill="#ff7a59" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Issues Table */}
          <div className="card p-6">
            <h3 className="font-semibold text-hubspot-dark mb-6">Detailed Issues & Fixes</h3>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Issue Type</th>
                    <th>Count</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(auditReport.cleaningChanges).map(([field, count]) => (
                    <tr key={`clean-${field}`}>
                      <td><span className="badge badge-warning">Missing Data</span></td>
                      <td className="capitalize">{field.replace(/([A-Z])/g, ' $1').trim()} Empty</td>
                      <td className="font-medium">{count}</td>
                      <td><span className="badge badge-success">Fixed</span></td>
                    </tr>
                  ))}
                  {Object.entries(auditReport.standardizationChanges).map(([field, count]) => (
                    <tr key={`std-${field}`}>
                      <td><span className="badge bg-purple-100 text-purple-700">Format Issue</span></td>
                      <td className="capitalize">{field.replace(/([A-Z])/g, ' $1').trim()} Format</td>
                      <td className="font-medium">{count}</td>
                      <td><span className="badge badge-success">Fixed</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!isGenerated && cleanedContacts.length > 0 && standardizedContacts.length > 0 && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-hubspot-blue/10 flex items-center justify-center mb-4">
            <BarChart3 className="w-8 h-8 text-hubspot-blue" />
          </div>
          <h3 className="text-lg font-semibold text-hubspot-dark mb-2">Ready to Generate Report</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            Click "Generate Report" to create a comprehensive audit comparing your original data with cleaned and standardized data.
          </p>
        </div>
      )}
    </div>
  );
}
