import { useMemo, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";
import { AppButton } from "../../../components/ui/AppButton";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageContainer } from "../../../components/ui/SectionCard";
import { useScheduleStore } from "../../../stores/scheduleStore";

export default function ChildManagementScreen() {
  const children = useScheduleStore((state) => state.children);
  const upsertChild = useScheduleStore((state) => state.upsertChild);
  const removeChild = useScheduleStore((state) => state.removeChild);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [birthYear, setBirthYear] = useState("");

  const editingTarget = useMemo(
    () => children.find((child) => child.id === editingId) ?? null,
    [children, editingId],
  );

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setGrade("");
    setBirthYear("");
  };

  const handleSave = () => {
    if (!name.trim()) {
      return;
    }

    upsertChild({
      id: editingId ?? undefined,
      name: name.trim(),
      grade: grade.trim() || undefined,
      birthYear: birthYear.trim() ? Number(birthYear) : undefined,
    });
    resetForm();
  };

  const handleEdit = (childId: string) => {
    const target = children.find((child) => child.id === childId);
    if (!target) {
      return;
    }
    setEditingId(target.id);
    setName(target.name);
    setGrade(target.grade ?? "");
    setBirthYear(target.birthYear ? String(target.birthYear) : "");
  };

  const handleDelete = (childId: string) => {
    const target = children.find((child) => child.id === childId);
    if (!target) {
      return;
    }
    Alert.alert("아이 삭제", `${target.name} 관련 일정/루틴도 함께 삭제됩니다. 계속할까요?`, [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: () => {
          removeChild(childId);
          if (editingId === childId) {
            resetForm();
          }
        },
      },
    ]);
  };

  return (
    <PageContainer safeTop={false}>
      <View className="knock-card p-4 gap-2 mb-4">
        <Text className="knock-title">{editingTarget ? "아이 수정" : "아이 추가"}</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="이름"
          className="h-11 rounded-full px-4 bg-white border border-violet-200"
        />
        <TextInput
          value={grade}
          onChangeText={setGrade}
          placeholder="학년(선택)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200"
        />
        <TextInput
          value={birthYear}
          onChangeText={setBirthYear}
          keyboardType="numeric"
          placeholder="출생연도(선택)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200"
        />
        <View className="flex-row gap-2">
          <View className="flex-1">
            <AppButton title={editingTarget ? "수정 저장" : "아이 추가"} onPress={handleSave} />
          </View>
          <View className="flex-1">
            <AppButton title="취소" variant="ghost" onPress={resetForm} />
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {children.length === 0 ? (
          <EmptyState title="등록된 아이가 없어요" description="아이를 추가해 주세요." />
        ) : (
          <View className="gap-2 pb-8">
            {children.map((child) => (
              <View key={child.id} className="knock-card p-3">
                <Text className="font-bold text-slate-900">{child.name}</Text>
                {child.grade ? <Text className="text-xs text-slate-500 mt-1">학년: {child.grade}</Text> : null}
                {child.birthYear ? <Text className="text-xs text-slate-500 mt-1">출생연도: {child.birthYear}</Text> : null}
                <View className="flex-row gap-2 mt-3">
                  <View className="flex-1">
                    <AppButton title="수정" variant="ghost" onPress={() => handleEdit(child.id)} />
                  </View>
                  <View className="flex-1">
                    <AppButton title="삭제" variant="danger" onPress={() => handleDelete(child.id)} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </PageContainer>
  );
}
