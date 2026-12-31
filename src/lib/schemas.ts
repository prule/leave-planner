import { z } from "zod";

export const SettingsSchema = z.object({
  startBalance: z.number(),
  startDate: z.string(),
  defaultAccrualRate: z.number(),
  projectionHorizon: z.number(),
  hoursPerDay: z.number(),
  financialYearStartMonth: z.number().int().min(1).max(12),
  publicHolidayUrlTemplate: z.string(),
  holidayCountry: z.string(),
  holidayCounty: z.string(),
});

export const PartialSettingsSchema = SettingsSchema.partial();

export const LeaveEntrySchema = z.object({
  id: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  hoursTaken: z.number(),
  description: z.string(),
});

export const MonthlyBalanceSchema = z.object({
  month: z.string(),
  accrual: z.number().nullable().optional(),
  balance: z.number().nullable().optional(),
  notes: z.string().optional(),
});

export const StoredLeavePlannerSchema = z.object({
  settings: PartialSettingsSchema.optional(),
  leaveEntries: z.array(LeaveEntrySchema).optional(),
  monthlyBalances: z.array(MonthlyBalanceSchema).optional(),
  wfhDates: z.array(z.string()).optional(),
});

export const ImportLeavePlannerSchema = z.object({
  settings: PartialSettingsSchema,
  leaveEntries: z.array(LeaveEntrySchema),
  monthlyBalances: z.array(MonthlyBalanceSchema),
  wfhDates: z.array(z.string()).optional(),
});

export const CountrySchema = z.object({
  countryCode: z.string(),
  name: z.string(),
});

export const CountriesResponseSchema = z.array(CountrySchema);

export const PublicHolidaySchema = z.object({
  date: z.string(),
  name: z.string(),
  global: z.boolean().optional(),
  counties: z.array(z.string()).nullable().optional(),
});

export const PublicHolidaysResponseSchema = z.array(PublicHolidaySchema);

export type PublicHoliday = z.infer<typeof PublicHolidaySchema>;
export type Country = z.infer<typeof CountrySchema>;
