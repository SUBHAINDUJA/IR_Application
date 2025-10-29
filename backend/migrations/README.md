# Database Migration Guide

## Overview
This directory contains all database migration files for the IR Portal enhancement project. Migrations are organized into 4 phases for safe, incremental implementation.

## Migration Files

### Phase 1 - Critical Foundation
- **phase1_critical.sql**: Schema changes for semester tracking and indexes
- **phase1_data_migration.js**: Populate semester data for existing records
- **rollback_phase1.sql**: Rollback Phase 1 changes

### Phase 2 - Reporting & Analytics
- **phase2_reporting.sql**: Analytics tables and report metadata
- **rollback_phase2.sql**: Rollback Phase 2 changes

### Phase 3 - Access Control & Security
- **phase3_access_control.sql**: Audit logging and access tracking
- **rollback_phase3.sql**: Rollback Phase 3 changes

### Phase 4 - Performance Optimization
- **phase4_optimization.sql**: Composite indexes and caching
- **rollback_phase4.sql**: Rollback Phase 4 changes

## Execution Instructions

### Prerequisites
1. **ALWAYS backup your database first!**
   ```powershell
   mysqldump -u root -p industry_db > backup_$(Get-Date -Format "yyyyMMdd_HHmmss").sql
   ```

2. Ensure you have proper database credentials

### Phase 1 Execution
```powershell
# Navigate to backend directory
cd D:\Ai-Projects\IR-Portal\IR-Portal\mern-app\backend

# Execute SQL migration
mysql -u root -p industry_db < migrations/phase1_critical.sql

# Run data migration
node migrations/phase1_data_migration.js

# Verify
mysql -u root -p industry_db -e "DESCRIBE applications; SHOW INDEX FROM applications;"
```

### Phase 2 Execution
```powershell
# Execute after Phase 1 is tested and stable
mysql -u root -p industry_db < migrations/phase2_reporting.sql

# Verify
mysql -u root -p industry_db -e "SHOW TABLES LIKE '%analytics%';"
```

### Phase 3 Execution
```powershell
# Execute after Phase 2 is tested and stable
mysql -u root -p industry_db < migrations/phase3_access_control.sql

# Verify
mysql -u root -p industry_db -e "SHOW TABLES LIKE '%audit%';"
```

### Phase 4 Execution
```powershell
# Execute after Phase 3 is tested and stable
mysql -u root -p industry_db < migrations/phase4_optimization.sql

# Verify
mysql -u root -p industry_db -e "SHOW INDEX FROM applications;"
```

## Rollback Instructions

If you encounter issues with any phase, you can rollback:

```powershell
# Rollback Phase 1
mysql -u root -p industry_db < migrations/rollback_phase1.sql

# Rollback Phase 2
mysql -u root -p industry_db < migrations/rollback_phase2.sql

# Rollback Phase 3
mysql -u root -p industry_db < migrations/rollback_phase3.sql

# Rollback Phase 4
mysql -u root -p industry_db < migrations/rollback_phase4.sql
```

**WARNING:** Rollback will delete data! Make sure you have backups.

## Verification Queries

After each phase, verify the changes:

```sql
-- Check new columns
DESCRIBE applications;
DESCRIBE student_applications;
DESCRIBE reports;

-- Verify indexes
SHOW INDEX FROM applications;
SHOW INDEX FROM student_applications;
SHOW INDEX FROM users;

-- Check data integrity (Phase 1)
SELECT COUNT(*) FROM applications WHERE semester IS NOT NULL;
SELECT COUNT(*) FROM student_applications WHERE semester IS NOT NULL;

-- Verify new tables (Phase 2+)
SHOW TABLES LIKE '%analytics%';
SHOW TABLES LIKE '%audit%';
SHOW TABLES LIKE '%cache%';
```

## Important Notes

1. **Execute phases in order**: 1 → 2 → 3 → 4
2. **Test after each phase** before proceeding to the next
3. **Keep backups** of each successful phase
4. **Monitor performance** after adding indexes
5. **Check application logs** for any errors after migration

## Support

If you encounter issues:
1. Check error messages carefully
2. Verify database connection credentials
3. Ensure you have proper permissions
4. Restore from backup if necessary
5. Review the migration SQL for syntax errors

## Migration Status Tracking

- [ ] Phase 1 - Critical Foundation
- [ ] Phase 2 - Reporting & Analytics
- [ ] Phase 3 - Access Control & Security
- [ ] Phase 4 - Performance Optimization
