import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Clock3, List } from "lucide-react-native";
import { AppButton } from "../../../components/ui/AppButton";
import { BottomSheetModal } from "../../../components/ui/BottomSheetModal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageHeader } from "../../../components/ui/PageHeader";
import { PageContainer } from "../../../components/ui/SectionCard";
import { useAppStore } from "../../../stores/appStore";
import { useScheduleStore } from "../../../stores/scheduleStore";
import {
  DAY_LABELS,
  WEEK_DAYS,
  compareByStartTime,
  eventOccursOnDay,
  findFamilyConflicts,
  getDayOfWeek,
  toMinutes,
} from "../../../utils/schedule";
import { DayOfWeek, ScheduleEventType } from "../../../types/domain";

const typeOptions: { value: ScheduleEventType; label: string }[] = [
  { value: "school", label: "학교" },
  { value: "afterschool", label: "방과후" },
  { value: "academy", label: "학원" },
  { value: "pickup", label: "픽업" },
  { value: "transit", label: "이동" },
];

const eventColorByType: Record<ScheduleEventType, string> = {
  school: "#64748B",
  afterschool: "#A78BFA",
  academy: "#60A5FA",
  activity: "#34D399",
  transit: "#F59E0B",
  pickup: "#F97316",
  routine: "#22C55E",
};

const TIMELINE_START_HOUR = 8;
const TIMELINE_END_HOUR = 22;
const HOUR_HEIGHT = 64;
const TIME_COLUMN_WIDTH = 56;
const DAY_COLUMN_WIDTH = 152;

function formatHourLabel(hour: number) {
  if (hour === 0) {
    return "AM 12시";
  }

  if (hour < 12) {
    return `AM ${hour}시`;
  }

  if (hour === 12) {
    return "PM 12시";
  }

  return `PM ${hour - 12}시`;
}

export default function WeeklyScreen() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const role = activeProfile?.role ?? "parent";
  const children = useScheduleStore((state) => state.children);
  const events = useScheduleStore((state) => state.events);
  const activeChildId = useScheduleStore((state) => state.activeChildId);
  const setActiveChildId = useScheduleStore((state) => state.setActiveChildId);
  const upsertEvent = useScheduleStore((state) => state.upsertEvent);

  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:00");
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>("mon");
  const [type, setType] = useState<ScheduleEventType>("academy");
  const [eventChildId, setEventChildId] = useState(children[0]?.id ?? "");
  const [constraint, setConstraint] = useState("");
  const [viewMode, setViewMode] = useState<"current" | "calendar">("current");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const childMap = useMemo(
    () =>
      children.reduce<Record<string, string>>((acc, child) => {
        acc[child.id] = child.name;
        return acc;
      }, {}),
    [children],
  );

  const effectiveChildId =
    role === "kid"
      ? children.find((child) => child.name === activeProfile?.name)?.id ?? children[0]?.id
      : activeChildId;

  const visibleEvents = useMemo(
    () =>
      events
        .filter((event) => (effectiveChildId === "family" ? true : event.childId === effectiveChildId))
        .sort(compareByStartTime),
    [effectiveChildId, events],
  );

  const weeklyConflicts = useMemo(() => {
    if (effectiveChildId !== "family") {
      return [];
    }

    const childDict = children.reduce<Record<string, { id: string; name: string }>>((acc, child) => {
      acc[child.id] = child;
      return acc;
    }, {});

    return WEEK_DAYS.flatMap((day) => findFamilyConflicts(day, events, childDict));
  }, [children, effectiveChildId, events]);

  const timelineHours = useMemo(() => {
    const list: number[] = [];
    for (let hour = TIMELINE_START_HOUR; hour <= TIMELINE_END_HOUR; hour += 1) {
      list.push(hour);
    }
    return list;
  }, []);

  const timelineHeight = (TIMELINE_END_HOUR - TIMELINE_START_HOUR) * HOUR_HEIGHT;
  const timelineStartMinutes = TIMELINE_START_HOUR * 60;
  const timelineEndMinutes = TIMELINE_END_HOUR * 60;
  const fabBottom = 16;

  const today = getDayOfWeek();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = nowMinutes >= timelineStartMinutes && nowMinutes <= timelineEndMinutes;
  const nowTop = ((nowMinutes - timelineStartMinutes) / 60) * HOUR_HEIGHT;

  const handleQuickAdd = () => {
    const targetChildId = eventChildId || children[0]?.id;
    if (!title.trim() || !targetChildId) {
      return;
    }

    upsertEvent({
      childId: targetChildId,
      title: title.trim(),
      type,
      startTime,
      endTime,
      dayOfWeek,
      repeatRule: { type: "weekly", daysOfWeek: [dayOfWeek] },
      constraints: constraint.trim() || undefined,
    });

    setTitle("");
    setConstraint("");
    setIsAddOpen(false);
  };

  return (
    <PageContainer>
      <PageHeader title="주간표" subtitle="아이별/통합 일정과 충돌을 확인하세요." />

      {role === "parent" ? (
        <View className="flex-row flex-wrap gap-2 mb-4">
          <Pressable
            onPress={() => setActiveChildId("family")}
            className={`px-4 py-2 rounded-full ${
              effectiveChildId === "family" ? "bg-knockPrimary" : "bg-white border border-violet-200"
            }`}
          >
            <Text className={effectiveChildId === "family" ? "text-white font-bold" : "text-violet-700 font-bold"}>통합</Text>
          </Pressable>
          {children.map((child) => (
            <Pressable
              key={child.id}
              onPress={() => setActiveChildId(child.id)}
              className={`px-4 py-2 rounded-full ${
                effectiveChildId === child.id ? "bg-knockPrimary" : "bg-white border border-violet-200"
              }`}
            >
              <Text className={effectiveChildId === child.id ? "text-white font-bold" : "text-violet-700 font-bold"}>{child.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View className="mb-2">
        <View className="self-start flex-row items-center rounded-xl bg-white border border-violet-200 p-1">
          <Pressable
            onPress={() => setViewMode("current")}
            className={`h-8 w-8 rounded-lg items-center justify-center ${
              viewMode === "current" ? "bg-knockPrimary" : "bg-transparent"
            }`}
          >
            <List size={15} color={viewMode === "current" ? "#FFFFFF" : "#7C3AED"} />
          </Pressable>
          <Pressable
            onPress={() => setViewMode("calendar")}
            className={`h-8 w-8 rounded-lg items-center justify-center ${
              viewMode === "calendar" ? "bg-knockPrimary" : "bg-transparent"
            }`}
          >
            <Clock3 size={15} color={viewMode === "calendar" ? "#FFFFFF" : "#7C3AED"} />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {visibleEvents.length === 0 ? (
          <EmptyState title="표시할 일정이 없어요" description="먼저 아이 일정 데이터를 준비해 주세요." />
        ) : viewMode === "current" ? (
          <View className="gap-3 pb-8">
            {WEEK_DAYS.map((day) => {
              const dayEvents = visibleEvents.filter((event) => eventOccursOnDay(event, day));
              const dayConflicts = weeklyConflicts.filter((conflict) => conflict.day === day);
              return (
                <View key={day} className="knock-card p-3">
                  <Text className="knock-title">{DAY_LABELS[day]}요일</Text>
                  {dayConflicts.length > 0 ? (
                    <View className="mt-2 mb-2 p-2 rounded-xl bg-amber-50 border border-amber-200">
                      {dayConflicts.map((conflict) => (
                        <Text key={conflict.id} className="text-xs text-amber-800 mb-1">
                          • {conflict.message}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                  {dayEvents.length === 0 ? (
                    <Text className="text-sm text-slate-400 mt-2">일정 없음</Text>
                  ) : (
                    <View className="mt-2 gap-2">
                      {dayEvents.map((event) => (
                        <View key={event.id} className="bg-white border border-violet-100 rounded-xl px-3 py-2">
                          <View className="flex-row justify-between">
                            <Text className="font-bold text-slate-900">
                              {event.startTime}
                              {event.endTime ? ` ~ ${event.endTime}` : ""}
                            </Text>
                            {effectiveChildId === "family" ? (
                              <Text className="text-xs text-slate-500">{childMap[event.childId]}</Text>
                            ) : null}
                          </View>
                          <Text className="text-slate-800 mt-1">{event.title}</Text>
                          {event.constraints ? <Text className="text-xs text-amber-700 mt-1">{event.constraints}</Text> : null}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <View className="pb-8">
            {weeklyConflicts.length > 0 ? (
              <View className="knock-card p-3 mb-3 border-amber-200 bg-amber-50">
                <Text className="text-sm font-bold text-amber-900">충돌/주의 {weeklyConflicts.length}건</Text>
                {weeklyConflicts.slice(0, 3).map((conflict) => (
                  <Text key={conflict.id} className="text-xs text-amber-800 mt-1">
                    • {DAY_LABELS[conflict.day]}요일: {conflict.message}
                  </Text>
                ))}
              </View>
            ) : null}

            <View className="knock-card p-0 overflow-hidden">
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  <View className="flex-row bg-slate-50 border-b border-slate-200">
                    <View style={{ width: TIME_COLUMN_WIDTH }} />
                    {WEEK_DAYS.map((day) => (
                      <View
                        key={`header_${day}`}
                        style={{ width: DAY_COLUMN_WIDTH }}
                        className="border-l border-slate-200 px-2 py-3"
                      >
                        <Text className={`text-center text-xs ${today === day ? "text-violet-700 font-bold" : "text-slate-500"}`}>
                          {DAY_LABELS[day]}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <ScrollView style={{ maxHeight: 520 }} nestedScrollEnabled>
                    <View className="flex-row">
                      <View style={{ width: TIME_COLUMN_WIDTH, height: timelineHeight }} className="bg-slate-50">
                        {timelineHours.map((hour) => {
                          const top = (hour - TIMELINE_START_HOUR) * HOUR_HEIGHT;
                          return (
                            <View key={`time_${hour}`} style={{ position: "absolute", top: top - 8, left: 6 }}>
                              <Text className="text-[11px] text-slate-500">{formatHourLabel(hour)}</Text>
                            </View>
                          );
                        })}
                      </View>

                      {WEEK_DAYS.map((day) => {
                        const dayEvents = visibleEvents.filter((event) => eventOccursOnDay(event, day));
                        return (
                          <View
                            key={`column_${day}`}
                            style={{ width: DAY_COLUMN_WIDTH, height: timelineHeight }}
                            className="border-l border-slate-200 bg-white"
                          >
                            {timelineHours.map((hour) => (
                              <View
                                key={`line_${day}_${hour}`}
                                style={{ position: "absolute", top: (hour - TIMELINE_START_HOUR) * HOUR_HEIGHT, left: 0, right: 0, height: 1 }}
                                className="bg-slate-100"
                              />
                            ))}

                            {showNowLine && day === today ? (
                              <View
                                style={{ position: "absolute", top: nowTop, left: 0, right: 0, flexDirection: "row", alignItems: "center" }}
                              >
                                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#EF4444", marginLeft: 6 }} />
                                <View style={{ flex: 1, height: 2, backgroundColor: "#EF4444" }} />
                              </View>
                            ) : null}

                            {dayEvents.map((event) => {
                              const eventStart = Math.max(toMinutes(event.startTime), timelineStartMinutes);
                              const rawEnd = event.endTime ? toMinutes(event.endTime) : toMinutes(event.startTime) + 30;
                              const eventEnd = Math.min(rawEnd, timelineEndMinutes);
                              const duration = Math.max(eventEnd - eventStart, 24);
                              const top = ((eventStart - timelineStartMinutes) / 60) * HOUR_HEIGHT;
                              const height = (duration / 60) * HOUR_HEIGHT;

                              if (eventEnd <= timelineStartMinutes || eventStart >= timelineEndMinutes) {
                                return null;
                              }

                              return (
                                <View
                                  key={event.id}
                                  style={{
                                    position: "absolute",
                                    top,
                                    left: 6,
                                    right: 6,
                                    minHeight: 20,
                                    height,
                                    borderRadius: 10,
                                    backgroundColor: eventColorByType[event.type] ?? "#60A5FA",
                                    paddingHorizontal: 6,
                                    paddingVertical: 4,
                                  }}
                                >
                                  <Text className="text-[10px] font-bold text-white">
                                    {event.startTime}
                                    {event.endTime ? `-${event.endTime}` : ""}
                                  </Text>
                                  <Text className="text-xs text-white mt-1" numberOfLines={2}>
                                    {event.title}
                                  </Text>
                                  {effectiveChildId === "family" ? (
                                    <Text className="text-[10px] text-white/90 mt-1">{childMap[event.childId]}</Text>
                                  ) : null}
                                </View>
                              );
                            })}
                          </View>
                        );
                      })}
                    </View>
                  </ScrollView>
                </View>
              </ScrollView>
            </View>
          </View>
        )}
      </ScrollView>

      {role === "parent" ? (
        <Pressable
          onPress={() => setIsAddOpen(true)}
          style={{ position: "absolute", right: 20, bottom: fabBottom, zIndex: 20, elevation: 8 }}
          className="h-14 w-14 rounded-full bg-knockPrimary items-center justify-center"
        >
          <Text className="text-white text-3xl font-bold">+</Text>
        </Pressable>
      ) : null}

      <BottomSheetModal visible={isAddOpen} title="빠른 일정 추가" onClose={() => setIsAddOpen(false)}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="일정 이름"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <View className="flex-row gap-2 mb-2">
          <TextInput
            value={startTime}
            onChangeText={setStartTime}
            placeholder="시작 HH:MM"
            className="h-11 flex-1 rounded-full px-4 bg-white border border-violet-200"
          />
          <TextInput
            value={endTime}
            onChangeText={setEndTime}
            placeholder="종료 HH:MM"
            className="h-11 flex-1 rounded-full px-4 bg-white border border-violet-200"
          />
        </View>
        <TextInput
          value={constraint}
          onChangeText={setConstraint}
          placeholder="제약/메모 (선택)"
          className="h-11 rounded-full px-4 bg-white border border-violet-200 mb-2"
        />
        <View className="flex-row flex-wrap gap-2 mb-2">
          {children.map((child) => (
            <Pressable
              key={child.id}
              onPress={() => setEventChildId(child.id)}
              className={`px-3 py-2 rounded-full ${
                eventChildId === child.id ? "bg-knockPrimary" : "bg-white border border-violet-200"
              }`}
            >
              <Text className={eventChildId === child.id ? "text-white font-bold text-xs" : "text-violet-700 font-semibold text-xs"}>
                {child.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row flex-wrap gap-2 mb-2">
          {WEEK_DAYS.map((day) => (
            <Pressable
              key={day}
              onPress={() => setDayOfWeek(day)}
              className={`px-3 py-2 rounded-full ${dayOfWeek === day ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
            >
              <Text className={dayOfWeek === day ? "text-white font-bold text-xs" : "text-violet-700 font-semibold text-xs"}>
                {DAY_LABELS[day]}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row flex-wrap gap-2 mb-3">
          {typeOptions.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => setType(option.value)}
              className={`px-3 py-2 rounded-full ${type === option.value ? "bg-knockPrimary" : "bg-white border border-violet-200"}`}
            >
              <Text className={type === option.value ? "text-white font-bold text-xs" : "text-violet-700 font-semibold text-xs"}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <AppButton title="일정 추가" onPress={handleQuickAdd} />
      </BottomSheetModal>
    </PageContainer>
  );
}
