import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
  TextInput,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import verifyOtp from '../../../hooks/VerifyOTP'; // ✅ Adjust path if needed

const DEFAULT_LOCATION = {
  latitude: 37.78825,
  longitude: -122.4324,
};

type UserDetails = {
  name?: string;
  phone?: string;
};

const Map = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false); // 👈 Added state
  const navigation = useNavigation();
  const { latitude, longitude } = useLocalSearchParams();

  const parsedLatitude = parseFloat(latitude as string) || DEFAULT_LOCATION.latitude;
  const parsedLongitude = parseFloat(longitude as string) || DEFAULT_LOCATION.longitude;

  const region = {
    latitude: parsedLatitude,
    longitude: parsedLongitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const [userData, setUserData] = useState<UserDetails | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('bookingUserDetails');
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setUserData(parsed);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchData();
  }, []);

  const handleCall = () => {
    if (userData?.phone) {
      Linking.openURL(`tel:${userData.phone}`);
    } else {
      Alert.alert('Error', 'Phone number not available');
    }
  };

  const handleOtpVerification = async () => {
    if (!otp) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }

    try {
      setLoading(true);

      const userDetailsString = await AsyncStorage.getItem('bookingUserDetails');
      const userDetails = userDetailsString ? JSON.parse(userDetailsString) : null;

      if (!userDetails || !userDetails.uid) {
        Alert.alert('Error', 'User ID not found');
        return;
      }

      const uid = userDetails.uid;
      const result = await verifyOtp(uid, otp);

      if (result.success) {
        Alert.alert('Success', 'OTP Verified!');
        setOtp('');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('OTP Verification Error:', error);
      Alert.alert('Error', 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        {/* Header */}
        <View className="p-4 pt-12 flex-row items-center bg-white z-10 mt-3">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={28} color="black" />
          </TouchableOpacity>
          <Text className="text-black text-2xl font-bold ml-3">Service Map</Text>
        </View>

        {/* Map */}
        <View className="flex-1 mt-2 rounded-xl overflow-hidden">
          <MapView
            style={{ flex: 1 }}
            initialRegion={region}
            showsUserLocation
            showsMyLocationButton
          >
            <Marker coordinate={region} title="Service Location" />
          </MapView>
        </View>

        {/* Customer Info & Call Button */}
        <View className="p-5 bg-white border-t border-gray-300">
          <Text className="text-xl font-nunito-bold text-black mb-2">Customer Details:</Text>

          <View className="flex-row items-center justify-between mt-3">
              {/* Customer Info */}
              <View className="flex-row items-center space-x-4 mb-3 gap-2">
                <View className="size-16 rounded-full bg-gray-400" />
                <View className="flex flex-col">
                  <Text className="text-gray-700 font-nunito-bold text-xl">{userData?.name ?? 'N/A'}</Text>
                  <Text className="text-gray-700 font-nunito-medium text-base">No: {userData?.phone ?? 'N/A'}</Text>
                </View>
              </View>

              {/* Call Button */}
              <TouchableOpacity
                onPress={handleCall}
                className="bg-black px-4 py-3 rounded-full flex-row justify-center items-center"
              >
                <Ionicons name="call" size={20} color="#fff" />
              </TouchableOpacity>
           </View>

        </View>

        {/* Reached Button */}
        <TouchableOpacity
          className="absolute top-32 right-5 bg-black rounded-full"
          onPress={() => setShowOtp(true)} // 👈 Toggle OTP visibility
        >
          <Text className="text-white px-4 py-2 text-lg font-nunito-semibold">Reached</Text>
        </TouchableOpacity>

        {/* Conditional OTP Section */}
        {showOtp && (
          <View className="p-5 bg-white">
            <Text className="font-nunito-bold text-xl mb-2 text-black">Verify OTP:</Text>
            <View className='flex flex-row justify-between items-center'>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter OTP"
                keyboardType="numeric"
                className="bg-slate-200 w-[180px] h-[45px] rounded-lg px-2 text-black"
              />
              <TouchableOpacity onPress={handleOtpVerification} disabled={loading}>
                <View className="px-4 py-3 mb-3 bg-black w-[120px] rounded-xl mt-4 flex-row justify-center items-center">
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text className="text-white text-center">Verify</Text>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View className='px-4 py-3 flex gap-2'>
          <Text className='text-base font-nunito-bold'>Disclaimer:</Text>
          <Text className='font-nunito-medium'>Please ensure that once you reach the customer location, the customer enables the "Reached" button on their device.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};


export default Map;
