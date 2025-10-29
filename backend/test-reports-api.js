const axios = require('axios');

// Test HOD Reports API
const testHODReports = async () => {
  try {
    const hodUser = {
      id: 6,
      name: 'Dr. Srinivasagan K.G',
      email: 'hod.it@nec.edu.in',
      role: 'hod',
      department: 'IT'
    };

    console.log('🔍 Testing HOD Reports API...');
    console.log('User:', hodUser);

    const response = await axios.get('http://localhost:5000/api/reports/hod/reports', {
      headers: {
        user: JSON.stringify(hodUser)
      }
    });

    console.log('\n✅ API Response:');
    console.log('Total Records:', response.data.length);
    console.log('\nRecords:');
    response.data.forEach((record, index) => {
      console.log(`\n${index + 1}. ${record.application_type}`);
      console.log(`   Student: ${record.student_name} (${record.student_email})`);
      console.log(`   Company/Event: ${record.company_name}`);
      console.log(`   Status: ${record.status}`);
      console.log(`   Department: ${record.department}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
};

// Test IR Reports API
const testIRReports = async () => {
  try {
    const irUser = {
      id: 10,
      name: 'Dean IR',
      email: 'dean.ir@nec.edu.in',
      role: 'vadmin',
      department: 'All'
    };

    console.log('\n\n🔍 Testing IR Reports API...');
    console.log('User:', irUser);

    const response = await axios.get('http://localhost:5000/api/reports/ir/all', {
      headers: {
        user: JSON.stringify(irUser)
      }
    });

    console.log('\n✅ API Response:');
    console.log('Total Records:', response.data.length);
    console.log('\nRecords:');
    response.data.forEach((record, index) => {
      console.log(`\n${index + 1}. ${record.application_type}`);
      console.log(`   Student: ${record.student_name} (${record.student_email})`);
      console.log(`   Company/Event: ${record.company_name}`);
      console.log(`   Status: ${record.status}`);
      console.log(`   Department: ${record.department}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
};

// Run tests
const runTests = async () => {
  console.log('═══════════════════════════════════════════════');
  console.log('        REPORTS API TEST SCRIPT');
  console.log('═══════════════════════════════════════════════\n');

  await testHODReports();
  await testIRReports();

  console.log('\n═══════════════════════════════════════════════');
  console.log('        TESTS COMPLETED');
  console.log('═══════════════════════════════════════════════\n');
};

runTests();
