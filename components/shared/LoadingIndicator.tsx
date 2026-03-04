import React from "react";
import { ActivityIndicator, View } from "react-native";

export function LoadingIndicator() {
  return (
    <View className="h-full items-center justify-center">
      <ActivityIndicator size="large" color="#8B5CF6" />
    </View>
  );
}
