import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { AppButton } from "../ui/AppButton";

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ visible, title, description, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View className="flex-1 bg-black/35 items-center justify-center px-6">
        <View className="knock-card rounded-2xl p-5 w-full bg-white">
          <Text className="text-xl font-bold mb-2 text-slate-900">{title}</Text>
          <Text className="text-sm text-slate-500 mb-4">{description}</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <AppButton title="취소" variant="ghost" onPress={onCancel} />
            </View>
            <View className="flex-1">
              <AppButton title="확인" onPress={onConfirm} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
