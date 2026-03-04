import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { AppButton } from "../../../components/ui/AppButton";
import { BottomSheetModal } from "../../../components/ui/BottomSheetModal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageHeader } from "../../../components/ui/PageHeader";
import { PageContainer } from "../../../components/ui/SectionCard";
import { useAppStore } from "../../../stores/appStore";
import { useScheduleStore } from "../../../stores/scheduleStore";
import { DAY_LABELS, getDateKey, getDayOfWeek, isRoutineScheduledOnDay, routineRuleText, WEEK_DAYS } from "../../../utils/schedule";
import { DayOfWeek, RoutineRule } from "../../../types/domain";

export default function RoutinesScreen() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const role = activeProfile?.role ?? "parent";
  const children = useScheduleStore((state) => state.children);
  const routines = useScheduleStore((state) => state.routines);
  const logs = useScheduleStore((state) => state.checkLogs);
  const upsertRoutine = useScheduleStore((state) => state.upsertRoutine);
  const toggleRoutineCheck = useScheduleStore((state) => state.toggleRoutineCheck);

  const [title, setTitle] = useState("");
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id ?? "");
  const [ruleType, setRuleType] = useState<"daily" | "daysOfWeek" | "timesPerWeek">("daily");
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>(["mon"]);
  const [timesPerWeek, setTimesPerWeek] = useState("3");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const todayDay = getDayOfWeek();
  const todayKey = getDateKey();

  const routineLogsToday = new Set(
    logs.filter((log) => log.targetType === "routine" && log.date === todayKey && log.status === "done").map((log) => log.targetId),
  );

  const groupedByChild = useMemo(() => {
    return children.map((child) => ({
      child,
      items: routines.filter((routine) => routine.childId === child.id),
    }));
  }, [children, routines]);

  const buildRule = (): RoutineRule => {
    if (ruleType === "daily") {
      return { kind: "daily" };
    }

    if (ruleType === "daysOfWeek") {
      return { kind: "daysOfWeek", days: selectedDays };
    }

    return { kind: "timesPerWeek", times: Number(timesPerWeek) || 3 };
  };

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        const next = prev.filter((item) => item !== day);
        return next.length > 0 ? next : prev;
      }
      return [...prev, day];
    });
  };

  const handleCreateRoutine = () => {
    if (!title.trim() || !selectedChildId) {
      return;
    }

    upsertRoutine({
      childId: selectedChildId,
      title: title.trim(),
      rule: buildRule(),
    });

    setTitle("");
    setIsAddOpen(false);
  };

  return (
    <PageContainer>
      <PageHeader title="루틴" subtitle="아이별 과제/습관을 체크하고 달성률을 확인하세요." />

      <ScrollView showsVerticalScrollIndicator={false}>
        {routines.length === 0 ? (
          <EmptyState title="루틴이 없어요" description="루틴 탭에서 아이별 할 일을 추가해 주세요." />
        ) : (
          <View className="gap-3 pb-24">
            {groupedByChild.map((group) => (
              <View key={group.child.id} className="knock-card p-3">
                <Text className="knock-title">{group.child.name}</Text>
                {group.items.length === 0 ? (
                  <Text className="text-sm text-slate-400 mt-2">등록된 루틴 없음</Text>
                ) : (
                  <View className="mt-2 gap-2">
                    {group.items.map((routine) => {
                      const isDone = routineLogsToday.has(routine.id);
                      const isTodayTarget = isRoutineScheduledOnDay(routine, todayDay);
                      return (
                        <Pressable
                          key={routine.id}
                          onPress={() => toggleRoutineCheck(routine.id, todayKey, role === "kid" ? "kid" : "parent")}
                          className={`bg-white border rounded-xl px-3 py-2 ${
                            isDone ? "border-emerald-300" : isTodayTarget ? "border-violet-200" : "border-slate-200"
                          }`}
                        >
                          <View className="flex-row justify-between">
                            <Text className="font-semibold text-slate-900">{routine.title}</Text>
                            <Text className={isDone ? "text-emerald-700 font-bold text-xs" : "text-slate-400 font-semibold text-xs"}>
                              {isDone ? "완료" : "미완료"}
                            </Text>
                          </View>
                          <Text className="text-xs text-slate-500 mt-1">{routineRuleText(routine.rule)}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {role === "parent" ? (
        <Pressable
          onPress={() => setIsAddOpen(true)}
          style={{ position: "absolute", right: 20, bottom: 16, zIndex: 20, elevation: 8 }}
          className="h-14 w-14 rounded-full bg-knockPrimary items-center justify-center"
        >
          <Text className="text-white text-3xl font-bold">+</Text>
        </Pressable>
      ) : null}

      <BottomSheetModal visible={isAddOpen} title="루틴 추가" onClose={() => setIsAddOpen(false)}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="루틴 이름"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <View className="flex-row flex-wrap gap-2 mb-2">
          {children.map((child) => (
            <Pressable
              key={child.id}
              onPress={() => setSelectedChildId(child.id)}
              className={`px-3 py-2 rounded-full ${selectedChildId === child.id ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
            >
              <Text className={selectedChildId === child.id ? "text-white font-bold text-xs" : "text-violet-700 font-semibold text-xs"}>{child.name}</Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row flex-wrap gap-2 mb-2">
          {(["daily", "daysOfWeek", "timesPerWeek"] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => setRuleType(option)}
              className={`px-3 py-2 rounded-full ${ruleType === option ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
            >
              <Text className={ruleType === option ? "text-white font-bold text-xs" : "text-violet-700 font-semibold text-xs"}>
                {option === "daily" ? "매일" : option === "daysOfWeek" ? "요일 지정" : "주 N회"}
              </Text>
            </Pressable>
          ))}
        </View>
        {ruleType === "daysOfWeek" ? (
          <View className="flex-row flex-wrap gap-2 mb-2">
            {WEEK_DAYS.map((day) => (
              <Pressable
                key={day}
                onPress={() => toggleDay(day)}
                className={`px-3 py-2 rounded-full ${selectedDays.includes(day) ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
              >
                <Text className={selectedDays.includes(day) ? "text-white font-bold text-xs" : "text-violet-700 font-semibold text-xs"}>
                  {DAY_LABELS[day]}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {ruleType === "timesPerWeek" ? (
          <TextInput
            value={timesPerWeek}
            onChangeText={setTimesPerWeek}
            keyboardType="numeric"
            placeholder="주간 횟수"
            className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-3"
          />
        ) : null}
        <AppButton title="루틴 저장" onPress={handleCreateRoutine} />
      </BottomSheetModal>
    </PageContainer>
  );
}
