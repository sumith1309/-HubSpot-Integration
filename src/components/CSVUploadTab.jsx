import React, { useState, useCallback, useRef } from 'react';
import { useContacts } from '../context/ContactContext';
import Papa from 'papaparse';
import { Upload, FileText, X, Check, AlertCircle, Download, Table2, ArrowRight } from 'lucide-react';

export default function CSVUploadTab() {
  const { uploadCsvContacts, originalContacts, isLoading } = useContacts();
  const [isDragActive, setIsDragActive] = useState(false);
  const [parsedData, setParsedData] = useState([]);
  const [fileName, setFileName] = useState('');
  const [uploadStatus, setUploadStatus] = useState(null);
  const [mappedFields, setMappedFields] = useState({});
  const fileInputRef = useRef(null);

  const hubspotFields = [
    { key: 'firstname', label: 'First Name' },
    { key: 'lastname', label: 'Last Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'company', label: 'Company' },
    { key: 'jobtitle', label: 'Job Title' },
    { key: 'address', label: 'Address' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'zip', label: 'Zip Code' },
    { key: 'country', label: 'Country' },
  ];

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const processFile = useCallback((file) => {
    if (!file) return;
    
    if (!file.name.endsWith('.csv')) {
      setUploadStatus({ type: 'error', message: 'Please upload a CSV file' });
      return;
    }

    setFileName(file.name);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setParsedData(results.data);
        
        // Auto-map fields based on column names
        const headers = results.meta.fields || [];
        const autoMapped = {};
        
        hubspotFields.forEach(({ key }) => {
          const match = headers.find(h => 
            h.toLowerCase().replace(/[_\s-]/g, '') === key.toLowerCase().replace(/[_\s-]/g, '') ||
            h.toLowerCase().includes(key.toLowerCase())
          );
          if (match) {
            autoMapped[key] = match;
          }
        });
        
        setMappedFields(autoMapped);
        setUploadStatus({ type: 'success', message: `Parsed ${results.data.length} contacts` });
      },
      error: (error) => {
        setUploadStatus({ type: 'error', message: error.message });
      }
    });
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  const handleUpload = async () => {
    if (parsedData.length === 0) return;

    // Transform data based on field mapping
    const contacts = parsedData.map(row => {
      const contact = {};
      Object.entries(mappedFields).forEach(([hubspotField, csvColumn]) => {
        if (csvColumn && row[csvColumn]) {
          contact[hubspotField] = row[csvColumn];
        }
      });
      return contact;
    }).filter(c => Object.keys(c).length > 0);

    if (contacts.length === 0) {
      setUploadStatus({ type: 'error', message: 'No valid contacts to upload. Please check field mapping.' });
      return;
    }

    try {
      await uploadCsvContacts(contacts);
      setUploadStatus({ type: 'success', message: `Successfully uploaded ${contacts.length} contacts!` });
      setParsedData([]);
      setFileName('');
    } catch (err) {
      setUploadStatus({ type: 'error', message: err.message });
    }
  };

  const clearFile = () => {
    setParsedData([]);
    setFileName('');
    setMappedFields({});
    setUploadStatus(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadSampleCSV = () => {
    const sample = `firstname,lastname,email,phone,company,jobtitle,city,country
John,Doe,john@example.com,+1 (555) 123-4567,Acme Inc,CEO,New York,US
Jane,Smith,jane@example.com,+1 (555) 987-6543,Tech Corp,CTO,San Francisco,US
Bob,Wilson,bob@example.com,+1 (555) 456-7890,StartUp Ltd,Developer,Austin,US`;
    
    const blob = new Blob([sample], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_contacts.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-hubspot-dark">CSV Upload</h2>
          <p className="text-slate-500 mt-1">Import contacts from a CSV file to HubSpot</p>
        </div>
        <button onClick={downloadSampleCSV} className="btn-secondary flex items-center gap-2">
          <Download className="w-4 h-4" />
          <span>Sample CSV</span>
        </button>
      </div>

      {/* Current Contacts Stats */}
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-hubspot-blue/10 flex items-center justify-center">
            <Table2 className="w-6 h-6 text-hubspot-blue" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Current HubSpot Contacts</p>
            <p className="text-2xl font-bold text-hubspot-dark">{originalContacts.length}</p>
          </div>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        className={`drop-zone ${isDragActive ? 'drop-zone-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {fileName ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center">
              <FileText className="w-8 h-8 text-emerald-600" />
            </div>
            <div className="text-center">
              <p className="font-medium text-hubspot-dark">{fileName}</p>
              <p className="text-sm text-slate-500">{parsedData.length} contacts parsed</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); clearFile(); }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Remove file</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-hubspot-orange/10 flex items-center justify-center">
              <Upload className="w-8 h-8 text-hubspot-orange" />
            </div>
            <div className="text-center">
              <p className="font-medium text-hubspot-dark">
                {isDragActive ? 'Drop your file here' : 'Drag & drop your CSV file'}
              </p>
              <p className="text-sm text-slate-500 mt-1">or click to browse</p>
            </div>
          </div>
        )}
      </div>

      {/* Status Message */}
      {uploadStatus && (
        <div className={`flex items-center gap-3 p-4 rounded-xl ${
          uploadStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
        }`}>
          {uploadStatus.type === 'success' ? (
            <Check className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{uploadStatus.message}</span>
        </div>
      )}

      {/* Field Mapping */}
      {parsedData.length > 0 && (
        <div className="card p-6 space-y-6">
          <div>
            <h3 className="font-semibold text-hubspot-dark mb-2">Field Mapping</h3>
            <p className="text-sm text-slate-500">Map your CSV columns to HubSpot contact properties</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hubspotFields.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-3">
                <span className="w-28 text-sm font-medium text-slate-600">{label}</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <select
                  value={mappedFields[key] || ''}
                  onChange={(e) => setMappedFields(prev => ({ ...prev, [key]: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:border-hubspot-orange focus:ring-2 focus:ring-hubspot-orange/20 outline-none"
                >
                  <option value="">-- Select column --</option>
                  {parsedData[0] && Object.keys(parsedData[0]).map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Preview */}
          <div>
            <h4 className="font-medium text-hubspot-dark mb-3">Preview (First 5 contacts)</h4>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    {hubspotFields.slice(0, 5).map(({ key, label }) => (
                      <th key={key}>{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsedData.slice(0, 5).map((row, idx) => (
                    <tr key={idx}>
                      {hubspotFields.slice(0, 5).map(({ key }) => (
                        <td key={key} className="text-sm text-slate-600">
                          {mappedFields[key] ? row[mappedFields[key]] || '-' : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Upload Button */}
          <div className="flex justify-end">
            <button
              onClick={handleUpload}
              disabled={isLoading || !Object.keys(mappedFields).length}
              className="btn-primary flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload {parsedData.length} Contacts to HubSpot</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
