import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  BackHandler,
  ActivityIndicator,
  Alert,
} from "react-native";
import Timeline from "react-native-timeline-flatlist";
import MapView, { Marker } from "react-native-maps";
import { router, useLocalSearchParams } from "expo-router";
import { domain } from "@/app/customStyles/custom";
import generateOtp from "@/hooks/GenerateOTP";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import Toast from "react-native-toast-message";

const Status = () => {
  const { technician_id } = useLocalSearchParams();
  const [technicianDetails, setTechnicianDetails] = useState<any>(null);
  const [otp, setOtp] = useState<any>(0);
  const [completedTasks, setCompletedTasks] = useState(2);
  const [isSending, setIsSending] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false); // ✅

  const showToast = useCallback((type: "success" | "error" | "warning", msg: string) => {
    Toast.show({ type, text1: msg });
  }, []);

  useEffect(() => {
    const fetchTechnicianDetails = async () => {
      try {
        const response = await fetch(`http://${domain}:8001/technicians/${technician_id}`);
        if (!response.ok) throw new Error("Failed to fetch technician details");
        const data = await response.json();
        setTechnicianDetails(data);
      } catch (error) {
        console.error("Technician fetch error:", error);
      }
    };

    const fetchOTP = async () => {
      try {
        const userdetails = await AsyncStorage.getItem("userInfo");
        const parsed = JSON.parse(userdetails || '{}');
        const userId = parsed?.uid;

        if (userId) {
          const generatedOtp = await generateOtp(userId);
          setOtp(generatedOtp);
        }
      } catch (e) {
        console.error("OTP generation error:", e);
      }
    };

    if (technician_id) {
      fetchTechnicianDetails();
      fetchOTP();
    }

    const onBackPress = () => {
      router.replace("/customer");
      return true;
    };

    const backHandler = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => backHandler.remove();
  }, [technician_id]);

  useEffect(() => {
    const timeIntervals = [3000, 6000, 9000];
    const timeouts: any[] = [];

    timeIntervals.forEach((time, index) => {
      const timeout = setTimeout(() => {
        setCompletedTasks((prev) => prev + 1);
      }, time);
      timeouts.push(timeout);
    });

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, []);

  const handleSendLocation = async () => {
    setIsSending(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        setIsSending(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      const userInfo = await AsyncStorage.getItem("userInfo");
      const parsed = JSON.parse(userInfo || '{}');
      const cid = parsed?.uid;

      if (!cid) {
        alert("User ID not found in AsyncStorage");
        setIsSending(false);
        return;
      }

      const response = await fetch(`http://${domain}:8006/customer/location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cid, latitude, longitude }),
      });

      if (response.ok) {
        showToast("success", "Location sent successfully");
      } else {
        console.error("API error", await response.text());
        alert("Failed to send location");
      }
    } catch (error) {
      console.error("Location send error:", error);
      alert("Error sending location");
    } finally {
      setIsSending(false);
    }
  };

  // ✅ Added Cancel Booking Handler
  const handleCancelBooking = async () => {
    if (!technician_id) return;

    Alert.alert("Cancel Booking", "Are you sure you want to cancel this booking?", [
      {
        text: "No",
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: async () => {
          setIsCancelling(true);
          try {
            const response = await fetch(`http://${domain}:8006/delete/booking?tid=${technician_id}`, {
              method: "DELETE",
            });

            if (response.ok) {
              showToast("success", "Booking cancelled successfully");
              router.replace("/customer");
            } else {
              showToast("error", "Failed to cancel booking");
            }
          } catch (err) {
            console.error("Cancel booking error:", err);
            showToast("error", "An error occurred");
          } finally {
            setIsCancelling(false);
          }
        },
      },
    ]);
  };

  const timelineData = [
    { time: "9:00 AM", title: "Registered", description: "Booking confirmed" },
    { time: "9:30 AM", title: "Arriving", description: "Worker on the way" },
    { time: "10:00 AM", title: "Working", description: "Work in progress" },
    { time: "11:00 AM", title: "Checking Phase", description: "Quality check ongoing" },
    { time: "11:30 AM", title: "Payment", description: "Pending payment" },
  ];

  const renderCircle = (_: any, index: number) => (
    <View className={`w-5 h-5 rounded-full ${index < completedTasks ? 'bg-green-500' : 'bg-gray-500'}`} />
  );

  const renderDetail = (rowData: any) => (
    <View>
      <Text className="text-lg font-nuniton-semibold">{rowData.title}</Text>
      <Text className="text-gray-900 font-nunito-light">{rowData.description}</Text>
    </View>
  );

  const renderItem = useCallback(() => (
    <View className="px-5 py-12">
      {/* Header */}
      <View className="flex flex-row gap-3">
        <TouchableOpacity onPress={() => router.back()}>
          <Image
            source={require("../../../assets/icons/left-arrow-icon.png")}
            className="w-6 h-6 mt-[24px]"
          />
        </TouchableOpacity>
        <Text className="pt-6 text-3xl ml-20 font-nunito-bold mt-1">Status Tracker</Text>
      </View>

      {/* Technician Info */}
      <Text className="text-gray-800 text-md mt-7 ml-4">Registered</Text>
      <View className="flex-row justify-between items-center bg-white rounded-full p-4 mt-4">
        <View className="flex-row items-center">
          <Image
            source={{ uri: "https://picsum.photos/200/300" }}
            className="w-16 h-16 rounded-full"
          />
          <View className="ml-4">
            <Text className="text-lg font-semibold">
              {technicianDetails ? technicianDetails.name : "No Technician"}
            </Text>
            <Text className="text-gray-300 text-sm mt-2">
              {technicianDetails ? technicianDetails.service_category : "Nothing"}
            </Text>
          </View>
        </View>
        <Text className="text-green-400 font-semibold mr-4">
          {technicianDetails ? "Accepted" : "Yet to book"}
        </Text>
      </View>

      {/* OTP Section */}
      <View className="mt-6 px-2 flex flex-row justify-between">
        <Text className="text-xl font-nunito-bold">OTP:</Text>
        <Text className="tracking-widest font-nunito-bold text-3xl mt-1">
          {otp || "- - - -"}
        </Text>
      </View>

      {/* Location Send Button */}
      <View className="flex flex-row justify-between mt-4 px-2">
        <Text className="text-xl font-nunito-bold">Send Location: </Text>
        <TouchableOpacity
          onPress={handleSendLocation}
          className="px-5 py-2 bg-black rounded-xl"
          disabled={isSending}
        >
          {isSending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white">Send</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Timeline */}
      <Text className="text-3xl mt-8 font-bold px-2">Track</Text>
      <View className="mt-6 px-2">
        <Timeline
          data={timelineData}
          circleSize={20}
          lineColor="transparent"
          timeContainerStyle={{ minWidth: 52 }}
          timeStyle={{
            textAlign: "center",
            backgroundColor: "#14141e",
            color: "white",
            padding: 5,
            borderRadius: 15,
          }}
          titleStyle={{ color: "white", fontWeight: "600" }}
          descriptionStyle={{ color: "gray" }}
          renderDetail={renderDetail}
          renderCircle={renderCircle}
        />
      </View>

      {/* ✅ Cancel Booking */}
      <TouchableOpacity className="flex w-full mt-3" onPress={handleCancelBooking} disabled={isCancelling}>
        <Text className="px-4 py-3 rounded-full bg-red-800 text-white text-lg text-center font-nunito-medium">
          {isCancelling ? "Cancelling..." : "Cancel Booking"}
        </Text>
      </TouchableOpacity>

      {/* Location Map */}
      <Text className="text-xl mt-8">Location of Service</Text>
      <View style={{ width: "100%", height: 240, marginTop: 16, borderRadius: 12, overflow: "hidden" }}>
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: 37.78825,
            longitude: -122.4324,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          <Marker coordinate={{ latitude: 37.78825, longitude: -122.4324 }} title="Service Location" />
        </MapView>
      </View>
    </View>
  ), [completedTasks, technicianDetails, otp, isSending, isCancelling]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <FlatList
          data={[{ key: "status" }]}
          renderItem={renderItem}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{ paddingBottom: 100 }}
        />

        <TouchableOpacity
          onPress={() => console.log("Reached Pressed")}
          style={{
            position: "absolute",
            bottom: 20,
            right: 20,
            backgroundColor: "black",
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 10,
            elevation: 5,
          }}
        >
          <Text className="font-nunito-bold text-white text-xl">Reached</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Status;