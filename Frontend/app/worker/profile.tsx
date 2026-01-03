import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  BackHandler,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import * as ImagePicker from "expo-image-picker";
import { shadowStyles } from "../customStyles/custom";

interface UserData {
  name?: string;
  service_category?: string;
  phone?: string;
  email?: string;
}

const Profile = () => {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);

  const showToast = useCallback(
    (type: "success" | "error" | "warning", msg: string) => {
      Toast.show({ type, text1: msg });
    },
    []
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await AsyncStorage.getItem("jwtToken");
        const userDetails = await AsyncStorage.getItem("userInfo");
        const profileImg = await AsyncStorage.getItem("pickedImage");
        const storedQR = await AsyncStorage.getItem("qrImage");

        if (!token) {
          router.replace("/");
        }

        if (userDetails) setUserData(JSON.parse(userDetails));
        if (profileImg) setProfileImage(profileImg);
        if (storedQR) setQrImage(storedQR);
      } catch (err) {
        showToast("error", "Failed to load profile data");
      }
    };

    fetchData();

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        router.replace("/");
        return true;
      }
    );
    return () => backHandler.remove();
  }, [router, showToast]);

  const handleLogout = async () => {
    Alert.alert("Confirm Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "OK",
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove([
              "jwtToken",
              "userRole",
              "pickedImage",
              "userInfo",
              "qrImage",
            ]);
            router.replace("/");
          } catch (error) {
            showToast("error", "Log out failed");
          }
        },
      },
    ]);
  };

  const handleUploadQRImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      await AsyncStorage.setItem("qrImage", uri);
      setQrImage(uri);
      showToast("success", "QR Image uploaded");
    }
  };

  return (
    <SafeAreaView>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 7 }}
        className="bg-white"
      >
        {/* Header */}
        <View className="flex-row justify-between items-center w-full px-4">
          <Text className="pt-10 text-4xl font-nunito-bold text-black">You</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Image
              source={require("../../assets/icons/logout-icon.png")}
              className="w-8 h-8 mt-7 mr-2"
            />
          </TouchableOpacity>
        </View>

        {/* Profile Image */}
        <View className="flex flex-col items-center mt-6">
          {profileImage && (
            <Image
              source={{ uri: profileImage }}
              className="w-52 h-52 rounded-full mb-6"
            />
          )}
          <Text className="font-nunito-medium text-3xl text-black">
            {userData?.name || "Name"}
          </Text>
          <Text className="font-nunito-light text-xl text-gray-500">
            {userData?.service_category || "Category"}
          </Text>
        </View>

        {/* Details */}
        <View className="px-4">
          <Text className="font-nunito-bold text-2xl mt-6">Details :</Text>
          <View className="flex flex-row justify-between mt-4">
            <Text className="font-nunito-semibold text-lg">Name:</Text>
            <Text className="font-nunito-semibold text-lg">
              {userData?.name || "Name"}
            </Text>
          </View>
          <View className="flex flex-row justify-between mt-3">
            <Text className="font-nunito-semibold text-lg">Position:</Text>
            <Text className="font-nunito-semibold text-lg">
              {userData?.service_category || "Category"}
            </Text>
          </View>
          <View className="flex flex-row justify-between mt-3">
            <Text className="font-nunito-semibold text-lg">Contact:</Text>
            <Text className="font-nunito-semibold text-lg">
              {userData?.phone || "N/A"}
            </Text>
          </View>
          <View className="flex flex-row justify-between mt-3">
            <Text className="font-nunito-semibold text-lg">Email:</Text>
            <Text className="font-nunito-semibold text-lg">
              {userData?.email || "N/A"}
            </Text>
          </View>
        </View>

        {/* QR Upload */}
        <View className="mt-8 px-4">
          <View className="flex flex-row justify-between">
            <Text className="text-lg font-nunito-bold mb-2">QR Image</Text>
            <TouchableOpacity
              className="bg-blue-600 px-4 py-2 rounded-lg"
              onPress={handleUploadQRImage}
            >
              <Text className="text-white font-nunito-semibold">Upload</Text>
            </TouchableOpacity>
          </View>
          {qrImage ? (
            <Image
              source={{ uri: qrImage }}
              className="w-40 h-40 rounded-md mb-4 mt-5"
              resizeMode="cover"
            />
          ) : (
            <Text className="text-gray-500 mb-4 mt-4 text-center">
              No QR is selected
            </Text>
          )}
        </View>

        {/* History */}
        <View className="my-6 flex flex-col gap-6 px-4">
          <Text className="text-black font-nunito-bold text-2xl">History</Text>
          <View
            className="bg-white w-full flex justify-center items-center p-2 rounded-lg"
            style={[shadowStyles.shadow]}
          >
            {history.length === 0 ? (
              <Text className="text-[#4c4c57] font-nunito-light text-lg">
                No data available...
              </Text>
            ) : (
              history.map((item, index) => (
                <View key={index} className="border-b border-gray-700 py-3">
                  <Text className="text-black font-nunito-medium text-lg">
                    {item}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Footer */}
        <View className="bg-white border-t-2 border-gray-500 pt-3 flex flex-col items-center mb-20 mt-10 mx-4">
          <Image
            source={require("../../assets/icons/logo-img.png")}
            className="size-24"
          />
          <View className="flex flex-row mb-2">
            <Text className="text-black font-nunito-bold text-3xl">Smart</Text>
            <Text className="text-blue-600 font-nunito-bold text-3xl">Fix</Text>
          </View>
          <Text className="text-sm font-nunito-light text-gray-500 text-center">
            Connecting you with trusted professionals, anytime, anywhere.
          </Text>
          <Text className="text-sm font-nunito-light text-gray-500">
            SmartFix Reliable services at your fingertips!
          </Text>
          <Text className="mt-4 font-nunito-semibold text-xl">Follow us!</Text>
          <View className="flex-row gap-4 my-3">
            <TouchableOpacity>
              <Image
                source={require("../../assets/icons/instagram-icon.png")}
                className="size-10"
              />
            </TouchableOpacity>
            <TouchableOpacity>
              <Image
                source={require("../../assets/icons/facebook-icon.png")}
                className="size-9"
              />
            </TouchableOpacity>
            <TouchableOpacity>
              <Image
                source={require("../../assets/icons/twitter-icon.png")}
                className="size-9"
              />
            </TouchableOpacity>
          </View>
          <View className="flex-row justify-center mt-3">
            <Text className="text-[#666671] text-base font-nunito-medium">
              @Copyright 2025
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
