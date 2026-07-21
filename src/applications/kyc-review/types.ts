export interface KYCRecord {
  id: string;
  applicantName: string;
  applicantEmail: string;
  country: string;
  riskLevel: 'low' | 'medium' | 'high';
  submittedDate: string;
  verificationStatus: 'pending' | 'in_review' | 'approved' | 'rejected' | 'more_info_requested';
  documents: Document[];
  notes?: string;
  assignedTo?: string;
  lastUpdated?: string;
}

export interface Document {
  id: string;
  type: 'passport' | 'drivers_license' | 'utility_bill' | 'bank_statement' | 'government_id';
  status: 'verified' | 'pending' | 'rejected';
  url: string;
  uploadedAt: string;
}
