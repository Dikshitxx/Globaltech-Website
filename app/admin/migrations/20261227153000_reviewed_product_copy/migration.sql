UPDATE "Product"
SET
  "description" = E'OMS Payroll supports a range of salary and reporting structures. It maintains an employee database with branch, post, department, and grade details, along with salary, leave, and appraisal or promotion history. It handles daily attendance, shifts, salary sheets, TDS calculations, and journal-voucher posting to OMS Accounting.\n\nPayroll workflows also include overtime, payslips by SMS or email, tax slabs, employee travel, retirement, advances and loans, official calendar setup, events, and employee leave entry and approval.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-payroll';
