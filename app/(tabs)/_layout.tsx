import { Tabs, router } from "expo-router";
import { BookOpen, CalendarDays, ChevronLeft, House, ListTodo, Settings, Sparkles } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable } from "react-native";
import { useAppStore } from "../../stores/appStore";
import { useRoleGuard } from "../../hooks/useRoleGuard";
import { useScheduleStore } from "../../stores/scheduleStore";

export default function TabLayout() {
  useRoleGuard();
  const activeProfile = useAppStore((state) => state.activeProfile);
  const role = activeProfile?.role ?? "parent";
  const childrenCount = useScheduleStore((state) => state.children.length);
  const academiesCount = useScheduleStore((state) => state.academies.length);
  const placesCount = useScheduleStore((state) => state.places.length);
  const eventsCount = useScheduleStore((state) => state.events.length);
  const routinesCount = useScheduleStore((state) => state.routines.length);
  const seedScheduleData = useScheduleStore((state) => state.seedScheduleData);

  const hiddenHeaderLeft = (target?: string) => () => (
    <Pressable onPress={() => (target ? router.replace(target as never) : router.back())} className="px-2 py-1">
      <ChevronLeft size={18} color="#334155" />
    </Pressable>
  );

  useEffect(() => {
    if (childrenCount > 0 || academiesCount > 0 || placesCount > 0 || eventsCount > 0 || routinesCount > 0) {
      return;
    }
    seedScheduleData();
  }, [academiesCount, childrenCount, eventsCount, placesCount, routinesCount, seedScheduleData]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#8B5CF6",
        tabBarStyle: {
          position: "relative",
          backgroundColor: "#F5F3FF",
          borderTopWidth: 1,
          borderTopColor: "#E2E8F0",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: role === "kid" ? "오늘" : "홈",
          title: role === "kid" ? "오늘" : "홈",
          tabBarIcon: ({ color }) => <House color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="weekly/index"
        options={{
          tabBarLabel: role === "kid" ? "이번주" : "주간표",
          title: role === "kid" ? "이번주" : "주간표",
          tabBarIcon: ({ color }) => <CalendarDays color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="routines/index"
        options={{
          tabBarLabel: role === "kid" ? "내 할 일" : "루틴",
          title: role === "kid" ? "내 할 일" : "루틴",
          tabBarIcon: ({ color }) => <ListTodo color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="academies/index"
        options={{
          tabBarLabel: "학원활동",
          title: "학원활동",
          tabBarIcon: ({ color }) => <BookOpen color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="settings/index"
        options={{
          tabBarLabel: role === "kid" ? "아이모드" : "세팅",
          title: role === "kid" ? "아이모드" : "세팅",
          tabBarIcon: ({ color }) =>
            role === "kid" ? <Sparkles color={color} size={20} /> : <Settings color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="settings/children"
        options={{
          href: null,
          headerShown: true,
          headerBackVisible: false,
          headerLeft: hiddenHeaderLeft("/(tabs)/settings"),
          title: "아이 관리",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#F5F3FF" },
          tabBarStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="missions/index"
        options={{
          href: null,
          headerShown: true,
          headerBackVisible: false,
          headerLeft: hiddenHeaderLeft("/(tabs)/settings"),
          title: "미션",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#F5F3FF" },
          tabBarStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="missions/[id]"
        options={{
          href: null,
          headerShown: true,
          headerBackVisible: false,
          headerLeft: hiddenHeaderLeft("/(tabs)/missions"),
          title: "미션 상세",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#F5F3FF" },
          tabBarStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="rewards/index"
        options={{
          href: null,
          headerShown: true,
          headerBackVisible: false,
          headerLeft: hiddenHeaderLeft("/(tabs)/settings"),
          title: "상점",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#F5F3FF" },
          tabBarStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="wallet/index"
        options={{
          href: null,
          headerShown: true,
          headerBackVisible: false,
          headerLeft: hiddenHeaderLeft("/(tabs)/settings"),
          title: "포인트",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#F5F3FF" },
          tabBarStyle: { display: "none" },
        }}
      />
    </Tabs>
  );
}
