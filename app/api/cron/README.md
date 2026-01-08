# Cron Jobs API

This directory contains Vercel cron job endpoints for automated tasks.

## Available Cron Jobs

### 1. Daily Attendance Reminder
**Endpoint:** `/api/cron/daily-attendance-reminder`  
**Schedule:** `0 8 * * *` (8:00 AM UTC daily)  
**Purpose:** Identifies employees who haven't checked in today

### 2. Monthly Payroll Generation
**Endpoint:** `/api/cron/monthly-payroll-generation`  
**Schedule:** `0 9 1 * *` (9:00 AM UTC on 1st of each month)  
**Purpose:** Generates payroll records for the previous month

### 3. Weekly Reports
**Endpoint:** `/api/cron/weekly-reports`  
**Schedule:** `0 9 * * 1` (9:00 AM UTC every Monday)  
**Purpose:** Generates weekly attendance and payroll summaries

## Security

All cron jobs are protected by the `CRON_SECRET` environment variable. Vercel automatically adds this header when calling cron jobs, but manual calls require:

```bash
Authorization: Bearer YOUR_CRON_SECRET
```

## Configuration

Cron jobs are configured in `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-attendance-reminder",
      "schedule": "0 8 * * *"
    }
  ]
}
```

## Testing

Test cron jobs manually:

```bash
curl -X GET "https://your-app.vercel.app/api/cron/daily-attendance-reminder" \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## Extending

To add new cron jobs:

1. Create new route in `app/api/cron/your-job/route.ts`
2. Add to `vercel.json` crons array
3. Protect with `CRON_SECRET` check
4. Deploy to Vercel
