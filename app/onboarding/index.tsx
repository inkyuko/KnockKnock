import { useMemo, useState } from "react";
import { Alert, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAppStore } from "../../stores/appStore";
import { PageContainer } from "../../components/ui/SectionCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { AppButton } from "../../components/ui/AppButton";

export default function OnboardingScreen() {
  const [name, setName] = useState("");
  const [role, setRole] = useState<"parent" | "kid" | null>(null);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const canStart = useMemo(() => role && name.trim().length > 0, [name, role]);

  const handleStart = () => {
    if (!role || !name.trim()) {
      Alert.alert("입력 필요", "역할과 이름을 선택해 주세요.");
      return;
    }

    completeOnboarding({
      id: role === "parent" ? "user_parent" : "user_kid",
      name: name.trim(),
      role,
      createdAt: new Date().toISOString(),
    });

    router.replace("/(tabs)");
  };

  return (
    <PageContainer>
      <PageHeader title="👋 똑똑 시작하기" subtitle="부모/아이 모드를 선택하고 주간표를 시작해요" />
      <View className="gap-3">
        <View className="knock-card p-4 gap-3">
          <Text className="text-sm text-slate-600">모드</Text>
          <View className="flex-row gap-2">
            <AppButton
              title="부모 모드"
              variant={role === "parent" ? "primary" : "ghost"}
              onPress={() => setRole("parent")}
            />
            <AppButton
              title="아이 모드"
              variant={role === "kid" ? "primary" : "ghost"}
              onPress={() => setRole("kid")}
            />
          </View>
        </View>
        <View className="knock-card p-4 gap-3">
          <Text className="text-sm text-slate-600">이름</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="이름 입력"
            className="h-12 px-4 rounded-full bg-violet-50 border border-violet-200"
          />
        </View>
        <AppButton title="시작하기" onPress={handleStart} disabled={!canStart} />
      </View>
    </PageContainer>
  );
}
