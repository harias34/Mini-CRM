import { z } from "zod";

export const CUSTOMER_STATUSES = ["Active", "Inactive"] as const;

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Interested",
  "Converted",
  "Lost",
] as const;

export const ACTIVITY_TYPES = [
  "Call",
  "Meeting",
  "Follow-up",
  "Email",
  "Note",
] as const;

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters long."),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Customer name is required."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(5, "Phone number is required."),
  company: z.string().trim().min(1, "Company name is required."),
  address: z.string().trim().optional().default(""),
  status: z.enum(CUSTOMER_STATUSES).default("Active"),
});

export const leadSchema = z.object({
  title: z.string().trim().min(2, "Lead title is required."),
  customerId: z.string().trim().min(1, "Please select a customer."),
  source: z.string().trim().min(1, "Lead source is required."),
  status: z.enum(LEAD_STATUSES).default("New"),
  value: z.coerce
    .number({ message: "Lead value must be a number." })
    .min(0, "Lead value cannot be negative."),
});

export const leadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
});

export const activitySchema = z.object({
  customerId: z.string().trim().min(1, "Please select a customer."),
  type: z.enum(ACTIVITY_TYPES),
  description: z
    .string()
    .trim()
    .min(3, "Please enter a brief description of the interaction."),
  activityDate: z.string().optional(),
});
