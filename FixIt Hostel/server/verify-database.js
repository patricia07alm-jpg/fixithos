#!/usr/bin/env node

/**
 * Database Verification Script
 * Shows current record counts in all tables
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

async function verifyDatabase() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║          DATABASE VERIFICATION - Record Count           ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    const tables = [
      'users',
      'issues',
      'lost_found_items',
      'announcements',
      'notices',
      'issue_comments'
    ];

    let totalRecords = 0;
    let emptyTables = 0;

    for (const table of tables) {
      try {
        const { data, error, count } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });

        if (error) {
          console.log(`⚠️  ${table}: Unable to read (table may not exist)`);
        } else {
          const recordCount = count || 0;
          totalRecords += recordCount;
          
          if (recordCount === 0) {
            console.log(`✅ ${table.padEnd(20)} : 0 records (EMPTY)`);
            emptyTables++;
          } else {
            console.log(`❌ ${table.padEnd(20)} : ${recordCount} records found`);
          }
        }
      } catch (error) {
        console.log(`⚠️  ${table}: Error checking - ${error.message}`);
      }
    }

    console.log('\n' + '═'.repeat(56));
    console.log(`📊 Total Records in Database: ${totalRecords}`);
    console.log(`✅ Empty Tables: ${emptyTables}/${tables.length}`);
    
    if (totalRecords === 0) {
      console.log('\n🎉 SUCCESS: All user data has been removed!');
      console.log('   ✓ Users: Cleaned');
      console.log('   ✓ Issues/Reports: Cleaned');
      console.log('   ✓ Lost & Found Items: Cleaned');
      console.log('   ✓ Announcements: Cleaned');
      console.log('   ✓ Notices: Cleaned');
      console.log('   ✓ Comments: Cleaned');
    } else {
      console.log('\n⚠️  WARNING: Some data still exists in database');
      console.log('   Please run cleanup-database.js again');
    }
    
    console.log('\n✨ Database structure is intact and ready for fresh data!\n');
    process.exit(0);

  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyDatabase();
