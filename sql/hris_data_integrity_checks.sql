-- QA backend data-integrity verification pack (HRIS / Leave & Payroll domain).
-- Every check returns 0 rows when data is healthy; any returned row indicates a defect.

-- 1. Duplicate check: overlapping or duplicate active leave filings for the same employee & start date
SELECT
  employee_id,
  start_date,
  leave_type,
  COUNT(*) AS duplicate_count
FROM leave_requests
WHERE status IN ('PENDING', 'APPROVED')
GROUP BY employee_id, start_date, leave_type
HAVING COUNT(*) > 1;

-- 2. Duplicate check: multiple payroll deduction rows linked to the same leave request
SELECT
  leave_id,
  COUNT(*) AS item_count
FROM payroll_items
WHERE leave_id IS NOT NULL
GROUP BY leave_id
HAVING COUNT(*) > 1;

-- 3. Orphan record detection: leave requests pointing to non-existent employees
SELECT
  l.leave_id,
  l.employee_id,
  l.status
FROM leave_requests l
LEFT JOIN employees e ON e.employee_id = l.employee_id
WHERE e.employee_id IS NULL;

-- 4. Orphan record detection: payroll items pointing to missing leave requests
SELECT
  p.payroll_item_id,
  p.leave_id,
  p.deduction_amount
FROM payroll_items p
LEFT JOIN leave_requests l ON l.leave_id = p.leave_id
WHERE p.leave_id IS NOT NULL
  AND l.leave_id IS NULL;

-- 5. Boundary & null validation: invalid day counts or missing required fields
SELECT
  leave_id,
  employee_id,
  leave_type,
  days,
  status
FROM leave_requests
WHERE days IS NULL
   OR days <= 0
   OR days > 30
   OR leave_type IS NULL
   OR status IS NULL;

-- 6. Business rule check (BUG-0142): approved unpaid leave missing a payroll deduction entry
SELECT
  l.leave_id,
  l.employee_id,
  l.days,
  p.deduction_amount
FROM leave_requests l
LEFT JOIN payroll_items p ON p.leave_id = l.leave_id
WHERE l.leave_type = 'UNPAID'
  AND l.status = 'APPROVED'
  AND (p.deduction_amount IS NULL OR p.deduction_amount <= 0);

-- 7. Balance integrity check: negative remaining leave balances
SELECT
  employee_id,
  leave_type,
  remaining_days
FROM employee_leave_balances
WHERE remaining_days < 0
   OR remaining_days IS NULL;
