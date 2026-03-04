import { Child, DayOfWeek, RoutineItem, RoutineRule, ScheduleConflict, ScheduleEvent } from "../types/domain";

export const WEEK_DAYS: DayOfWeek[] = ["mon", "tue", "wed", "thu", "fri"];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  mon: "월",
  tue: "화",
  wed: "수",
  thu: "목",
  fri: "금",
  sat: "토",
  sun: "일",
};

const DAY_ORDER: DayOfWeek[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function getDayOfWeek(date: Date = new Date()): DayOfWeek {
  return DAY_ORDER[date.getDay()];
}

export function getDateKey(date: Date = new Date()) {
  return date.toISOString().split("T")[0];
}

export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map((value) => Number(value));
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }

  return hours * 60 + minutes;
}

export function compareByStartTime(a: ScheduleEvent, b: ScheduleEvent) {
  return toMinutes(a.startTime) - toMinutes(b.startTime);
}

export function eventOccursOnDay(event: ScheduleEvent, day: DayOfWeek) {
  if (event.repeatRule?.type === "weekly") {
    return event.repeatRule.daysOfWeek.includes(day);
  }

  if (event.dayOfWeek) {
    return event.dayOfWeek === day;
  }

  if (event.date) {
    return getDayOfWeek(new Date(event.date)) === day;
  }

  return false;
}

export function isRoutineScheduledOnDay(routine: RoutineItem, day: DayOfWeek) {
  if (routine.rule.kind === "daily") {
    return true;
  }

  if (routine.rule.kind === "daysOfWeek") {
    return routine.rule.days.includes(day);
  }

  return true;
}

export function routineRuleText(rule: RoutineRule) {
  if (rule.kind === "daily") {
    return "매일";
  }

  if (rule.kind === "daysOfWeek") {
    return rule.days.map((day) => DAY_LABELS[day]).join(", ");
  }

  return `주 ${rule.times}회`;
}

export function findFamilyConflicts(
  day: DayOfWeek,
  events: ScheduleEvent[],
  childrenById: Record<string, Child>,
): ScheduleConflict[] {
  const dayEvents = events.filter((event) => eventOccursOnDay(event, day));
  const conflicts: ScheduleConflict[] = [];

  const pickupLike = dayEvents
    .filter((event) => event.type === "pickup" || event.type === "transit")
    .sort(compareByStartTime);

  for (let i = 0; i < pickupLike.length; i += 1) {
    for (let j = i + 1; j < pickupLike.length; j += 1) {
      const left = pickupLike[i];
      const right = pickupLike[j];
      const diff = Math.abs(toMinutes(left.startTime) - toMinutes(right.startTime));

      if (
        left.childId !== right.childId &&
        left.placeId &&
        right.placeId &&
        left.placeId !== right.placeId &&
        diff <= 10
      ) {
        const leftName = childrenById[left.childId]?.name ?? left.childId;
        const rightName = childrenById[right.childId]?.name ?? right.childId;
        conflicts.push({
          id: `pickup_${day}_${left.id}_${right.id}`,
          type: "pickup_overlap",
          day,
          message: `${left.startTime} 전후 픽업/이동이 겹칩니다 (${leftName} ↔ ${rightName}).`,
          childIds: [left.childId, right.childId],
        });
      }
    }
  }

  const eventsByChild = dayEvents.reduce<Record<string, ScheduleEvent[]>>((acc, event) => {
    if (!acc[event.childId]) {
      acc[event.childId] = [];
    }
    acc[event.childId].push(event);
    return acc;
  }, {});

  Object.entries(eventsByChild).forEach(([childId, childEvents]) => {
    const sorted = childEvents.sort(compareByStartTime);

    for (let index = 0; index < sorted.length - 1; index += 1) {
      const current = sorted[index];
      const next = sorted[index + 1];
      const currentEnd = current.endTime ?? current.startTime;
      const gap = toMinutes(next.startTime) - toMinutes(currentEnd);

      if (gap < 10) {
        const childName = childrenById[childId]?.name ?? childId;
        conflicts.push({
          id: `transition_${day}_${childId}_${index}`,
          type: "tight_transition",
          day,
          message: `${childName} 일정 간 이동 시간이 촘촘합니다 (${currentEnd} → ${next.startTime}).`,
          childIds: [childId],
        });
      }
    }
  });

  return conflicts;
}
