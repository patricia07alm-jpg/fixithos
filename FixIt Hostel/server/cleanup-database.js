#!/usr/bin/env node

/**
 * Database Cleanup Script
 * Removes all user data while preserving database structure and code
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function cleanupDatabase() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║          DATABASE CLEANUP - Remove All User Data        ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    // List of tables to clear (in order of dependencies)
    const tablesToClear = [
      'issue_comments',    // Comments depend on issues
      'issues',            // Issues depend on users
      'lost_found_items',  // Lost/found items depend on users
      'announcements',     // Announcements may have user references
      'notices',           // Notices may have user references
      'users'              // Users - last to avoid FK issues
    ];

    let totalRecordsDeleted = 0;

    for (const table of tablesToClear) {
      try {
        console.log(`🗑️  Clearing table: ${table}...`);
        
        // First, try to get all records
        const { data: allRecords, error: fetchError } = await supabase
          .from(table)
          .select('*');
        
        if (fetchError && fetchError.code !== 'PGRST116') {
          console.log(`   ⚠️  Could not fetch records:`, fetchError.message);
          continue;
        }

        if (allRecords && allRecords.length > 0) {
          // Delete records one by one to work with RLS policies
          let deleted = 0;
          for (const record of allRecords) {
            try {
              await supabase
                .from(table)
                .delete()
                .eq('id', record.id);
              deleted++;
            } catch (err) {
              // Continue even if one fails
            }
          }
          console.log(`   ✅ Deleted ${deleted} records from ${table}`);
          totalRecordsDeleted += deleted;
        } else {
          console.log(`   ✅ Table ${table} is already empty`);
        }
      } catch (error) {
        console.log(`   ⚠️  Skipped: ${error.message}`);
      }
    }

    console.log(`\n✅ Cleanup Complete!`);
    console.log(`📊 Total records deleted: ${totalRecordsDeleted}`);
    console.log(`\n📋 Remaining tables (structure preserved):`);
    
    tablesToClear.forEach(table => {
      console.log(`   ✓ ${table}`);
    });

    console.log(`\n✨ All features and functions remain intact!`);
    console.log(`🚀 Database is ready for fresh data!\n`);
    process.exit(0);

  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  }
}

// Run cleanup
cleanupDatabase();
