import { todaysDuas, todaysFeelings } from '@/content/today';
import { useApp } from './store';

/** today's duas for this player: from the feelings they gave, or the day's pick */
export function useTodaysDuas(): string[] {
  const felt = useApp((x) => x.felt);
  const checkins = useApp((x) => x.checkins);
  return todaysDuas(new Date(), 5, todaysFeelings(felt, checkins));
}
