import { useState } from 'react';
import type { FC } from 'react';
import {
    Eye, EyeOff, QrCode, Receipt, CalendarCheck,
    MapPin, Building2, ArrowRight, ClipboardList, Phone, Info, AlertTriangle,
    ArrowUp, ArrowDown, ChevronUp,
} from 'lucide-react';
import type { ChatCardPayload, ClinicSummaryData } from '../../types';
import { ModeWelcomeCard, ModeExitCard } from './ModeContextCards';
import SensitiveImagePreview from '../common/SensitiveImagePreview';
import { Badge, Note, ResultCard, SectionLabel, Stat } from '../common/ResultCard';
import type { Tone } from '../common/ResultCard';
import { useTextScale } from '../../design/textScale';
import { USER_NAME } from '../../data/mockData';
import {
    CapsuleDuotoneIcon,
    ClinicDuotoneIcon,
    PharmacyStoreDuotoneIcon,
    ReportScanDuotoneIcon,
    ShieldCardDuotoneIcon,
} from '../icons/CustomIcons';

// ─── shared sub-types ───────────────────────────────────────────────────────
interface InsuranceUser { name?: string; region?: string; insurance_type?: string; }

interface ExpenseRecord {
    date: string; hospital: string; department: string;
    amount: number; self_pay: number; reimbursed: number; category: string;
}
interface PaymentRecord {
    year_month: string; individual: number; employer: number; total: number; status: string;
}
interface DesignatedHospital { name: string; level: string; type: string; }

interface DrugInfo {
    generic_name?: string; brand_names?: string[]; category?: string; indications?: string[];
    dosage?: string; contraindications?: string[]; warnings?: string[]; price_range?: string; otc?: boolean;
}
interface PharmacyRecord {
    name: string; distance: string; hours: string; phone: string; type: string; supports_insurance: boolean;
}
interface LabFinding {
    name: string; full_name?: string; value: number; unit?: string;
    status: 'HIGH' | 'LOW' | 'NORMAL' | 'UNKNOWN'; reference?: string; clinical_note?: string;
}

const yuan = (value: number, digits = 0) =>
    `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

// ─── 1. Insurance Balance Card ───────────────────────────────────────────────
// Flagship holographic emerald e-credential with expandable barcode + dynamic QR code.
const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 2];
const QR_CELLS = [
    '1111101011111',
    '1000100110001',
    '1011101010111',
    '1011100110111',
    '1000101110001',
    '1111100011111',
    '0010111010100',
    '1111101101011',
    '1000100011100',
    '1011101100111',
    '1011101011010',
    '1000100101101',
    '1111101010111',
];

const InsuranceBalanceCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const [showBalance, setShowBalance] = useState(true);
    const [showQrCode, setShowQrCode] = useState(false);
    const user = data.user as InsuranceUser | undefined;
    const holderName = user?.name && user.name !== '用户' ? user.name : USER_NAME;
    const personalAccount = (data.personal_account as number) ?? 2458.32;
    const medicalSavings = (data.medical_savings as number) ?? 12800.00;
    const lastDeposit = (data.last_month_deposit as number) ?? 320.00;
    const updatedAt = (data.updated_at as string) ?? '';
    const masked = (text: string) => (showBalance ? text : '****');

    return (
        <section className="relative overflow-hidden rounded-card bg-gradient-to-br from-royal-600 via-royal-700 to-royal-900 p-5 text-white shadow-floating ring-1 ring-inset ring-white/25 font-cn animate-rise motion-reduce:animate-none">
            {/* Guilloché-inspired holographic credential arcs */}
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/15 bg-white/[0.06]" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-4 top-16 h-28 w-28 rounded-full border border-white/10 bg-white/[0.04]" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" aria-hidden="true" />

            <div className={`relative flex items-center gap-1.5 text-royal-100 ${t.caption}`}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 font-medium text-white ring-1 ring-inset ring-white/25">
                    <ShieldCardDuotoneIcon size={14} />
                    <span>国家医保电子凭证</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-caption font-medium text-royal-50 ring-1 ring-inset ring-white/15">
                    <span className="w-1.5 h-1.5 rounded-full bg-success-500" />
                    参保正常
                </span>
                {updatedAt && <span className="ml-auto tabular-nums text-royal-100/85">{updatedAt}</span>}
            </div>

            <div className="relative mt-2.5 flex items-baseline justify-between gap-2">
                <div className={`font-display font-semibold tracking-tight ${t.title}`}>
                    {user?.region ?? '北京市'} · {user?.insurance_type ?? '城镇职工医保'}
                </div>
            </div>
            <div className={`relative mt-0.5 text-royal-100/90 tabular-nums ${t.caption}`}>
                持卡人：{holderName} · 110108********2918
            </div>

            <div className="relative mt-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                    <div className={`flex items-center gap-2 text-royal-100 ${t.caption}`}>
                        <span>个人账户余额（元）</span>
                        <button
                            type="button"
                            onClick={() => setShowBalance(v => !v)}
                            aria-label={showBalance ? '隐藏金额' : '显示金额'}
                            className="rounded-full p-1 -m-1 hover:text-white transition-colors duration-base"
                        >
                            {showBalance ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>
                    </div>
                    <div className="mt-1 text-display font-semibold tracking-tight tabular-nums">
                        {showBalance ? personalAccount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) : '****.**'}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setShowQrCode(v => !v)}
                    aria-expanded={showQrCode}
                    className={`shrink-0 flex items-center gap-1.5 rounded-control bg-white text-royal-800 px-3.5 py-2.5 font-semibold shadow-raised ring-1 ring-inset ring-white/80 hover:bg-royal-50 active:scale-[0.97] transition duration-fast ${t.caption}`}
                >
                    {showQrCode ? <ChevronUp size={16} /> : <QrCode size={16} />}
                    <span>{showQrCode ? '收起凭证' : '刷医保码'}</span>
                </button>
            </div>

            {showQrCode && (
                <div className="relative mt-4 rounded-control bg-white p-3.5 text-ink-900 shadow-raised ring-1 ring-black/5 animate-rise motion-reduce:animate-none">
                    {/* 1D Medical Barcode */}
                    <div className="flex flex-col items-center border-b border-ink-100 pb-2.5">
                        <svg viewBox="0 0 180 28" className="w-44 h-7" aria-hidden="true">
                            {(() => {
                                let x = 6;
                                return BARCODE_WIDTHS.map((w, idx) => {
                                    const bar = <rect key={idx} x={x} y={2} width={w * 2.1} height={24} rx={0.6} fill="#101318" />;
                                    x += w * 2.1 + (idx % 2 === 0 ? 2.4 : 3.4);
                                    return bar;
                                });
                            })()}
                        </svg>
                        <span className="mt-1 text-caption font-medium tracking-widest text-ink-500 tabular-nums">
                            2891 0482 7731 2918
                        </span>
                    </div>
                    {/* 2D Dynamic Medical QR Matrix */}
                    <div className="mt-3 flex items-center gap-3.5 justify-center">
                        <div className="relative p-1.5 rounded-control bg-ink-50 ring-1 ring-ink-200/80 shrink-0">
                            <svg viewBox="0 0 13 13" className="w-20 h-20" shapeRendering="crispEdges" aria-label="医保电子凭证动态二维码">
                                {QR_CELLS.map((row, rIdx) =>
                                    row.split('').map((cell, cIdx) =>
                                        cell === '1' ? (
                                            <rect key={`${rIdx}-${cIdx}`} x={cIdx} y={rIdx} width={1} height={1} fill="#172E73" />
                                        ) : null
                                    )
                                )}
                            </svg>
                        </div>
                        <div className="min-w-0 text-left">
                            <div className={`font-semibold text-ink-900 ${t.body}`}>定点医药机构扫码结算</div>
                            <div className={`mt-0.5 text-ink-500 ${t.caption}`}>动态码每 60 秒自动更新</div>
                            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-royal-50 px-2.5 py-0.5 text-caption font-semibold text-royal-800 ring-1 ring-inset ring-royal-200">
                                演示安全凭证 · 仅作展示
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="relative mt-4 grid grid-cols-2 gap-2.5">
                {[
                    ['年度统筹可用', masked(yuan(medicalSavings))],
                    ['上月个人入账', yuan(lastDeposit, 2)],
                ].map(([label, value]) => (
                    <div key={label} className="min-w-0 rounded-control bg-white/10 ring-1 ring-inset ring-white/15 px-3 py-2">
                        <div className={`text-royal-100 ${t.caption}`}>{label}</div>
                        <div className={`mt-0.5 font-semibold tabular-nums truncate ${t.body}`}>{value}</div>
                    </div>
                ))}
            </div>
        </section>
    );
};

// ─── 2. Expenses Card (消费明细) ─────────────────────────────────────────────
const InsuranceExpensesCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const records = (data.records as ExpenseRecord[]) ?? [];
    const totalAmt = (data.total_amount as number) ?? 0;
    const totalSelf = (data.total_self_pay as number) ?? 0;
    const totalReimb = (data.total_reimbursed as number) ?? 0;
    const reimbRate = totalAmt > 0 ? Math.round((totalReimb / totalAmt) * 100) : 0;

    return (
        <ResultCard
            icon={Receipt}
            tone="royal"
            title="医保消费明细"
            meta={<Badge tone="neutral">近 {(data.period_months as number) ?? 3} 个月</Badge>}
        >
            <div className="grid grid-cols-3 gap-2">
                <Stat label="总费用" value={yuan(totalAmt)} />
                <Stat label="个人自付" value={yuan(totalSelf)} />
                <Stat label="报销率" value={`${reimbRate}%`} tone="royal" />
            </div>
            {records.length > 0 && (
                <ul className="divide-y divide-ink-200/60 max-h-64 overflow-y-auto overscroll-contain -mx-1 px-1">
                    {records.map((r, i) => (
                        <li key={i} className="flex items-center gap-3 py-2.5">
                            <span className="w-9 h-9 rounded-control bg-royal-50/85 text-royal-600 ring-1 ring-inset ring-royal-200/70 flex items-center justify-center shrink-0">
                                <Building2 size={16} />
                            </span>
                            <div className="flex-1 min-w-0">
                                <div className={`font-semibold text-ink-900 truncate ${t.body}`}>{r.hospital}</div>
                                <div className={`text-ink-600 truncate ${t.caption}`}>{r.department} · {r.date}</div>
                            </div>
                            <div className="text-right shrink-0">
                                <div className={`font-semibold text-ink-900 tabular-nums ${t.body}`}>{yuan(r.amount)}</div>
                                <div className={`text-ink-600 tabular-nums ${t.caption}`}>自付 {yuan(r.self_pay)}</div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </ResultCard>
    );
};

// ─── 3. Payment Records Card (缴费记录) ──────────────────────────────────────
const InsurancePaymentsCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const records = (data.records as PaymentRecord[]) ?? [];
    const totalIndividual = (data.annual_total_individual as number) ?? 0;
    const totalEmployer = (data.annual_total_employer as number) ?? 0;

    return (
        <ResultCard
            icon={CalendarCheck}
            tone="royal"
            title="医保缴费记录"
            meta={<Badge tone="neutral">近 {records.length} 个月</Badge>}
        >
            <div className="grid grid-cols-2 gap-2">
                <Stat label="个人累计" value={yuan(totalIndividual)} />
                <Stat label="单位累计" value={yuan(totalEmployer)} />
            </div>
            {records.length > 0 && (
                <ul className="divide-y divide-ink-200/60">
                    {records.map((r, i) => (
                        <li key={i} className="flex items-center gap-3 py-2.5">
                            <div className="flex-1 min-w-0">
                                <div className={`font-semibold text-ink-900 tabular-nums ${t.body}`}>{r.year_month}</div>
                                <div className={`text-ink-600 tabular-nums truncate ${t.caption}`}>个人 {yuan(r.individual)} + 单位 {yuan(r.employer)}</div>
                            </div>
                            <div className={`font-semibold text-ink-900 tabular-nums ${t.body}`}>{yuan(r.total)}</div>
                            <Badge tone={r.status === '已入账' || r.status === '已缴费' ? 'success' : 'neutral'}>{r.status}</Badge>
                        </li>
                    ))}
                </ul>
            )}
        </ResultCard>
    );
};

// ─── 4. Cross-Region Card (异地就医) ─────────────────────────────────────────
const InsuranceCrossRegionCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const status = (data.status as string) ?? '未备案';
    const city = (data.city as string) ?? '';
    const province = (data.province as string) ?? '';
    const filedDate = (data.filed_date as string) ?? '';
    const validUntil = (data.valid_until as string) ?? '';
    const hospitals = (data.designated_hospitals as DesignatedHospital[]) ?? [];
    const reimRate = (data.reimbursement_rate as string) ?? '';
    const howTo = (data.how_to_use as string) ?? '';
    const isActive = status === '已备案';

    return (
        <ResultCard icon={MapPin} tone="royal" title="异地就医备案" meta={<Badge tone={isActive ? 'success' : 'neutral'}>{status}</Badge>}>
            {isActive && (
                <div className="grid grid-cols-2 gap-2">
                    <Stat label="备案城市" value={city} sub={province} />
                    <Stat
                        label="有效期"
                        value={<span className={t.body}>{filedDate}</span>}
                        sub={<span className="inline-flex items-center gap-1"><ArrowRight size={12} /> {validUntil}</span>}
                    />
                </div>
            )}

            {reimRate && (
                <div className="rounded-control bg-royal-50/80 ring-1 ring-inset ring-royal-200/70 px-3 py-2.5">
                    <div className={`text-royal-800 ${t.caption}`}>报销比例</div>
                    <div className={`mt-0.5 font-semibold text-royal-900 ${t.body}`}>{reimRate}</div>
                </div>
            )}

            {hospitals.length > 0 && (
                <div>
                    <SectionLabel>定点医院（部分）</SectionLabel>
                    <ul className="divide-y divide-ink-200/60">
                        {hospitals.map((h, i) => (
                            <li key={i} className="flex items-center gap-2 py-2">
                                <Building2 size={15} className="text-royal-600 shrink-0" />
                                <span className={`flex-1 min-w-0 truncate font-semibold text-ink-900 ${t.body}`}>{h.name}</span>
                                <Badge tone="royal">{h.level}</Badge>
                                <Badge>{h.type}</Badge>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {howTo && <Note icon={Info}>{howTo}</Note>}
        </ResultCard>
    );
};

// ─── 5. Clinic Recommendation Card ──────────────────────────────────────────
type Urgency = 'emergency' | 'soon' | 'routine';

const URGENCY_META: Record<Urgency, { label: string; tone: Tone }> = {
    emergency: { label: '请立即就医', tone: 'danger' },
    soon: { label: '建议尽快就诊', tone: 'warning' },
    routine: { label: '可择期就诊', tone: 'brand' },
};

const SEVERITY_TO_URGENCY: Record<string, Urgency> = { high: 'emergency', medium: 'soon', low: 'routine' };

const ClinicRecommendationCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const summary = (data.summary as string) ?? '根据您的描述，建议您就诊以下科室。';
    const departments = (data.departments as string[]) ?? [];
    const notes = ((data.notes as string[]) ?? []).filter(Boolean);
    const urgency: Urgency = (data.urgency as Urgency) ?? SEVERITY_TO_URGENCY[(data.severity as string) ?? 'low'] ?? 'routine';
    const meta = URGENCY_META[urgency] ?? URGENCY_META.routine;
    const isEmergency = urgency === 'emergency';

    return (
        <ResultCard
            icon={isEmergency ? AlertTriangle : ClinicDuotoneIcon}
            tone={isEmergency ? 'danger' : 'brand'}
            alert={isEmergency}
            title="分诊建议"
            meta={<Badge tone={meta.tone}>{meta.label}</Badge>}
            dataCard="clinic_recommendation"
        >
            <p className={`rounded-control px-3.5 py-2.5 ring-1 ring-inset leading-relaxed ${isEmergency
                ? 'bg-danger-50/80 text-danger-800 ring-danger-200/80'
                : 'bg-ink-50/90 text-ink-800 ring-ink-200/70'} ${t.callout}`}
            >
                {summary}
            </p>
            {departments.length > 0 && (
                <div>
                    <SectionLabel>推荐科室</SectionLabel>
                    <div className="flex flex-wrap gap-2">
                        {departments.map(dept => (
                            <span
                                key={dept}
                                className={`rounded-full bg-ink-900 px-3.5 py-1 font-semibold text-white shadow-raised ring-1 ring-inset ring-white/15 ${t.body}`}
                            >
                                {dept}
                            </span>
                        ))}
                    </div>
                </div>
            )}
            {notes.length > 0 && (
                <div>
                    <SectionLabel>就诊前注意</SectionLabel>
                    <ul className={`list-disc pl-5 space-y-1 text-ink-700 marker:text-ink-400 ${t.body}`}>
                        {notes.map((note, idx) => <li key={idx}>{note}</li>)}
                    </ul>
                </div>
            )}
            <p className={`border-t border-ink-200/60 pt-2.5 text-ink-500 ${t.caption}`}>
                AI 预问诊结果仅供参考，不能代替医生诊断。
            </p>
        </ResultCard>
    );
};

// ─── 6. Report Analysis Card ────────────────────────────────────────────────
const FINDING_META: Record<LabFinding['status'], { label: string; tone: Tone; icon?: typeof ArrowUp }> = {
    HIGH: { label: '偏高', tone: 'warning', icon: ArrowUp },
    LOW: { label: '偏低', tone: 'warning', icon: ArrowDown },
    NORMAL: { label: '正常', tone: 'success' },
    UNKNOWN: { label: '无参考', tone: 'neutral' },
};

const ReportAnalysisCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const findings = (data.findings as LabFinding[]) ?? [];
    const abnormalCount = Number(data.abnormal_count ?? findings.filter(f => f.status === 'HIGH' || f.status === 'LOW').length);
    const isAbnormal = Boolean(data.isAbnormal ?? abnormalCount > 0);
    const statusText = (data.status as string) ?? (isAbnormal ? `${abnormalCount} 项异常` : '结果正常');
    const summary = data.summary as string | undefined;
    const date = data.date as string | undefined;
    const hospital = data.hospital as string | undefined;
    const disclaimer = data.disclaimer as string | undefined;
    // Abnormal items first; normal ones keep their original order after them.
    const ordered = [...findings].sort((a, b) => Number(b.status === 'HIGH' || b.status === 'LOW') - Number(a.status === 'HIGH' || a.status === 'LOW'));

    return (
        <ResultCard
            icon={ReportScanDuotoneIcon}
            tone={isAbnormal ? 'warning' : 'info'}
            title={(data.title as string) ?? '检验报告解读'}
            meta={<Badge tone={isAbnormal ? 'warning' : 'success'}>{statusText}</Badge>}
        >
            {(hospital || date) && (
                <div className={`-mt-2 text-ink-600 ${t.caption}`}>{[hospital, date].filter(Boolean).join(' · ')}</div>
            )}
            {summary && (
                <p className={`rounded-control bg-ink-50/90 ring-1 ring-inset ring-ink-200/65 px-3 py-2.5 text-ink-800 ${t.body}`}>
                    {summary}
                </p>
            )}
            {ordered.length > 0 && (
                <ul className="space-y-2">
                    {ordered.map((f, i) => {
                        const meta = FINDING_META[f.status] ?? FINDING_META.UNKNOWN;
                        const abnormal = f.status === 'HIGH' || f.status === 'LOW';
                        const Arrow = meta.icon;
                        return (
                            <li
                                key={`${f.name}-${i}`}
                                className={`rounded-control px-3 py-2.5 ring-1 ring-inset ${abnormal
                                    ? 'bg-warning-50/65 ring-warning-200/80'
                                    : 'bg-ink-50/55 ring-ink-200/55'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className={`font-semibold text-ink-900 ${t.body}`}>
                                            {f.full_name || f.name}
                                            {f.full_name && f.full_name !== f.name && (
                                                <span className="font-normal text-ink-500 whitespace-nowrap"> {f.name}</span>
                                            )}
                                        </div>
                                        {f.reference && <div className={`text-ink-600 ${t.caption}`}>参考 {f.reference}</div>}
                                    </div>
                                    <div className={`font-semibold tabular-nums shrink-0 ${abnormal ? 'text-warning-700' : 'text-ink-900'} ${t.body}`}>
                                        {f.value}{f.unit && <span className={`font-normal text-ink-500 ${t.caption}`}> {f.unit}</span>}
                                    </div>
                                    <Badge tone={meta.tone}>{Arrow && <Arrow size={12} />}{meta.label}</Badge>
                                </div>
                                {abnormal && f.clinical_note && (
                                    <p className={`mt-1.5 pt-1.5 border-t border-warning-200/60 text-ink-700 ${t.caption}`}>
                                        {f.clinical_note}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
            {disclaimer && <p className={`text-ink-500 ${t.caption}`}>{disclaimer}</p>}
        </ResultCard>
    );
};

// ─── 7. Medication Card (药品信息) ───────────────────────────────────────────
const MedicationCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const query = (data.query as string) ?? '';
    const drug = data.drug as DrugInfo | undefined;

    if (!data.found || !drug) {
        return (
            <ResultCard icon={CapsuleDuotoneIcon} tone="neutral" title={query || '药品查询'} meta={<Badge>未收录</Badge>}>
                <Note icon={Info}>药品库里暂未收录「{query}」，回答中已结合医学知识库说明。用药前请咨询药师或医生。</Note>
            </ResultCard>
        );
    }

    const brands = drug.brand_names?.filter(Boolean) ?? [];
    return (
        <ResultCard
            icon={CapsuleDuotoneIcon}
            tone="vital"
            title={drug.generic_name || query}
            meta={<Badge tone={drug.otc ? 'success' : 'warning'}>{drug.otc ? '非处方药' : '处方药'}</Badge>}
        >
            {(brands.length > 0 || drug.category) && (
                <div className={`-mt-2 text-ink-600 ${t.caption}`}>
                    {[drug.category, brands.length > 0 ? `商品名：${brands.join('、')}` : ''].filter(Boolean).join(' · ')}
                </div>
            )}
            {drug.indications && drug.indications.length > 0 && (
                <div>
                    <SectionLabel>适应症</SectionLabel>
                    <div className="flex flex-wrap gap-1.5">
                        {drug.indications.map(item => <Badge key={item} tone="vital">{item}</Badge>)}
                    </div>
                </div>
            )}
            {drug.dosage && (
                <div className="rounded-control bg-ink-50/90 ring-1 ring-inset ring-ink-200/65 px-3 py-2.5">
                    <div className={`text-ink-600 ${t.caption}`}>用法用量</div>
                    <p className={`mt-0.5 font-semibold text-ink-900 ${t.body}`}>{drug.dosage}</p>
                </div>
            )}
            {drug.warnings && drug.warnings.length > 0 && (
                <div className="rounded-control bg-warning-50/85 ring-1 ring-inset ring-warning-200/80 px-3 py-2.5">
                    <div className={`mb-1 flex items-center gap-1.5 font-semibold text-warning-800 ${t.caption}`}>
                        <AlertTriangle size={14} /> 注意事项
                    </div>
                    <ul className={`list-disc pl-5 space-y-0.5 text-ink-800 marker:text-warning-500 ${t.body}`}>
                        {drug.warnings.map(item => <li key={item}>{item}</li>)}
                    </ul>
                </div>
            )}
            {drug.contraindications && drug.contraindications.length > 0 && (
                <div>
                    <SectionLabel>禁忌</SectionLabel>
                    <ul className={`list-disc pl-5 space-y-0.5 text-ink-700 marker:text-ink-400 ${t.body}`}>
                        {drug.contraindications.map(item => <li key={item}>{item}</li>)}
                    </ul>
                </div>
            )}
            {drug.price_range && (
                <div className={`border-t border-ink-200/60 pt-2 text-ink-600 tabular-nums ${t.caption}`}>
                    参考价格 {drug.price_range}
                </div>
            )}
        </ResultCard>
    );
};

// ─── 8. Nearby Pharmacies Card (附近药店) ────────────────────────────────────
const PharmacyListCard: FC<{ data: Record<string, unknown> }> = ({ data }) => {
    const t = useTextScale();
    const pharmacies = (data.pharmacies as PharmacyRecord[]) ?? [];
    const location = (data.location as string) ?? '';
    const tip = data.tip as string | undefined;

    return (
        <ResultCard icon={PharmacyStoreDuotoneIcon} tone="vital" title="附近药店" meta={location ? <Badge tone="neutral">{location}</Badge> : undefined}>
            <ul className="divide-y divide-ink-200/60">
                {pharmacies.map((p, i) => {
                    const dialable = /\d/.test(p.phone);
                    return (
                        <li key={`${p.name}-${i}`} className="flex items-center gap-3 py-2.5">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className={`font-semibold text-ink-900 truncate ${t.body}`}>{p.name}</span>
                                    {p.supports_insurance && <Badge tone="royal">医保</Badge>}
                                </div>
                                <div className={`text-ink-600 truncate ${t.caption}`}>{p.type} · {p.hours}</div>
                            </div>
                            <div className={`shrink-0 font-semibold text-ink-900 tabular-nums ${t.body}`}>{p.distance}</div>
                            {dialable && (
                                <a
                                    href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}
                                    aria-label={`拨打${p.name}电话`}
                                    className="shrink-0 w-9 h-9 rounded-full bg-ink-100 text-ink-800 ring-1 ring-inset ring-ink-200 flex items-center justify-center hover:bg-ink-200 active:scale-[0.94] transition duration-fast"
                                >
                                    <Phone size={15} />
                                </a>
                            )}
                        </li>
                    );
                })}
            </ul>
            {tip && <Note icon={Info}>{tip}</Note>}
        </ResultCard>
    );
};

// ─── 9. Clinic Summary Card (语音问诊小结) ────────────────────────────────────
const formatClock = (value?: string) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const formatDuration = (seconds?: number) => {
    if (seconds === undefined || seconds === null || !Number.isFinite(seconds)) return '';
    const s = Math.max(0, Math.round(seconds));
    const minutes = Math.floor(s / 60);
    return minutes > 0 ? `${minutes} 分 ${s % 60} 秒` : `${s} 秒`;
};

const ClinicSummaryCard: FC<{ data: ClinicSummaryData }> = ({ data }) => {
    const t = useTextScale();
    const completed = data.status === 'completed';
    // The chief complaint has its own row; the backend also lists it among the facts.
    const facts = (data.facts ?? []).filter(fact => fact.value && fact.field !== 'chief_complaint');
    const chiefComplaint = data.chief_complaint
        || data.facts?.find(fact => fact.field === 'chief_complaint')?.value
        || '';
    const departments = data.departments ?? [];
    const notes = data.notes?.filter(Boolean) ?? [];
    const flags = data.emergency_flags?.filter(Boolean) ?? [];
    const urgency = data.urgency ? URGENCY_META[data.urgency] : null;
    const duration = formatDuration(data.duration_seconds);

    const consultantName = data.consultant && data.consultant !== '用户' ? data.consultant : USER_NAME;

    return (
        <ResultCard
            icon={ClipboardList}
            title="语音问诊小结"
            alert={flags.length > 0}
            meta={<Badge tone={completed ? 'success' : 'warning'}>{completed ? '已完成' : '未完成'}</Badge>}
            dataCard="clinic_summary"
        >
            <div className={`-mt-2 flex flex-wrap justify-between gap-x-3 text-ink-600 ${t.caption}`}>
                <span>咨询人：{consultantName}</span>
                <span className="tabular-nums">
                    {formatClock(data.ended_at || data.started_at)}
                    {duration && <> · 通话时长 {duration}</>}
                </span>
            </div>

            {flags.length > 0 && (
                <div className="rounded-control bg-danger-50/90 ring-1 ring-inset ring-danger-200/85 px-3 py-2.5">
                    <div className={`mb-1.5 flex items-center gap-1.5 font-semibold text-danger-700 ${t.caption}`}>
                        <AlertTriangle size={14} /> 通话中识别到的危险信号
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {flags.map(flag => <Badge key={flag} tone="danger">{flag}</Badge>)}
                    </div>
                </div>
            )}

            {chiefComplaint && (
                <div className="rounded-control bg-brand-50/70 ring-1 ring-inset ring-brand-200/75 px-3 py-2.5">
                    <div className={`text-brand-700 ${t.caption}`}>主诉</div>
                    <div className={`mt-0.5 font-semibold text-ink-900 ${t.callout}`}>{chiefComplaint}</div>
                </div>
            )}

            {facts.length > 0 && (
                <dl className="grid grid-cols-2 gap-2">
                    {facts.map(fact => (
                        <div key={fact.field} className="min-w-0 rounded-control bg-ink-50/90 ring-1 ring-inset ring-ink-200/65 px-3 py-2">
                            <dt className={`text-ink-600 ${t.caption}`}>{fact.label}</dt>
                            <dd className={`mt-0.5 font-semibold text-ink-900 ${t.body}`}>{fact.value}</dd>
                        </div>
                    ))}
                </dl>
            )}

            {!completed && (
                <Note icon={Info}>通话在给出建议前结束，以上只是已收集的要点。可以继续用文字补充。</Note>
            )}

            {data.summary && <p className={`text-ink-800 leading-relaxed ${t.callout}`}>{data.summary}</p>}

            {(departments.length > 0 || urgency) && (
                <div className="flex flex-wrap gap-2 items-center">
                    {departments.map(dept => (
                        <span
                            key={dept}
                            className={`rounded-full bg-ink-900 px-3.5 py-1 font-semibold text-white shadow-raised ring-1 ring-inset ring-white/15 ${t.body}`}
                        >
                            {dept}
                        </span>
                    ))}
                    {urgency && <Badge tone={urgency.tone}>{urgency.label}</Badge>}
                </div>
            )}

            {notes.length > 0 && (
                <ul className={`list-disc pl-5 space-y-1 text-ink-700 marker:text-ink-400 ${t.body}`}>
                    {notes.map((note, idx) => <li key={idx}>{note}</li>)}
                </ul>
            )}

            <p className={`border-t border-ink-200/60 pt-2.5 text-ink-500 ${t.caption}`}>
                {data.disclaimer || 'AI 预问诊结果仅供参考，不构成医疗诊断。'}
            </p>
        </ResultCard>
    );
};

// ─── Card Factory ────────────────────────────────────────────────────────────
const ChatCardRenderer: FC<{ payload: ChatCardPayload }> = ({ payload }) => {
    switch (payload.type) {
        case 'mode_welcome': return <ModeWelcomeCard payload={payload} />;
        case 'mode_exit': return <ModeExitCard payload={payload} />;
        case 'insurance_balance': return <InsuranceBalanceCard data={payload.data} />;
        case 'insurance_expenses': return <InsuranceExpensesCard data={payload.data} />;
        case 'insurance_payments': return <InsurancePaymentsCard data={payload.data} />;
        case 'insurance_cross_region': return <InsuranceCrossRegionCard data={payload.data} />;
        case 'clinic_recommendation': return <ClinicRecommendationCard data={payload.data} />;
        case 'clinic_summary': return <ClinicSummaryCard data={payload.data} />;
        case 'report_analysis': return <ReportAnalysisCard data={payload.data} />;
        case 'medication_task': return <MedicationCard data={payload.data} />;
        case 'hospital_list': return <PharmacyListCard data={payload.data} />;
        case 'sensitive_image_preview': return <SensitiveImagePreview {...payload.data} />;
        default: return null;
    }
};

export default ChatCardRenderer;
