import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Use 10.0.2.2 for Android Emulator, or your machine's IP for physical device
const BASE_URL = 'http://10.153.171.59:5000/api';

const api = axios.create({
    baseURL: BASE_URL,
});

api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = await AsyncStorage.getItem('refreshToken');
                if (!refreshToken) {
                    // No refresh token, logout user
                    await AsyncStorage.multiRemove(['token', 'refreshToken', 'user']);
                    // Ideally redirect to login, but state change in AuthContext will handle it if we could trigger it.
                    // For now, just reject.
                    return Promise.reject(error);
                }

                const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
                const { token } = res.data;

                await AsyncStorage.setItem('token', token);

                // Update header and retry
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return api(originalRequest);
            } catch (refreshError) {
                console.error('Token refresh failed:', refreshError);
                // Clear auth data
                await AsyncStorage.multiRemove(['token', 'refreshToken', 'user']);
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;
export { BASE_URL };
