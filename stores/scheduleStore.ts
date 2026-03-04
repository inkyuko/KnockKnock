import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { Academy, Child, Place, Role, RoutineItem, ScheduleCheckLog, ScheduleEvent } from "../types/domain";
import { createId } from "../utils/id";

type ChildFilter = "family" | string;

interface ScheduleState {
  activeChildId: ChildFilter;
  children: Child[];
  academies: Academy[];
  places: Place[];
  events: ScheduleEvent[];
  routines: RoutineItem[];
  checkLogs: ScheduleCheckLog[];
  setActiveChildId: (childId: ChildFilter) => void;
  upsertChild: (child: Omit<Child, "id"> & { id?: string }) => string;
  removeChild: (childId: string) => void;
  seedScheduleData: () => void;
  clearSchedule: () => void;
  upsertAcademy: (academy: Omit<Academy, "id"> & { id?: string }) => void;
  upsertPlace: (place: Omit<Place, "id"> & { id?: string }) => string;
  upsertEvent: (event: Omit<ScheduleEvent, "id"> & { id?: string }) => void;
  removeEvent: (eventId: string) => void;
  upsertRoutine: (routine: Omit<RoutineItem, "id"> & { id?: string }) => void;
  toggleRoutineCheck: (routineId: string, date: string, actor: Role) => void;
}

const defaultChildren: Child[] = [
  {
    id: "child_dahyoung",
    name: "다영",
    grade: "초등",
    defaultDismissalByDay: { mon: "12:50", tue: "13:40", wed: "12:50", thu: "13:40", fri: "13:40" },
  },
  {
    id: "child_hayoung",
    name: "하영",
    grade: "유아",
    defaultDropoffTime: "09:35",
  },
];

const defaultPlaces: Place[] = [
  { id: "place_dongsan", name: "동산마을" },
  { id: "place_bamboo", name: "대나무차" },
  { id: "place_home", name: "집" },
];

const defaultAcademies: Academy[] = [
  { id: "academy_jump", name: "줄넘기", category: "sports", shuttleEnabled: true, defaultPickupPlaceId: "place_home" },
  { id: "academy_piano", name: "피아노", category: "music", shuttleEnabled: false },
  { id: "academy_swim", name: "수영", category: "sports", shuttleEnabled: false, memo: "5:40까지 도착 필요" },
  { id: "academy_art", name: "미술", category: "art", shuttleEnabled: false },
  { id: "academy_rhythm", name: "리듬체조", category: "sports", shuttleEnabled: false },
];

const defaultEvents: ScheduleEvent[] = [
  {
    id: "ev_dy_school_4",
    childId: "child_dahyoung",
    type: "school",
    title: "4교시 하교",
    startTime: "12:50",
    endTime: "12:50",
    repeatRule: { type: "weekly", daysOfWeek: ["mon", "wed"] },
  },
  {
    id: "ev_dy_school_5",
    childId: "child_dahyoung",
    type: "school",
    title: "5교시 하교",
    startTime: "13:40",
    endTime: "13:40",
    repeatRule: { type: "weekly", daysOfWeek: ["tue", "thu", "fri"] },
  },
  {
    id: "ev_dy_after_mon",
    childId: "child_dahyoung",
    type: "afterschool",
    title: "드로잉A / 늘봄2",
    startTime: "13:00",
    endTime: "14:20",
    dayOfWeek: "mon",
  },
  {
    id: "ev_dy_after_tue_thu",
    childId: "child_dahyoung",
    type: "afterschool",
    title: "피아노(보강)",
    startTime: "13:50",
    endTime: "14:40",
    repeatRule: { type: "weekly", daysOfWeek: ["tue", "thu"] },
    exceptions: [{ date: "2026-03-12", kind: "time_change", startTime: "13:40", endTime: "14:30", note: "이번 주만 조정" }],
  },
  {
    id: "ev_dy_after_wed",
    childId: "child_dahyoung",
    type: "afterschool",
    title: "한자A / 늘봄4",
    startTime: "13:00",
    endTime: "14:20",
    dayOfWeek: "wed",
  },
  {
    id: "ev_dy_pickup_mon",
    childId: "child_dahyoung",
    type: "pickup",
    title: "줄넘기 차량 픽업",
    startTime: "14:40",
    endTime: "14:40",
    dayOfWeek: "mon",
    placeId: "place_home",
    linkedEventId: "ev_dy_jump_mon",
  },
  {
    id: "ev_dy_jump_mon",
    childId: "child_dahyoung",
    type: "academy",
    title: "줄넘기",
    startTime: "15:20",
    endTime: "16:10",
    dayOfWeek: "mon",
    academyId: "academy_jump",
  },
  {
    id: "ev_dy_piano_mon",
    childId: "child_dahyoung",
    type: "academy",
    title: "피아노",
    startTime: "16:30",
    endTime: "17:20",
    dayOfWeek: "mon",
    academyId: "academy_piano",
  },
  {
    id: "ev_dy_piano_wed",
    childId: "child_dahyoung",
    type: "academy",
    title: "피아노",
    startTime: "14:30",
    endTime: "15:20",
    dayOfWeek: "wed",
    academyId: "academy_piano",
  },
  {
    id: "ev_dy_pickup_thu",
    childId: "child_dahyoung",
    type: "pickup",
    title: "줄넘기 차량 픽업",
    startTime: "14:40",
    endTime: "14:40",
    dayOfWeek: "thu",
    placeId: "place_home",
    linkedEventId: "ev_dy_jump_thu",
  },
  {
    id: "ev_dy_jump_thu",
    childId: "child_dahyoung",
    type: "academy",
    title: "줄넘기",
    startTime: "15:20",
    endTime: "16:10",
    dayOfWeek: "thu",
    academyId: "academy_jump",
  },
  {
    id: "ev_dy_pickup_fri",
    childId: "child_dahyoung",
    type: "pickup",
    title: "줄넘기 차량 픽업",
    startTime: "14:40",
    endTime: "14:40",
    dayOfWeek: "fri",
    placeId: "place_home",
    linkedEventId: "ev_dy_jump_fri",
  },
  {
    id: "ev_dy_jump_fri",
    childId: "child_dahyoung",
    type: "academy",
    title: "줄넘기",
    startTime: "15:20",
    endTime: "16:10",
    dayOfWeek: "fri",
    academyId: "academy_jump",
  },
  {
    id: "ev_dy_piano_fri",
    childId: "child_dahyoung",
    type: "academy",
    title: "피아노",
    startTime: "16:30",
    endTime: "17:20",
    dayOfWeek: "fri",
    academyId: "academy_piano",
  },
  {
    id: "ev_dy_swim_wed",
    childId: "child_dahyoung",
    type: "academy",
    title: "수영",
    startTime: "18:00",
    endTime: "18:50",
    dayOfWeek: "wed",
    academyId: "academy_swim",
    constraints: "5:40까지 도착 필요",
  },
  {
    id: "ev_hy_drop",
    childId: "child_hayoung",
    type: "school",
    title: "등원",
    startTime: "09:35",
    endTime: "09:35",
    repeatRule: { type: "weekly", daysOfWeek: ["mon", "tue", "wed", "thu", "fri"] },
  },
  {
    id: "ev_hy_transit_mon",
    childId: "child_hayoung",
    type: "transit",
    title: "동산마을 이동",
    startTime: "16:02",
    endTime: "16:02",
    dayOfWeek: "mon",
    placeId: "place_dongsan",
    linkedEventId: "ev_hy_art_mon",
  },
  {
    id: "ev_hy_art_mon",
    childId: "child_hayoung",
    type: "academy",
    title: "미술",
    startTime: "16:10",
    endTime: "17:40",
    dayOfWeek: "mon",
    academyId: "academy_art",
  },
  {
    id: "ev_hy_transit_tue",
    childId: "child_hayoung",
    type: "transit",
    title: "대나무차 이동",
    startTime: "16:08",
    endTime: "16:08",
    dayOfWeek: "tue",
    placeId: "place_bamboo",
  },
  {
    id: "ev_hy_transit_wed",
    childId: "child_hayoung",
    type: "transit",
    title: "대나무차 이동",
    startTime: "16:08",
    endTime: "16:08",
    dayOfWeek: "wed",
    placeId: "place_bamboo",
    linkedEventId: "ev_hy_rhythm_wed",
  },
  {
    id: "ev_hy_rhythm_wed",
    childId: "child_hayoung",
    type: "academy",
    title: "리듬체조",
    startTime: "17:30",
    endTime: "18:20",
    dayOfWeek: "wed",
    academyId: "academy_rhythm",
  },
  {
    id: "ev_hy_transit_thu",
    childId: "child_hayoung",
    type: "transit",
    title: "대나무차 이동",
    startTime: "16:08",
    endTime: "16:08",
    dayOfWeek: "thu",
    placeId: "place_bamboo",
  },
  {
    id: "ev_hy_transit_fri",
    childId: "child_hayoung",
    type: "transit",
    title: "동산마을 이동",
    startTime: "16:02",
    endTime: "16:02",
    dayOfWeek: "fri",
    placeId: "place_dongsan",
    linkedEventId: "ev_hy_art_fri",
  },
  {
    id: "ev_hy_art_fri",
    childId: "child_hayoung",
    type: "academy",
    title: "미술",
    startTime: "16:10",
    endTime: "17:40",
    dayOfWeek: "fri",
    academyId: "academy_art",
  },
];

const defaultRoutines: RoutineItem[] = [
  { id: "rt_dy_1", childId: "child_dahyoung", title: "소마셈", rule: { kind: "daily" } },
  { id: "rt_dy_2", childId: "child_dahyoung", title: "플레이팩토", rule: { kind: "daily" } },
  { id: "rt_dy_3", childId: "child_dahyoung", title: "세줄쓰기", rule: { kind: "daily" } },
  { id: "rt_dy_4", childId: "child_dahyoung", title: "독해하루한장", rule: { kind: "daily" } },
  { id: "rt_hy_1", childId: "child_hayoung", title: "한글사랑", rule: { kind: "daily" } },
  { id: "rt_hy_2", childId: "child_hayoung", title: "윙크", rule: { kind: "daily" } },
];

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set) => ({
      activeChildId: "family",
      children: [],
      academies: [],
      places: [],
      events: [],
      routines: [],
      checkLogs: [],
      setActiveChildId(childId) {
        set({ activeChildId: childId });
      },
      upsertChild(child) {
        const nextItem: Child = { ...child, id: child.id ?? createId("child") };
        set((state) => {
          const exists = state.children.some((item) => item.id === nextItem.id);
          return {
            children: exists ? state.children.map((item) => (item.id === nextItem.id ? nextItem : item)) : [...state.children, nextItem],
          };
        });
        return nextItem.id;
      },
      removeChild(childId) {
        set((state) => ({
          activeChildId: state.activeChildId === childId ? "family" : state.activeChildId,
          children: state.children.filter((child) => child.id !== childId),
          events: state.events.filter((event) => event.childId !== childId),
          routines: state.routines.filter((routine) => routine.childId !== childId),
          checkLogs: state.checkLogs.filter((log) => {
            if (log.targetType === "event") {
              const targetEvent = state.events.find((event) => event.id === log.targetId);
              return targetEvent ? targetEvent.childId !== childId : true;
            }
            if (log.targetType === "routine") {
              const targetRoutine = state.routines.find((routine) => routine.id === log.targetId);
              return targetRoutine ? targetRoutine.childId !== childId : true;
            }
            return true;
          }),
        }));
      },
      seedScheduleData() {
        set({
          activeChildId: "family",
          children: defaultChildren,
          academies: defaultAcademies,
          places: defaultPlaces,
          events: defaultEvents,
          routines: defaultRoutines,
          checkLogs: [],
        });
      },
      clearSchedule() {
        set({
          activeChildId: "family",
          children: [],
          academies: [],
          places: [],
          events: [],
          routines: [],
          checkLogs: [],
        });
      },
      upsertAcademy(academy) {
        const nextItem: Academy = { ...academy, id: academy.id ?? createId("academy") };
        set((state) => {
          const exists = state.academies.some((item) => item.id === nextItem.id);
          return {
            academies: exists
              ? state.academies.map((item) => (item.id === nextItem.id ? nextItem : item))
              : [...state.academies, nextItem],
          };
        });
      },
      upsertPlace(place) {
        const nextItem: Place = { ...place, id: place.id ?? createId("place") };
        set((state) => {
          const exists = state.places.some((item) => item.id === nextItem.id);
          return {
            places: exists ? state.places.map((item) => (item.id === nextItem.id ? nextItem : item)) : [...state.places, nextItem],
          };
        });
        return nextItem.id;
      },
      upsertEvent(event) {
        const nextItem: ScheduleEvent = { ...event, id: event.id ?? createId("event") };
        set((state) => {
          const exists = state.events.some((item) => item.id === nextItem.id);
          return {
            events: exists ? state.events.map((item) => (item.id === nextItem.id ? nextItem : item)) : [...state.events, nextItem],
          };
        });
      },
      removeEvent(eventId) {
        set((state) => ({
          events: state.events.filter((event) => event.id !== eventId),
        }));
      },
      upsertRoutine(routine) {
        const nextItem: RoutineItem = { ...routine, id: routine.id ?? createId("routine") };
        set((state) => {
          const exists = state.routines.some((item) => item.id === nextItem.id);
          return {
            routines: exists
              ? state.routines.map((item) => (item.id === nextItem.id ? nextItem : item))
              : [...state.routines, nextItem],
          };
        });
      },
      toggleRoutineCheck(routineId, date, actor) {
        set((state) => {
          const current = state.checkLogs.find(
            (log) => log.targetType === "routine" && log.targetId === routineId && log.date === date,
          );

          if (current && current.status === "done") {
            return { checkLogs: state.checkLogs.filter((log) => log.id !== current.id) };
          }

          const nextLog: ScheduleCheckLog = {
            id: createId("check"),
            targetType: "routine",
            targetId: routineId,
            date,
            status: "done",
            actor,
          };

          return {
            checkLogs: state.checkLogs.filter((log) => !(log.targetType === "routine" && log.targetId === routineId && log.date === date)).concat(nextLog),
          };
        });
      },
    }),
    {
      name: "knock-knock-schedule-store",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
