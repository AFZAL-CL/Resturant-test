import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
let token = '';
let branchId = '';
let tableId = '';

const run = async () => {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@example.com',
            password: 'password123'
        });
        token = loginRes.data.token;
        console.log('Logged in.');

        // 2. Get Branch
        console.log('Fetching branches...');
        const branchRes = await axios.get(`${API_URL}/branches`);
        branchId = branchRes.data[0]._id;
        console.log('Branch ID:', branchId);

        // 3. Get Floor Map (Initial)
        console.log('Fetching floor map...');
        const mapRes = await axios.get(`${API_URL}/tables/branch/${branchId}/floormap`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Floor Map Tables:', mapRes.data.length);
        console.log('First Table Status:', mapRes.data[0]?.status);

        // 4. Create Reservation (Auto-Assign)
        console.log('Creating reservation...');
        const startTime = new Date();
        startTime.setMinutes(startTime.getMinutes() + 60); // 1 hour from now
        const endTime = new Date(startTime);
        endTime.setHours(endTime.getHours() + 2);

        const resRes = await axios.post(`${API_URL}/reservations`, {
            branchId,
            partySize: 2,
            startTime,
            endTime,
            source: 'web'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Reservation Created:', resRes.data._id);
        console.log('Assigned Tables:', resRes.data.tableIds);

        // 5. Get Floor Map (After Reservation)
        // Note: Floor map checks "now" vs reservation time.
        // If reservation is in future, status might be 'available' but we added logic for 'reserved' if soon.
        // Let's check if we can see it as reserved if we set time to now.

        // Let's create a reservation for RIGHT NOW.
        console.log('Creating IMMEDIATE reservation...');
        const now = new Date();
        const later = new Date(now);
        later.setHours(later.getHours() + 2);

        const immediateRes = await axios.post(`${API_URL}/reservations`, {
            branchId,
            partySize: 2,
            startTime: now,
            endTime: later,
            source: 'walk-in'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Immediate Reservation Created:', immediateRes.data._id);

        console.log('Fetching floor map again...');
        const mapRes2 = await axios.get(`${API_URL}/tables/branch/${branchId}/floormap`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        // Find the table that was assigned
        const assignedTableId = immediateRes.data.tableIds[0];
        const table = mapRes2.data.find((t: any) => t._id === assignedTableId);
        console.log(`Table ${assignedTableId} Status:`, table?.status);

        if (table?.status === 'occupied' || table?.status === 'reserved') {
            console.log('SUCCESS: Table status updated correctly.');
        } else {
            console.error('FAILURE: Table status did not update.');
        }

    } catch (error: any) {
        console.error('Error:', error.response?.data || error.message);
    }
};

run();
