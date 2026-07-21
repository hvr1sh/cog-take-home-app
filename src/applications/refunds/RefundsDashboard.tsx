import { useState } from 'react';
import { RefundRequest } from './types';
import { useRefundsData } from './hooks/useRefundsData';
import { StatBand, StatTile } from '../../components/StatTile';
import { 
  Search, 
  Filter, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle, 
  MoreVertical,
  TrendingUp,
  CreditCard,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export function RefundsDashboard() {
  const { requests, stats, loading, error } = useRefundsData();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'processed'>('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<'all' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'paypal' | 'stripe'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.transactionId.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPaymentMethod = paymentMethodFilter === 'all' || request.paymentMethod === paymentMethodFilter;
    
    const matchesDate = dateFilter === 'all' || 
      (dateFilter === 'today' && new Date(request.createdAt).toDateString() === new Date().toDateString()) ||
      (dateFilter === 'week' && Date.now() - new Date(request.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000) ||
      (dateFilter === 'month' && Date.now() - new Date(request.createdAt).getTime() < 30 * 24 * 60 * 60 * 1000);

    return matchesSearch && matchesStatus && matchesPaymentMethod && matchesDate;
  });

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);

  const statusColors = {
    pending: 'badge-warning',
    approved: 'badge-info',
    rejected: 'badge-error',
    processed: 'badge-success',
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const toggleRowSelection = (id: string) => {
    setSelectedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleAllRows = () => {
    if (selectedRows.size === paginatedRequests.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(paginatedRequests.map(r => r.id)));
    }
  };

  const updateRequestStatus = (id: string, newStatus: RefundRequest['status']) => {
    // Implementation would call API
    console.log(`Updating request ${id} to ${newStatus}`);
  };

  if (loading) return <div className="flex items-center justify-center h-64">Loading...</div>;
  if (error) return <div className="flex items-center justify-center h-64 text-critical">Error: {error.message}</div>;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <StatBand>
        <StatTile
          label="Total Requests"
          value={stats.totalRequests}
          icon={DollarSign}
          note="+12% from last month"
          noteTone="success"
        />
        <StatTile
          label="Pending Amount"
          value={formatCurrency(stats.pendingAmount, 'USD')}
          icon={Clock}
          note="+8% from last week"
          noteTone="warning"
        />
        <StatTile
          label="Processed Amount"
          value={formatCurrency(stats.processedAmount, 'USD')}
          icon={CheckCircle}
          note="+15% from last month"
          noteTone="success"
        />
        <StatTile
          label="Avg. Processing Time"
          value={`${stats.averageProcessingTime}h`}
          icon={TrendingUp}
          note="−0.5h from last month"
          noteTone="success"
        />
      </StatBand>

      {/* Filters */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by customer, email, or transaction ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-compact w-full pl-9"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="input-compact"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="processed">Processed</option>
              </select>
              
              <select
                value={paymentMethodFilter}
                onChange={(e) => setPaymentMethodFilter(e.target.value as any)}
                className="input-compact"
              >
                <option value="all">All Payment Methods</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="paypal">PayPal</option>
                <option value="stripe">Stripe</option>
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as any)}
                className="input-compact"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
            </div>
          </div>
          
          {selectedRows.size > 0 && (
            <div className="flex items-center gap-2 ml-4">
              <span className="text-sm text-muted-foreground">{selectedRows.size} selected</span>
              <button className="btn-primary flex items-center gap-2">
                <CheckCircle size={16} />
                Approve Selected
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <XCircle size={16} />
                Reject Selected
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="py-3 px-4 text-sm font-medium text-muted-foreground w-10">
                <input
                  type="checkbox"
                  checked={selectedRows.size === paginatedRequests.length && paginatedRequests.length > 0}
                  onChange={toggleAllRows}
                  className="rounded"
                />
              </th>
              <th className="label-mono px-4 py-3 text-left">Customer</th>
              <th className="label-mono px-4 py-3 text-left">Transaction ID</th>
              <th className="label-mono px-4 py-3 text-left">Amount</th>
              <th className="label-mono px-4 py-3 text-left">Payment Method</th>
              <th className="label-mono px-4 py-3 text-left">Reason</th>
              <th className="label-mono px-4 py-3 text-left">Status</th>
              <th className="label-mono px-4 py-3 text-left">Created</th>
              <th className="label-mono px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRequests.map((request) => (
              <tr key={request.id} className="border-b border-border hover:bg-card/50 transition-colors">
                <td className="py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedRows.has(request.id)}
                    onChange={() => toggleRowSelection(request.id)}
                    className="rounded"
                  />
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center text-accent text-sm font-medium">
                      {getInitials(request.customerName)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">{request.customerName}</div>
                      <div className="text-xs text-muted-foreground">{request.customerEmail}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-sm font-mono text-accent">{request.transactionId}</span>
                </td>
                <td className="py-3 px-4">
                  <span className="text-sm font-medium text-foreground">
                    {formatCurrency(request.amount, request.currency)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <CreditCard size={14} className="text-muted-foreground" />
                    <span className="capitalize">{request.paymentMethod.replace('_', ' ')}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-sm text-foreground">{request.reason}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`badge ${statusColors[request.status]}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">
                  {new Date(request.createdAt).toLocaleDateString()}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {request.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => updateRequestStatus(request.id, 'approved')}
                          className="btn-ghost p-2 text-success" 
                          title="Approve"
                        >
                          <CheckCircle size={16} />
                        </button>
                        <button 
                          onClick={() => updateRequestStatus(request.id, 'rejected')}
                          className="btn-ghost p-2 text-critical" 
                          title="Reject"
                        >
                          <XCircle size={16} />
                        </button>
                      </>
                    )}
                    <button className="btn-ghost p-2" title="More">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredRequests.length === 0 && (
          <div className="py-12 text-center">
            <XCircle size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No refund requests found matching your filters</p>
          </div>
        )}

        {/* Pagination */}
        {filteredRequests.length > 0 && (
          <div className="border-t border-border p-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredRequests.length)} of {filteredRequests.length} results
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn-ghost p-2 disabled:opacity-50"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-md text-sm ${
                    currentPage === page
                      ? 'bg-accent text-accent-foreground'
                      : 'text-foreground hover:bg-border'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="btn-ghost p-2 disabled:opacity-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
