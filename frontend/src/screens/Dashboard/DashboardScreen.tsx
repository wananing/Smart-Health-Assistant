import { ChevronLeft, Sparkles } from 'lucide-react';
import { useGlobalStore } from '../../store/GlobalContext';
import { useTextScale } from '../../design/textScale';
import VitalsHero from '../../components/dashboard/VitalsHero';
import HabitList from '../../components/dashboard/HabitList';

const DashboardScreen = () => {
    const { setChatMode } = useGlobalStore();
    const t = useTextScale();

    return (
        <div className="h-full overflow-y-auto overscroll-contain font-cn bg-sanctuary pb-40">
            <header className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 pt-[max(env(safe-area-inset-top),0.875rem)] pb-2.5 bg-ink-50/80 backdrop-blur-md border-b border-ink-200/60">
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => setChatMode('general')}
                        aria-label="返回"
                        className="w-9 h-9 rounded-full bg-white/95 ring-1 ring-inset ring-ink-200/85 shadow-raised flex items-center justify-center text-ink-800 hover:bg-brand-50 hover:text-brand-800 active:scale-[0.94] transition duration-fast"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <h2 className={`font-display font-semibold text-ink-900 ${t.title}`}>健康小目标</h2>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-800 ring-1 ring-inset ring-brand-200/80 ${t.caption}`}>
                    <Sparkles size={12} /> 今日活力
                </span>
            </header>

            <div className="px-4 pt-3.5 space-y-6 animate-rise motion-reduce:animate-none">
                <VitalsHero />
                <HabitList />
            </div>
        </div>
    );
};

export default DashboardScreen;
