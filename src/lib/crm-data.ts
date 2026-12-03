import { prisma } from "@/lib/prisma";
import { LEAD_STATUSES } from "@/lib/validations";
import type {
  ActivityType,
  ActivityWithCustomer,
  CustomerDetail,
  CustomerStatus,
  CustomerSummary,
  DashboardStats,
  LeadStatus,
  LeadWithCustomer,
} from "@/types/crm";

export async function getDashboardStats(): Promise<DashboardStats> {
  const [customers, leads, recentActivitiesRaw, recentLeadsRaw] =
    await Promise.all([
      prisma.customer.findMany({
        select: { status: true },
      }),
      prisma.lead.findMany({
        select: { status: true, value: true },
      }),
      prisma.activity.findMany({
        take: 6,
        orderBy: { activityDate: "desc" },
        include: {
          customer: {
            select: { id: true, name: true, company: true },
          },
        },
      }),
      prisma.lead.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          customer: {
            select: { id: true, name: true, company: true },
          },
        },
      }),
    ]);

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter((c) => c.status === "Active").length;

  const totalLeads = leads.length;
  const activeStatuses = new Set(["New", "Contacted", "Interested"]);
  const activeLeads = leads.filter((l) => activeStatuses.has(l.status)).length;
  const convertedLeads = leads.filter((l) => l.status === "Converted").length;
  const lostLeads = leads.filter((l) => l.status === "Lost").length;

  const pipelineValue = leads
    .filter((l) => activeStatuses.has(l.status))
    .reduce((sum, l) => sum + l.value, 0);

  const convertedValue = leads
    .filter((l) => l.status === "Converted")
    .reduce((sum, l) => sum + l.value, 0);

  const leadStatusBreakdown = LEAD_STATUSES.map((status) => {
    const matching = leads.filter((l) => l.status === status);
    return {
      status: status as LeadStatus,
      count: matching.length,
      value: matching.reduce((sum, l) => sum + l.value, 0),
    };
  });

  const recentActivities: ActivityWithCustomer[] = recentActivitiesRaw.map(
    (activity) => ({
      id: activity.id,
      customerId: activity.customerId,
      type: activity.type as ActivityType,
      description: activity.description,
      activityDate: activity.activityDate.toISOString(),
      customer: activity.customer,
    })
  );

  const recentLeads: LeadWithCustomer[] = recentLeadsRaw.map((lead) => ({
    id: lead.id,
    title: lead.title,
    customerId: lead.customerId,
    source: lead.source,
    status: lead.status as LeadStatus,
    value: lead.value,
    createdAt: lead.createdAt.toISOString(),
    customer: lead.customer,
  }));

  return {
    totalCustomers,
    activeCustomers,
    totalLeads,
    activeLeads,
    convertedLeads,
    lostLeads,
    pipelineValue,
    convertedValue,
    leadStatusBreakdown,
    recentActivities,
    recentLeads,
  };
}

export async function listCustomers(filters?: {
  search?: string;
  status?: string;
}): Promise<CustomerSummary[]> {
  const search = filters?.search?.trim();
  const status = filters?.status?.trim();

  const where: {
    status?: string;
    OR?: Array<{
      name?: { contains: string };
      email?: { contains: string };
      company?: { contains: string };
    }>;
  } = {};

  if (status && status !== "All") {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { company: { contains: search } },
    ];
  }

  const customers = await prisma.customer.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { leads: true, activities: true },
      },
    },
  });

  return customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    company: customer.company,
    address: customer.address,
    status: customer.status as CustomerStatus,
    createdAt: customer.createdAt.toISOString(),
    _count: customer._count,
  }));
}

export async function getCustomerById(
  id: string
): Promise<CustomerDetail | null> {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      leads: { orderBy: { createdAt: "desc" } },
      activities: { orderBy: { activityDate: "desc" } },
    },
  });

  if (!customer) return null;

  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    company: customer.company,
    address: customer.address,
    status: customer.status as CustomerStatus,
    createdAt: customer.createdAt.toISOString(),
    leads: customer.leads.map((lead) => ({
      id: lead.id,
      title: lead.title,
      customerId: lead.customerId,
      source: lead.source,
      status: lead.status as LeadStatus,
      value: lead.value,
      createdAt: lead.createdAt.toISOString(),
    })),
    activities: customer.activities.map((activity) => ({
      id: activity.id,
      customerId: activity.customerId,
      type: activity.type as ActivityType,
      description: activity.description,
      activityDate: activity.activityDate.toISOString(),
    })),
  };
}

export async function listLeads(filters?: {
  search?: string;
  status?: string;
}): Promise<LeadWithCustomer[]> {
  const search = filters?.search?.trim();
  const status = filters?.status?.trim();

  const where: {
    status?: string;
    OR?: Array<{
      title?: { contains: string };
      source?: { contains: string };
      customer?: { name?: { contains: string }; company?: { contains: string } };
    }>;
  } = {};

  if (status && status !== "All") {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { source: { contains: search } },
      { customer: { name: { contains: search } } },
      { customer: { company: { contains: search } } },
    ];
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      customer: {
        select: { id: true, name: true, company: true },
      },
    },
  });

  return leads.map((lead) => ({
    id: lead.id,
    title: lead.title,
    customerId: lead.customerId,
    source: lead.source,
    status: lead.status as LeadStatus,
    value: lead.value,
    createdAt: lead.createdAt.toISOString(),
    customer: lead.customer,
  }));
}

export async function listActivities(filters?: {
  customerId?: string;
  type?: string;
  search?: string;
}): Promise<ActivityWithCustomer[]> {
  const customerId = filters?.customerId?.trim();
  const type = filters?.type?.trim();
  const search = filters?.search?.trim();

  const where: {
    customerId?: string;
    type?: string;
    OR?: Array<{
      description?: { contains: string };
      customer?: { name?: { contains: string }; company?: { contains: string } };
    }>;
  } = {};

  if (customerId && customerId !== "All") {
    where.customerId = customerId;
  }
  if (type && type !== "All") {
    where.type = type;
  }
  if (search) {
    where.OR = [
      { description: { contains: search } },
      { customer: { name: { contains: search } } },
      { customer: { company: { contains: search } } },
    ];
  }

  const activities = await prisma.activity.findMany({
    where,
    orderBy: { activityDate: "desc" },
    include: {
      customer: {
        select: { id: true, name: true, company: true },
      },
    },
  });

  return activities.map((activity) => ({
    id: activity.id,
    customerId: activity.customerId,
    type: activity.type as ActivityType,
    description: activity.description,
    activityDate: activity.activityDate.toISOString(),
    customer: activity.customer,
  }));
}
