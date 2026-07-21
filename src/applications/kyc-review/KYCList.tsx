import { useState } from 'react';
import { KYCRecord } from './types';
import { useKYCData } from './hooks/useKYCData';
import { Search, Filter, CheckCircle, XCircle, MessageSquare, Globe, Clock, User, FileText, X, Eye } from 'lucide-react';

export function KYCList() {
  const { data, loading, error } = useKYCData();
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_review' | 'approved' | 'rejected' | 'more_info_requested'>('all');
  const [countryFilter, setCountryFilter] = useState<'all' | string>('all');
  const [selectedRecord, setSelectedRecord] = useState<KYCRecord | null>(null);

  const filteredRecords = data.filter(record => {
    const matchesSearch = 
      record.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.applicantEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRisk = riskFilter === 'all' || record.riskLevel === riskFilter;
    const matchesStatus = statusFilter === 'all' || record.verificationStatus === statusFilter;
    const matchesCountry = countryFilter === 'all' || record.country === countryFilter;

    return matchesSearch && matchesRisk && matchesStatus && matchesCountry;
  });

  const statusColors = {
    pending: 'badge-warning',
    in_review: 'badge-info',
    approved: 'badge-success',
    rejected: 'badge-error',
    more_info_requested: 'badge-warning',
  };

  const statusLabels = {
    pending: 'Pending',
    in_review: 'In Review',
    approved: 'Approved',
    rejected: 'Rejected',
    more_info_requested: 'More Info Requested',
  };

  const riskColors = {
    low: 'badge-success',
    medium: 'badge-warning',
    high: 'badge-error',
  };

  const countries = Array.from(new Set(data.map(r => r.country)));

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const updateRecordStatus = (id: string, newStatus: KYCRecord['verificationStatus']) => {
    // Implementation would call API
    console.log(`Updating record ${id} to ${newStatus}`);
  };

  if (loading) return <div className="flex items-center justify-center h-64">Loading...</div>;
  if (error) return <div className="flex items-center justify-center h-64 text-critical">Error: {error.message}</div>;

  return (
    <div className="flex h-full">
      {/* Main List */}
      <div className={`flex-1 space-y-4 transition-all ${selectedRecord ? 'pr-4' : ''}`}>
        {/* Stats. A rule-separated band rather than four boxes — matches the
            dashboard and keeps the vertical space for the table. */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-5 md:grid-cols-4">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-foreground">
              {data.length}
            </div>
            <div className="label-mono mt-1">Total Applications</div>
          </div>
          <div>
            <div className="text-2xl font-semibold tracking-tight text-warning">
              {data.filter(r => r.verificationStatus === 'pending').length}
            </div>
            <div className="label-mono mt-1">Pending Review</div>
          </div>
          <div>
            <div className="text-2xl font-semibold tracking-tight text-critical">
              {data.filter(r => r.riskLevel === 'high').length}
            </div>
            <div className="label-mono mt-1">High Risk</div>
          </div>
          <div>
            <div className="text-2xl font-semibold tracking-tight text-success">
              {data.filter(r => r.verificationStatus === 'approved').length}
            </div>
            <div className="label-mono mt-1">Approved Today</div>
          </div>
        </div>

        {/* Filters. Compact input height — the editorial h-14 field would
            dominate a toolbar sitting above a dense table. */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={14}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder="Search applicants…"
              aria-label="Search applicants"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-compact w-full pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter size={14} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as any)}
              aria-label="Filter by risk level"
              className="input-compact"
            >
              <option value="all">All Risk Levels</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              aria-label="Filter by status"
              className="input-compact"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_review">In Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="more_info_requested">More Info Requested</option>
            </select>

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="Filter by country"
              className="input-compact"
            >
              <option value="all">All Countries</option>
              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="label-mono px-4 py-3 text-left">Applicant</th>
                <th className="label-mono px-4 py-3 text-left">Risk Level</th>
                <th className="label-mono px-4 py-3 text-left">Country</th>
                <th className="label-mono px-4 py-3 text-left">Status</th>
                <th className="label-mono px-4 py-3 text-left">Submitted</th>
                <th className="label-mono px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr 
                  key={record.id} 
                  className={`border-b border-border hover:bg-card/50 transition-colors cursor-pointer ${
                    selectedRecord?.id === record.id ? 'bg-accent/10' : ''
                  }`}
                  onClick={() => setSelectedRecord(record)}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center text-accent text-sm font-medium">
                        {getInitials(record.applicantName)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">{record.applicantName}</div>
                        <div className="text-xs text-muted-foreground">{record.applicantEmail}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge ${riskColors[record.riskLevel]}`}>
                      {record.riskLevel.charAt(0).toUpperCase() + record.riskLevel.slice(1)} Risk
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 text-sm text-foreground">
                      <Globe size={14} className="text-muted-foreground" />
                      {record.country}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge ${statusColors[record.verificationStatus]}`}>
                      {statusLabels[record.verificationStatus]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {new Date(record.submittedDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="btn-ghost p-2" title="View details">
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => updateRecordStatus(record.id, 'approved')}
                        className="btn-ghost p-2 text-success" 
                        title="Approve"
                      >
                        <CheckCircle size={16} />
                      </button>
                      <button 
                        onClick={() => updateRecordStatus(record.id, 'rejected')}
                        className="btn-ghost p-2 text-critical" 
                        title="Reject"
                      >
                        <XCircle size={16} />
                      </button>
                      <button 
                        onClick={() => updateRecordStatus(record.id, 'more_info_requested')}
                        className="btn-ghost p-2 text-warning" 
                        title="Request more info"
                      >
                        <MessageSquare size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel */}
      {selectedRecord && (
        <div className="w-96 bg-card border-l border-border overflow-y-auto">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Application Details</h3>
            <button 
              onClick={() => setSelectedRecord(null)}
              className="p-1 hover:bg-border rounded transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 space-y-6">
            {/* Applicant Info */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center text-accent text-xl font-medium">
                  {getInitials(selectedRecord.applicantName)}
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-foreground">{selectedRecord.applicantName}</h4>
                  <p className="text-sm text-muted-foreground">{selectedRecord.applicantEmail}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Globe size={16} className="text-muted-foreground" />
                  <span className="text-muted-foreground">Country:</span>
                  <span className="text-foreground">{selectedRecord.country}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-muted-foreground" />
                  <span className="text-muted-foreground">Submitted:</span>
                  <span className="text-foreground">{new Date(selectedRecord.submittedDate).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User size={16} className="text-muted-foreground" />
                  <span className="text-muted-foreground">Assigned to:</span>
                  <span className="text-foreground">{selectedRecord.assignedTo}</span>
                </div>
              </div>
            </div>

            {/* Status & Risk */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Risk Level</span>
                <span className={`badge ${riskColors[selectedRecord.riskLevel]}`}>
                  {selectedRecord.riskLevel.charAt(0).toUpperCase() + selectedRecord.riskLevel.slice(1)} Risk
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className={`badge ${statusColors[selectedRecord.verificationStatus]}`}>
                  {statusLabels[selectedRecord.verificationStatus]}
                </span>
              </div>
            </div>

            {/* Documents */}
            <div>
              <h5 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <FileText size={16} />
                Documents ({selectedRecord.documents.length})
              </h5>
              <div className="space-y-2">
                {selectedRecord.documents.map((doc) => (
                  <div key={doc.id} className="card p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground capitalize">
                        {doc.type.replace('_', ' ')}
                      </span>
                      <span className={`badge ${doc.status === 'verified' ? 'badge-success' : doc.status === 'rejected' ? 'badge-error' : 'badge-warning'}`}>
                        {doc.status}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Uploaded: {new Date(doc.uploadedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {selectedRecord.notes && (
              <div>
                <h5 className="text-sm font-medium text-foreground mb-2">Notes</h5>
                <div className="card p-3 text-sm text-foreground">
                  {selectedRecord.notes}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2">
              <button 
                onClick={() => updateRecordStatus(selectedRecord.id, 'approved')}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                <CheckCircle size={16} />
                Approve Application
              </button>
              <button 
                onClick={() => updateRecordStatus(selectedRecord.id, 'rejected')}
                className="w-full btn-secondary flex items-center justify-center gap-2"
              >
                <XCircle size={16} />
                Reject Application
              </button>
              <button 
                onClick={() => updateRecordStatus(selectedRecord.id, 'more_info_requested')}
                className="w-full btn-ghost flex items-center justify-center gap-2"
              >
                <MessageSquare size={16} />
                Request More Information
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
