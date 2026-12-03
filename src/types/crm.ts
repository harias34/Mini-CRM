/**
 * Core domain types for the Mini CRM application.
 * These mirror the entities defined in the project proposal:
 * Users, Customers, Leads, and Activities.
 */

export type CustomerStatus = "Active" | "Inactive";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Interested"
  | "Converted"
  | "Lost";

export type ActivityType = "Call" | "Meeting" | "Follow-up" | "Email" | "Note";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  status: CustomerStatus;
  createdAt: string;
}

export interface CustomerSummary extends Customer {
  _count?: {
    leads: number;
    activities: number;
  };
}

export interface Lead {
  id: string;
  title: string;
  customerId: string;
  source: string;
  status: LeadStatus;
  value: number;
  createdAt: string;
}

export interface LeadWithCustomer extends Lead {
  customer: {
    id: string;
    name: string;
    company: string;
  };
}

export interface Activity {
  id: string;
  customerId: string;
  type: ActivityType;
  description: string;
  activityDate: string;
}

export interface ActivityWithCustomer extends Activity {
  customer: {
    id: string;
    name: string;
    company: string;
  };
}

export interface CustomerDetail extends Customer {
  leads: Lead[];
  activities: Activity[];
}

export interface DashboardStats {
  totalCustomers: number;
  activeCustomers: number;
  totalLeads: number;
  activeLeads: number;
  convertedLeads: number;
  lostLeads: number;
  pipelineValue: number;
  convertedValue: number;
  leadStatusBreakdown: Array<{
    status: LeadStatus;
    count: number;
    value: number;
  }>;
  recentActivities: ActivityWithCustomer[];
  recentLeads: LeadWithCustomer[];
}
