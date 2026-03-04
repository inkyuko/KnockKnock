import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Avatar } from "../../../components/shared/Avatar";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageContainer } from "../../../components/ui/SectionCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { AppButton } from "../../../components/ui/AppButton";
import { useAppStore } from "../../../stores/appStore";
import { useScheduleStore } from "../../../stores/scheduleStore";
import { compareByStartTime, eventOccursOnDay, getDateKey, getDayOfWeek, isRoutineScheduledOnDay, toMinutes } from "../../../utils/schedule";

export default function SettingsScreen() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const role = activeProfile?.role ?? "parent";
  const resetApp = useAppStore((state) => state.reset);
  const seedScheduleData = useScheduleStore((state) => state.seedScheduleData);
  const clearSchedule = useScheduleStore((state) => state.clearSchedule);
  const events = useScheduleStore((state) => state.events);
  const children = useScheduleStore((state) => state.children);
  const routines = useScheduleStore((state) => state.routines);
  const logs = useScheduleStore((state) => state.checkLogs);
  const toggleRoutineCheck = useScheduleStore((state) => state.toggleRoutineCheck);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleResetProfile = () => {
    resetApp();
    router.replace("/onboarding");
  };

  const handleSeedSchedule = () => {
    seedScheduleData();
    setIsConfirmed(true);
    setTimeout(() => setIsConfirmed(false), 1400);
  };

  const handleClearSchedule = () => {
    Alert.alert("초기화", "주간표/학원/루틴 데이터가 지워져요. 계속할까요?", [
      { text: "취소", style: "cancel" },
      {
        text: "초기화",
        style: "destructive",
        onPress: () => {
          clearSchedule();
        },
      },
    ]);
  };

  if (!activeProfile) {
    return (
      <PageContainer>
        <EmptyState title="로그인이 필요해요" description="설정은 온보딩 후 사용할 수 있어요." />
      </PageContainer>
    );
  }

  if (role === "kid") {
    const todayDay = getDayOfWeek();
    const todayKey = getDateKey();
    const childId = children.find((child) => child.name === activeProfile.name)?.id ?? children[0]?.id;

    const todayEvents = events
      .filter((event) => event.childId === childId)
      .filter((event) => eventOccursOnDay(event, todayDay))
      .sort(compareByStartTime);

    const todayRoutines = routines
      .filter((routine) => routine.childId === childId)
      .filter((routine) => isRoutineScheduledOnDay(routine, todayDay));

    const doneSet = new Set(
      logs
        .filter((log) => log.targetType === "routine" && log.date === todayKey && log.status === "done")
        .map((log) => log.targetId),
    );

    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const nextEvent = todayEvents.find((event) => toMinutes(event.startTime) >= nowMinutes) ?? todayEvents[0];
    const doneCount = todayRoutines.filter((routine) => doneSet.has(routine.id)).length;

    return (
      <PageContainer>
        <PageHeader title={`${activeProfile.name}의 오늘`} subtitle="다음 일정 확인하고 할 일을 체크해요." />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="knock-card p-5 mb-4">
            <Text className="text-sm text-slate-500">다음 일정</Text>
            {nextEvent ? (
              <>
                <Text className="text-3xl font-black text-slate-900 mt-2">{nextEvent.title}</Text>
                <Text className="text-lg font-bold text-violet-700 mt-2">
                  {nextEvent.startTime}
                  {nextEvent.endTime ? ` ~ ${nextEvent.endTime}` : ""}
                </Text>
                {nextEvent.constraints ? <Text className="text-sm text-amber-700 mt-2">{nextEvent.constraints}</Text> : null}
              </>
            ) : (
              <Text className="text-base text-slate-700 mt-2">오늘 일정이 없어요. 쉬는 날이에요.</Text>
            )}
          </View>

          <View className="knock-card p-4 mb-4">
            <Text className="knock-title">오늘 할 일</Text>
            <Text className="text-sm text-slate-500 mt-1">
              {doneCount}/{todayRoutines.length} 완료
            </Text>
            <View className="gap-2 mt-3">
              {todayRoutines.map((routine) => {
                const done = doneSet.has(routine.id);
                return (
                  <Pressable
                    key={routine.id}
                    onPress={() => toggleRoutineCheck(routine.id, todayKey, "kid")}
                    className={`rounded-2xl px-4 py-3 border ${done ? "border-emerald-300 bg-emerald-50" : "border-violet-200 bg-white"}`}
                  >
                    <View className="flex-row justify-between items-center">
                      <Text className="text-base font-bold text-slate-900">{routine.title}</Text>
                      <Text className={done ? "text-emerald-700 font-bold" : "text-slate-400 font-semibold"}>{done ? "완료" : "체크"}</Text>
                    </View>
                  </Pressable>
                );
              })}
              {todayRoutines.length === 0 ? <Text className="text-sm text-slate-400">오늘 할 일이 없어요.</Text> : null}
            </View>
          </View>

          <View className="knock-card p-4 mb-8">
            <Text className="knock-title">오늘 시간표</Text>
            <View className="gap-2 mt-3">
              {todayEvents.map((event) => (
                <View key={event.id} className="bg-white border border-violet-100 rounded-xl px-3 py-2">
                  <Text className="text-sm font-bold text-slate-900">
                    {event.startTime}
                    {event.endTime ? ` ~ ${event.endTime}` : ""}
                  </Text>
                  <Text className="text-base text-slate-800 mt-1">{event.title}</Text>
                </View>
              ))}
              {todayEvents.length === 0 ? <Text className="text-sm text-slate-400">오늘 일정이 없어요.</Text> : null}
            </View>
          </View>
        </ScrollView>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader title="설정/공유" subtitle="가족 모드와 알림/데이터 옵션을 관리해요." />
      <View className="knock-card p-4 gap-3 mb-4 items-center">
        <Avatar name={activeProfile.name} />
        <Text className="text-xl font-bold text-slate-800">{activeProfile.name}</Text>
        <Text className="text-sm text-slate-500">현재 모드: {activeProfile.role === "parent" ? "부모" : "아이"}</Text>
      </View>

      <View className="gap-3">
        <AppButton title="아이 관리" variant="ghost" onPress={() => router.push("/(tabs)/settings/children")} />
        <AppButton title="샘플 주간표 다시 불러오기" onPress={handleSeedSchedule} />
        <AppButton title="일정 데이터만 초기화" variant="ghost" onPress={handleClearSchedule} />
        <AppButton title="프로필 재선택" variant="ghost" onPress={handleResetProfile} />
        <View className="knock-card p-4">
          <Text className="knock-title">분리된 메뉴</Text>
          <Text className="text-sm text-slate-500 mt-1">미션 기능은 추후 확장용으로 별도 메뉴에 분리되어 있습니다.</Text>
          <View className="gap-2 mt-3">
            <AppButton title="미션 메뉴 열기" variant="ghost" onPress={() => router.push("/(tabs)/missions")} />
            <AppButton title="상점 메뉴 열기" variant="ghost" onPress={() => router.push("/(tabs)/rewards")} />
            <AppButton title="포인트 메뉴 열기" variant="ghost" onPress={() => router.push("/(tabs)/wallet")} />
          </View>
        </View>

        {isConfirmed ? <Text className="text-sm text-emerald-700">샘플 주간표가 다시 로드되었습니다.</Text> : null}
      </View>
    </PageContainer>
  );
}
