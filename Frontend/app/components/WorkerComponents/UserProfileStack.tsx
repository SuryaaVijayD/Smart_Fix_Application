import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { domain } from '@/app/customStyles/custom';

type Booking = {
  customer_name?: string;
  service?: string;
  status?: string;
};

type User = {
  name: string;
  email: string;
  phone: string;
  uid: string;
};

const UserProfileStack: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [userDetails, setUserDetails] = useState<User>({
    name: '',
    email: '',
    phone: '',
    uid: ''
  });
  const [loading, setLoading] = useState<boolean>(false);
  const lastBookingIdRef = useRef<string | null>(null);
  const router = useRouter();

  const showToast = useCallback(
    (type: 'success' | 'error' | 'warning', msg: string) => {
      Toast.show({ type, text1: msg });
    },
    []
  );

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const email = await AsyncStorage.getItem('registerEmail');
      if (!email) return;

      const techResponse = await fetch(`http://${domain}:8001/technicians?email=${email}`);
      const technician = await techResponse.json();
      const techId = technician?.TID || technician?.technician_id;
      if (!techId) return;

      const bookingResponse = await fetch(`http://${domain}:8006/get/booking?tid=${techId}`);
      const bookingData = await bookingResponse.json();
      const bookingId = bookingData?.bookings?.booking_id;
      if (!bookingId) return;

      const fetchBookingdata = await fetch(`http://${domain}:8004/bookings/${bookingId}`);
      const dataDetails = await fetchBookingdata.json();

      const bookingObj: Booking = {
        customer_name: dataDetails.customer_name,
        service: dataDetails.service,
        status: dataDetails.status
      };

      setBookings([bookingObj]);

      const userIdFetch = await fetch(`http://${domain}:8000/users/${dataDetails.UID}`);
      const userData = await userIdFetch.json();
      setUserDetails(userData);

      lastBookingIdRef.current = bookingId;

      await AsyncStorage.setItem('latestBooking', JSON.stringify(bookingObj));
      await AsyncStorage.setItem('bookingUserDetails', JSON.stringify(userData));
    } catch (error) {
      console.log('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePress = async () => {
    try {
      const cid = userDetails.uid;
      if (!cid) {
        showToast('error', 'User ID not found');
        return;
      }

      const response = await fetch(`http://${domain}:8006/customer/location?cid=${cid}`);
      const data = await response.json();

      if (data && data.location) {
        const { latitude, longitude } = data.location;

        // ✅ Use router.push to navigate to MapScreen with params
        router.push({
          pathname: '/components/WorkerComponents/Map',
          params: { latitude: latitude.toString(), longitude: longitude.toString() }
        });
      } else {
        showToast('error', 'Location data not found');
      }
    } catch (error) {
      console.log('Error fetching location:', error);
      showToast('error', 'Failed to fetch location');
    }
  };

  useEffect(() => {
    fetchBookings();

    const interval = setInterval(async () => {
      try {
        const email = await AsyncStorage.getItem('registerEmail');
        if (!email) return;

        const techResponse = await fetch(`http://${domain}:8001/technicians?email=${email}`);
        const technician = await techResponse.json();
        const techId = technician?.TID || technician?.technician_id;
        if (!techId) return;

        const bookingResponse = await fetch(`http://${domain}:8006/get/booking?tid=${techId}`);
        const bookingData = await bookingResponse.json();
        const bookingId = bookingData?.bookings?.booking_id;

        if (bookingId && lastBookingIdRef.current !== bookingId) {
          const bookingDetailRes = await fetch(`http://${domain}:8004/bookings/${bookingId}`);
          const dataDetails = await bookingDetailRes.json();

          const bookingToStore: Booking = {
            customer_name: dataDetails.customer_name,
            service: dataDetails.service,
            status: dataDetails.status
          };

          const userFetch = await fetch(`http://${domain}:8000/users/${dataDetails.UID}`);
          const userData = await userFetch.json();

          setBookings([bookingToStore]);
          setUserDetails(userData);
          lastBookingIdRef.current = bookingId;

          await AsyncStorage.setItem('latestBooking', JSON.stringify(bookingToStore));
          await AsyncStorage.setItem('bookingUserDetails', JSON.stringify(userData));
          showToast('warning', '📦 New Booking Received');
        }
      } catch (error) {
        console.log('Silent error in booking check:', error);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View className="px-5 py-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-xl font-nunito-bold text-black">Received Bookings</Text>
        <TouchableOpacity
          onPress={fetchBookings}
          className="bg-blue-500 px-4 py-1 rounded-full"
        >
          <Text className="text-white font-nunito-medium">Refresh</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleProfilePress}>
        <View className="mb-4 bg-white p-4 rounded-xl shadow">
          <Text className="text-lg font-nunito-bold text-black">User Profile</Text>
          <Text className="text-sm font-nunito-regular text-gray-800 mt-2">
            Name: {userDetails.name || 'N/A'}
          </Text>
          <Text className="text-sm font-nunito-regular text-gray-800">
            Email: {userDetails.email || 'N/A'}
          </Text>
          <Text className="text-sm font-nunito-regular text-gray-800">
            Phone: {userDetails.phone || 'N/A'}
          </Text>
        </View>
      </TouchableOpacity>

      {loading ? (
        <Text className="text-gray-500">Loading bookings...</Text>
      ) : bookings.length === 0 ? (
        <Text className="text-gray-400">No bookings found.</Text>
      ) : (
        <ScrollView>
          {bookings.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="bg-white p-4 mb-3 rounded-xl shadow"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 3,
                elevation: 2
              }}
            >
              <Text className="text-base font-nunito-bold text-blue-900">
                Customer: {item.customer_name || 'N/A'}
              </Text>
              <Text className="text-sm font-nunito-regular text-gray-700 mt-1">
                Service: {item.service || 'N/A'}
              </Text>
              <Text className="text-sm font-nunito-regular text-gray-700">
                Status: {item.status || 'Pending'}
              </Text>
              <Text className='text-blue-600 font-nunito-medium'>
                View Details
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default UserProfileStack;
