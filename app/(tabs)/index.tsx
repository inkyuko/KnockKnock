import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { PageContainer } from "../../components/ui/SectionCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { EmptyState } from "../../components/ui/EmptyState";
import { useAppStore } from "../../stores/appStore";
import { useScheduleStore } from "../../stores/scheduleStore";
import { compareByStartTime, DAY_LABELS, eventOccursOnDay, getDateKey, getDayOfWeek, isRoutineScheduledOnDay, toMinutes } from "../../utils/schedule";

export default function DashboardScreen() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const role = activeProfile?.role ?? "parent";
  const children = useScheduleStore((state) => state.children);
  const events = useScheduleStore((state) => state.events);
  const routines = useScheduleStore((state) => state.routines);
  const checkLogs = useScheduleStore((state) => state.checkLogs);
  const activeChildId = useScheduleStore((state) => state.activeChildId);
  const setActiveChildId = useScheduleStore((state) => state.setActiveChildId);
  const toggleRoutineCheck = useScheduleStore((state) => state.toggleRoutineCheck);

  const todayDay = getDayOfWeek();
  const todayKey = getDateKey();
  const nowMinutes = useMemo(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }, []);

  const kidLinkedChildId = useMemo(() => {
    const matched = children.find((child) => child.name === activeProfile?.name);
    return matched?.id ?? children[0]?.id ?? "family";
  }, [activeProfile?.name, children]);

  const effectiveChildId = role === "kid" ? kidLinkedChildId : activeChildId;

  if (!activeProfile) {
    return (
      <PageContainer>
        <EmptyState title="로그인이 필요합니다" description="온보딩에서 프로필을 먼저 선택하세요." />
      </PageContainer>
    );
  }

  const visibleEvents = events
    .filter((event) => eventOccursOnDay(event, todayDay))
    .filter((event) => (effectiveChildId === "family" ? true : event.childId === effectiveChildId))
    .sort(compareByStartTime);

  const visibleRoutines = routines.filter((routine) =>
    effectiveChildId === "family" ? true : routine.childId === effectiveChildId,
  );

  const nextEvent = visibleEvents.find((event) => toMinutes(event.startTime) >= nowMinutes);

  const routineDoneSet = new Set(
    checkLogs
      .filter((log) => log.targetType === "routine" && log.date === todayKey && log.status === "done")
      .map((log) => log.targetId),
  );

  const childMap = children.reduce<Record<string, string>>((acc, child) => {
    acc[child.id] = child.name;
    return acc;
  }, {});

  const routineStatsByChild = children.map((child) => {
    const childRoutines = routines.filter((routine) => routine.childId === child.id && isRoutineScheduledOnDay(routine, todayDay));
    const doneCount = childRoutines.filter((routine) => routineDoneSet.has(routine.id)).length;
    return {
      childId: child.id,
      name: child.name,
      doneCount,
      totalCount: childRoutines.length,
    };
  });

  return (
    <PageContainer>
      <PageHeader
        title={`${activeProfile.name}님, ${DAY_LABELS[todayDay]}요일 일정`}
        subtitle={
          role === "parent"
            ? "아이별 일정과 픽업/루틴 상태를 한 번에 확인하세요."
            : "다음 일정과 오늘 할 일을 확인해요."
        }
      />

      {role === "parent" ? (
        <View className="flex-row flex-wrap gap-2 mb-4">
          <Pressable
            onPress={() => setActiveChildId("family")}
            className={`px-4 py-2 rounded-full ${effectiveChildId === "family" ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
          >
            <Text className={effectiveChildId === "family" ? "text-white font-bold" : "text-violet-700 font-bold"}>통합</Text>
          </Pressable>
          {children.map((child) => (
            <Pressable
              key={child.id}
              onPress={() => setActiveChildId(child.id)}
              className={`px-4 py-2 rounded-full ${effectiveChildId === child.id ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
            >
              <Text className={effectiveChildId === child.id ? "text-white font-bold" : "text-violet-700 font-bold"}>{child.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <ScrollView showsVerticalScrollIndicator={false}>
        {role === "kid" ? (
          <View className="knock-card p-4 mb-4">
            <Text className="text-sm text-slate-500">다음 일정</Text>
            {nextEvent ? (
              <>
                <Text className="text-2xl font-black text-slate-900 mt-1">{nextEvent.title}</Text>
                <Text className="text-sm text-slate-500 mt-1">
                  {nextEvent.startTime}
                  {nextEvent.endTime ? ` ~ ${nextEvent.endTime}` : ""}
                </Text>
              </>
            ) : (
              <Text className="text-base text-slate-700 mt-2">오늘 남은 일정이 없어요.</Text>
            )}
          </View>
        ) : null}

        {role === "parent" && effectiveChildId === "family" ? (
          <View className="knock-card p-4 mb-4">
            <Text className="knock-title mb-2">오늘 루틴 달성</Text>
            {routineStatsByChild.map((item) => (
              <View key={item.childId} className="flex-row justify-between py-1">
                <Text className="text-slate-700">{item.name}</Text>
                <Text className="font-semibold text-slate-900">
                  {item.doneCount}/{item.totalCount}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <Text className="knock-title mb-2">오늘 일정</Text>
        {visibleEvents.length === 0 ? (
          <EmptyState title="오늘 표시할 일정이 없어요" description="주간표에서 일정을 추가해 주세요." />
        ) : (
          <View className="gap-2 mb-4">
            {visibleEvents.map((event) => (
              <View key={event.id} className="knock-card p-3">
                <View className="flex-row justify-between items-center">
                  <Text className="font-bold text-slate-900">
                    {event.startTime}
                    {event.endTime ? ` ~ ${event.endTime}` : ""}
                  </Text>
                  {effectiveChildId === "family" ? (
                    <Text className="text-xs text-slate-500">{childMap[event.childId]}</Text>
                  ) : null}
                </View>
                <Text className="text-base text-slate-800 mt-1">{event.title}</Text>
                {event.constraints ? <Text className="text-xs text-amber-700 mt-1">{event.constraints}</Text> : null}
              </View>
            ))}
          </View>
        )}

        <Text className="knock-title mb-2">오늘 할 일</Text>
        {visibleRoutines.length === 0 ? (
          <EmptyState title="등록된 루틴이 없어요" description="루틴 탭에서 아이별 할 일을 추가해 주세요." />
        ) : (
          <View className="gap-2 pb-8">
            {visibleRoutines
              .filter((routine) => isRoutineScheduledOnDay(routine, todayDay))
              .map((routine) => {
                const isDone = routineDoneSet.has(routine.id);
                return (
                  <Pressable
                    key={routine.id}
                    onPress={() => toggleRoutineCheck(routine.id, todayKey, role === "kid" ? "kid" : "parent")}
                    className={`knock-card p-3 flex-row items-center justify-between ${isDone ? "border-emerald-300" : ""}`}
                  >
                    <View>
                      <Text className="font-semibold text-slate-900">{routine.title}</Text>
                      {effectiveChildId === "family" ? (
                        <Text className="text-xs text-slate-500 mt-1">{childMap[routine.childId]}</Text>
                      ) : null}
                    </View>
                    <Text className={isDone ? "text-emerald-700 font-bold" : "text-slate-400 font-semibold"}>
                      {isDone ? "완료" : "미완료"}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        )}
      </ScrollView>
    </PageContainer>
  );
}
