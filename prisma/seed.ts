import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create a default demo user if none exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: "admin@minicrm.local" },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("Password123!", 10);
    await prisma.user.create({
      data: {
        name: "Alex Morgan",
        email: "admin@minicrm.local",
        passwordHash,
      },
    });
  }

  // Only seed sample CRM records when the customers table is empty
  const customerCount = await prisma.customer.count();
  if (customerCount > 0) {
    console.log("Database already contains CRM records. Skipping seed.");
    return;
  }

  const customerData = [
    {
      name: "Priya Nair",
      email: "priya.nair@brightleaf.co",
      phone: "+1 (555) 234-8810",
      company: "Brightleaf Retail",
      address: "420 Market St, San Francisco, CA",
      status: "Active",
    },
    {
      name: "Daniel Brooks",
      email: "dbrooks@northstarlogistics.com",
      phone: "+1 (555) 482-1934",
      company: "Northstar Logistics",
      address: "118 Harbor Blvd, Seattle, WA",
      status: "Active",
    },
    {
      name: "Sofia Alvarez",
      email: "sofia@alvarezstudio.design",
      phone: "+1 (555) 619-3042",
      company: "Alvarez Design Studio",
      address: "85 Congress Ave, Austin, TX",
      status: "Active",
    },
    {
      name: "Marcus Chen",
      email: "mchen@oakridgehealth.org",
      phone: "+1 (555) 774-5521",
      company: "Oakridge Clinic",
      address: "910 Pine St, Portland, OR",
      status: "Active",
    },
    {
      name: "Hannah Patel",
      email: "hannah@vervecoffee.com",
      phone: "+1 (555) 308-9412",
      company: "Verve Roasters",
      address: "212 Elm St, Denver, CO",
      status: "Inactive",
    },
    {
      name: "Liam O'Connor",
      email: "liam@summitbuilders.io",
      phone: "+1 (555) 891-4470",
      company: "Summit Builders",
      address: "640 Peachtree St, Atlanta, GA",
      status: "Active",
    },
  ];

  const createdCustomers = [];
  for (const data of customerData) {
    const customer = await prisma.customer.create({ data });
    createdCustomers.push(customer);
  }

  const [priya, daniel, sofia, marcus, hannah, liam] = createdCustomers;

  await prisma.lead.createMany({
    data: [
      {
        title: "Annual POS Support Renewal",
        customerId: priya.id,
        source: "Referral",
        status: "Converted",
        value: 4800,
      },
      {
        title: "Warehouse Inventory Portal",
        customerId: daniel.id,
        source: "Website",
        status: "Interested",
        value: 12500,
      },
      {
        title: "Client Retainer Package Q1",
        customerId: sofia.id,
        source: "LinkedIn",
        status: "Contacted",
        value: 3200,
      },
      {
        title: "Patient Intake Automation",
        customerId: marcus.id,
        source: "Inbound Email",
        status: "New",
        value: 8900,
      },
      {
        title: "Wholesale Ordering Add-on",
        customerId: hannah.id,
        source: "Trade Show",
        status: "Lost",
        value: 2400,
      },
      {
        title: "Field Crew Scheduling App",
        customerId: liam.id,
        source: "Website",
        status: "Interested",
        value: 15000,
      },
      {
        title: "Multi-store Analytics Upgrade",
        customerId: priya.id,
        source: "Existing Client",
        status: "Converted",
        value: 6500,
      },
    ],
  });

  const now = Date.now();
  const hoursAgo = (hours: number) => new Date(now - hours * 60 * 60 * 1000);

  await prisma.activity.createMany({
    data: [
      {
        customerId: daniel.id,
        type: "Call",
        description: "Discussed API integration timeline and warehouse barcode requirements.",
        activityDate: hoursAgo(3),
      },
      {
        customerId: priya.id,
        type: "Meeting",
        description: "Signed renewal agreement and reviewed rollout schedule for three stores.",
        activityDate: hoursAgo(18),
      },
      {
        customerId: sofia.id,
        type: "Email",
        description: "Sent updated proposal PDF with tiered monthly retainer pricing.",
        activityDate: hoursAgo(30),
      },
      {
        customerId: marcus.id,
        type: "Follow-up",
        description: "Scheduled discovery call for next Tuesday morning at 10:00 AM.",
        activityDate: hoursAgo(52),
      },
      {
        customerId: liam.id,
        type: "Note",
        description: "Needs mobile offline capability for job-site supervisors.",
        activityDate: hoursAgo(76),
      },
    ],
  });

  console.log("Seeded demo user and sample Mini CRM data.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
