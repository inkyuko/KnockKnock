import React from "react";
import { View, ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function SectionCard({ children, ...props }: ViewProps) {
  return (
    <View
      {...props}
      className={`knock-card p-4 rounded-2xl ${props.className ?? ""}`}
    >
      {children}
    </View>
  );
}

interface PageContainerProps extends ViewProps {
  safeTop?: boolean;
}

export function PageContainer({ children, safeTop = true, ...props }: PageContainerProps) {
  return (
    <SafeAreaView
      {...props}
      edges={safeTop ? ["top"] : []}
      className={`flex-1 bg-knockBackground px-4 py-4 ${props.className ?? ""}`}
    >
      {children}
    </SafeAreaView>
  );
}
