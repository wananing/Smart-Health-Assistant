import { useState, type FC } from 'react';
import { MOCK_HABITS } from '../../data/mockData';
import type { HabitGoal } from '../../types';
import { useTextScale } from '../../design/textScale';
import HabitRow from './HabitRow';

const COMPLETED_LABELS: Record<string, string> = {
    '喝水 2000ml': '2000ml · 已达标',
    '户外步行': '10000步 · 已达标',
    '测血压': '118/76 · 已记录',
};

const HabitList: FC = () => {
    const t = useTextScale();
    const [habits, setHabits] = useState<HabitGoal[]>(() => MOCK_HABITS.map(item => ({ ...item })));
    const done = habits.filter(habit => habit.progress >= 100).length;

    const toggleHabit = (title: string) => {
        setHabits(prev =>
            prev.map((habit, idx) => {
                if (habit.title !== title) return habit;
                const initial = MOCK_HABITS[idx];
                if (habit.progress >= 100) {
                    return { ...initial };
                }
                return {
                    ...habit,
                    progress: 100,
                    current: COMPLETED_LABELS[habit.title] ?? '已完成',
                };
            })
        );
    };

    return (
        <section>
            <div className="mb-3 flex items-center justify-between px-1">
                <div>
                    <h3 className={`font-display font-semibold text-ink-900 ${t.title}`}>每日打卡</h3>
                    <p className={`text-ink-500 ${t.caption}`}>轻点卡片即可记录今日完成</p>
                </div>
                <span className={`rounded-full bg-white/95 px-3 py-1 font-semibold tabular-nums text-ink-700 shadow-raised ring-1 ring-inset ring-ink-200/80 ${t.caption}`}>
                    已完成 {done}/{habits.length}
                </span>
            </div>
            <div className="space-y-2.5">
                {habits.map(habit => (
                    <HabitRow
                        key={habit.title}
                        habit={habit}
                        onToggle={() => toggleHabit(habit.title)}
                    />
                ))}
            </div>
        </section>
    );
};

export default HabitList;
