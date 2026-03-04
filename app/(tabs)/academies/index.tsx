import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { PageContainer } from "../../../components/ui/SectionCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { AppButton } from "../../../components/ui/AppButton";
import { BottomSheetModal } from "../../../components/ui/BottomSheetModal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { useScheduleStore } from "../../../stores/scheduleStore";
import { AcademyCategory } from "../../../types/domain";

const categories: { label: string; value: AcademyCategory }[] = [
  { label: "학습", value: "study" },
  { label: "예술", value: "art" },
  { label: "음악", value: "music" },
  { label: "체육", value: "sports" },
  { label: "기타", value: "etc" },
];

export default function AcademiesScreen() {
  const academies = useScheduleStore((state) => state.academies);
  const places = useScheduleStore((state) => state.places);
  const upsertAcademy = useScheduleStore((state) => state.upsertAcademy);
  const upsertPlace = useScheduleStore((state) => state.upsertPlace);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<AcademyCategory>("study");
  const [address, setAddress] = useState("");
  const [contact, setContact] = useState("");
  const [memo, setMemo] = useState("");
  const [transitMinutes, setTransitMinutes] = useState("10");
  const [placeName, setPlaceName] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const placeMap = useMemo(
    () =>
      places.reduce<Record<string, string>>((acc, place) => {
        acc[place.id] = place.name;
        return acc;
      }, {}),
    [places],
  );

  const handleCreateAcademy = () => {
    if (!name.trim()) {
      return;
    }

    let pickupPlaceId: string | undefined;
    if (placeName.trim()) {
      pickupPlaceId = upsertPlace({ name: placeName.trim() });
      setPlaceName("");
    }

    upsertAcademy({
      name: name.trim(),
      category,
      address: address.trim() || undefined,
      contact: contact.trim() || undefined,
      memo: memo.trim() || undefined,
      defaultTransitMinutes: Number(transitMinutes) || 10,
      shuttleEnabled: true,
      defaultPickupPlaceId: pickupPlaceId,
    });

    setName("");
    setAddress("");
    setContact("");
    setMemo("");
    setTransitMinutes("10");
    setIsAddOpen(false);
  };

  return (
    <PageContainer>
      <PageHeader title="학원/활동" subtitle="학원을 한 번 등록하고 일정에서 재사용하세요." />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="knock-title mb-2">등록 목록</Text>
        {academies.length === 0 ? (
          <EmptyState title="등록된 학원이 없어요" description="학원을 등록하면 주간표에서 바로 사용할 수 있어요." />
        ) : (
          <View className="gap-2 pb-24">
            {academies.map((academy) => (
              <View key={academy.id} className="knock-card p-3">
                <Text className="font-bold text-slate-900">{academy.name}</Text>
                <Text className="text-xs text-slate-500 mt-1">카테고리: {academy.category}</Text>
                {academy.address ? <Text className="text-xs text-slate-500 mt-1">주소: {academy.address}</Text> : null}
                {academy.contact ? <Text className="text-xs text-slate-500 mt-1">연락처: {academy.contact}</Text> : null}
                <Text className="text-xs text-slate-500 mt-1">기본 이동시간: {academy.defaultTransitMinutes ?? 10}분</Text>
                {academy.defaultPickupPlaceId ? (
                  <Text className="text-xs text-slate-500 mt-1">
                    기본 픽업 장소: {placeMap[academy.defaultPickupPlaceId] ?? academy.defaultPickupPlaceId}
                  </Text>
                ) : null}
                {academy.memo ? <Text className="text-xs text-amber-700 mt-1">{academy.memo}</Text> : null}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => setIsAddOpen(true)}
        style={{ position: "absolute", right: 20, bottom: 16, zIndex: 20, elevation: 8 }}
        className="h-14 w-14 rounded-full bg-knockPrimary items-center justify-center"
      >
        <Text className="text-white text-3xl font-bold">+</Text>
      </Pressable>

      <BottomSheetModal visible={isAddOpen} title="학원 등록" onClose={() => setIsAddOpen(false)}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="학원/활동 이름"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <View className="flex-row flex-wrap gap-2 mb-2">
          {categories.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => setCategory(item.value)}
              className={`px-3 py-2 rounded-full ${category === item.value ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
            >
              <Text className={category === item.value ? "text-white text-xs font-semibold" : "text-violet-700 text-xs font-semibold"}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="주소(선택)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <TextInput
          value={contact}
          onChangeText={setContact}
          placeholder="연락처(선택)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <TextInput
          value={memo}
          onChangeText={setMemo}
          placeholder="메모(선택)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <TextInput
          value={transitMinutes}
          onChangeText={setTransitMinutes}
          placeholder="기본 이동시간(분)"
          keyboardType="numeric"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <TextInput
          value={placeName}
          onChangeText={setPlaceName}
          placeholder="기본 픽업 장소(신규 입력)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-3"
        />
        <AppButton title="학원 저장" onPress={handleCreateAcademy} />
      </BottomSheetModal>
    </PageContainer>
  );
}
