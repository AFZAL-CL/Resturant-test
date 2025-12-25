import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function verifyDeliveryFlow() {
    try {
        console.log('--- Starting Verification ---');

        // Health Check
        try {
            await axios.get('http://localhost:5000/');
            console.log('Server is reachable');
        } catch (e: any) {
            console.error('Server is NOT reachable:', e.message);
            return;
        }

        // 1. Register a Driver
        console.log('\n1. Registering Driver...');
        const randomId = Math.floor(Math.random() * 1000000);
        const driverEmail = `driver_${Date.now()}_${randomId}@test.com`;
        const driverPhone = `999${Date.now().toString().slice(-4)}${randomId.toString().slice(-3)}`;
        await axios.post(`${API_URL}/auth/register`, {
            name: 'Test Driver',
            email: driverEmail,
            phone: driverPhone,
            password: 'password123',
            role: 'driver',
            driverDetails: {
                vehicleType: 'Bike',
                licenseNumber: 'DL12345'
            }
        });
        console.log('Driver Registered');

        // 2. Login Driver
        console.log('\n2. Logging in Driver...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: driverEmail,
            password: 'password123'
        });
        const token = loginRes.data.token;
        const driverId = loginRes.data.user.id;
        console.log('Driver Logged In, Token obtained');

        // 3. Create a Delivery Order (Admin/Customer side simulation)
        // Need a branch ID first
        const branches = await axios.get(`${API_URL}/branches`);
        const branchId = branches.data[0]._id;

        console.log('\n3. Creating Delivery Order...');
        const orderRes = await axios.post(`${API_URL}/orders`, {
            branchId,
            type: 'delivery',
            items: [], // Simplified
            subtotal: 500,
            total: 550,
            deliveryFee: 50,
            deliveryAddress: {
                street: '123 Test St',
                city: 'Test City',
                zip: '12345',
                coordinates: [12.9716, 77.5946]
            },
            guestInfo: { name: 'Test Customer', phone: '1234567890' }
        });
        const orderId = orderRes.data._id;
        console.log(`Order Created: ${orderId}`);

        console.log('\n3.5. Registering Admin to update status...');
        const adminEmail = `admin_${Date.now()}_${randomId}@test.com`;
        await axios.post(`${API_URL}/auth/register`, {
            name: 'Test Admin',
            email: adminEmail,
            phone: `888${Date.now().toString().slice(-4)}${randomId.toString().slice(-3)}`,
            password: 'password123',
            role: 'admin'
        });
        const adminLogin = await axios.post(`${API_URL}/auth/login`, {
            email: adminEmail,
            password: 'password123'
        });
        const adminToken = adminLogin.data.token;

        try {
            await axios.put(`${API_URL}/orders/${orderId}/status`, { status: 'ready' }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            console.log('Order marked as Ready');
        } catch (e) {
            console.log('Could not update status via API, trying to proceed anyway (might fail if strict)');
        }

        // 4. Driver Fetches Jobs
        console.log('\n4. Fetching Available Jobs...');
        const jobsRes = await axios.get(`${API_URL}/delivery/jobs`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(`Jobs Found: ${jobsRes.data.length}`);

        // 5. Accept Job
        console.log('\n5. Accepting Job...');
        const acceptRes = await axios.post(`${API_URL}/delivery/jobs/${orderId}/accept`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Job Accepted:', acceptRes.data.status);
        const otp = acceptRes.data.deliveryDetails.otp;
        console.log(`OTP Generated: ${otp}`);

        // 6. Update Location
        console.log('\n6. Updating Location...');
        await axios.post(`${API_URL}/delivery/location`, {
            latitude: 12.98,
            longitude: 77.60
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Location Updated');

        // 7. Verify OTP (Complete Delivery)
        console.log('\n7. Verifying OTP...');
        const verifyRes = await axios.post(`${API_URL}/delivery/jobs/${orderId}/verify-otp`, {
            otp
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Delivery Verified:', verifyRes.data.message);

        console.log('\n--- Verification Successful ---');

    } catch (error: any) {
        console.error('Verification Failed:', error.message);
        if (error.response) {
            console.error('Response Data:', error.response.data);
            console.error('Response Status:', error.response.status);
        } else {
            console.error('Full Error:', error);
        }
    }
}

verifyDeliveryFlow();
