import { useEffect, useState } from 'react';
import { Image,View, Text, TouchableOpacity } from 'react-native';
import LottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

type Booking = {
  customer_name?: string;
  service?: string;
  status?: string;
};

const Notification = () => {
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const fetchStoredBooking = async () => {
      try {
        const stored = await AsyncStorage.getItem("latestBooking");
        if (stored) {
          setBooking(JSON.parse(stored));
        }
      } catch (err) {
        console.error("Error reading booking from storage:", err);
      }
    };

    fetchStoredBooking();
  }, []);

  return (
    <View className="flex-1 bg-white px-6 py-10 mt-3 relative">
      {/* Header */}
      <View className="items-center mb-6">
        <LottieView
          source={require("../../../assets/animations/bell.json")}
          autoPlay
          loop
          style={{ width: 40, height: 40 }}
        />
        <Text className="text-2xl font-nunito-bold">Notifications</Text>
      </View>

      {/* Booking Info */}
      {booking ? (
        <View className="bg-gray-100 p-4 rounded-lg my-2">
          <Text className="text-lg font-nunito-semibold">Booking Alert</Text>
          <Text className="text-gray-600">Customer: {booking.customer_name}</Text>
          <Text className="text-gray-600">Service: {booking.service}</Text>
          <Text className="text-gray-400 text-sm mt-1">Status: {booking.status}</Text>
        </View>
      ) : (
        <Text className="text-gray-500 text-center mt-10">No booking received.</Text>
      )}

      <View className="absolute bottom-16 left-0 right-0 items-center">
              <TouchableOpacity
                onPress={() => router.back()}
                className="bg-white shadow-sky-300 shadow-2xl rounded-full p-4"
              >
                <Image
                  source={require("../../../assets/icons/close-icon.png")}
                  className="size-6"
                />
              </TouchableOpacity>
            </View>
    </View>
  );
};

export default Notification;
