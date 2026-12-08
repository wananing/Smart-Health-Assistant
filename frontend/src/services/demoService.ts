import type {
    ChatMessage,
    ChatMode,
    ClinicRecommendationData,
    SymptomFactField,
    SymptomFacts,
    ThreadId,
} from '../types';
import type { ChatServiceOptions, UserInfoPayload, VisionScanType } from './chatService';
import { dispatchStreamEvent, type StreamEvent } from './streamEvents';
import type { VoiceCallOptions } from './voiceService';
import { USER_NAME } from '../data/mockData';

/**
 * Interactive zero-backend Demo Mode (`VITE_DEMO_MODE=true` or `?demo=1`).
 *
 * Powers static deployments (GitHub Pages / Vercel) so visitors can try
 * multi-agent routing, streaming reasoning timelines, structured UI cards,
 * vision uploads, and the realtime voice consultation UI with zero setup
 * and zero API keys.
 */

export const isDemoMode = (): boolean => {
    if (import.meta.env.VITE_DEMO_MODE === 'true') return true;
    if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.get('demo') === '1' || params.get('demo') === 'true') return true;
    }
    return false;
};

const sleep = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));

interface DemoScript {
    events: StreamEvent[];
    reply: string;
}

const EXIT_RE = /^(退出|结束|取消|返回首页|不看了|退出模式)([，。！？,.!\s]|$)/;
const EMERGENCY_RE = /(胸口?剧?痛|呼吸困难|喘不上气|意识不清|昏迷|大出血|120)/;

let clinicFollowupPending = false;

function buildDemoScript(userText: string, chatMode: ChatMode): DemoScript {
    const text = userText.trim();

    if (EXIT_RE.test(text)) {
        clinicFollowupPending = false;
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'advisor_node', content: '进入健康顾问模块' },
            ],
            reply: '已为您退出当前专科模式，回到综合健康顾问。随时可以问我新的健康、用药或医保问题。',
        };
    }

    if (EMERGENCY_RE.test(text)) {
        clinicFollowupPending = false;
        return {
            events: [
                { type: 'node_start', node: 'clinic_node', content: '进入预问诊模块' },
                { type: 'node_start', node: 'emergency_gate', content: '正在进行急症安全筛查…' },
                {
                    type: 'card',
                    payload: {
                        type: 'clinic_recommendation',
                        data: {
                            summary: '识别到胸痛或呼吸困难等高危信号，请立即拨打 120 急救电话或就近前往急诊科！',
                            departments: ['急诊科'],
                            urgency: 'emergency',
                            notes: [
                                '立即拨打 120，原地保持安静休息',
                                '切勿自行驾车前往医院',
                                '尽量保持电话畅通并让身边人陪同',
                            ],
                        },
                    },
                },
                { type: 'node_end', node: 'emergency_gate' },
            ],
            reply: '**紧急安全提示**：您的描述包含危及生命的急症高危信号，请**立即拨打 120** 或由他人陪同前往最近医院急诊科！',
        };
    }

    // 1. Insurance scenarios
    if (/(消费明细|花销|花费|报销记录)/.test(text)) {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'insurance_node', content: '进入医保咨询模块' },
                { type: 'tool_start', tool: 'get_consumption_records', content: '正在查询消费明细…' },
                { type: 'tool_end', tool: 'get_consumption_records' },
                {
                    type: 'card',
                    payload: {
                        type: 'insurance_expenses',
                        data: {
                            period_months: 3,
                            total_amount: 1860,
                            total_self_pay: 412,
                            total_reimbursed: 1448,
                            records: [
                                { date: '2026-09-12', hospital: '北京大学第三医院', department: '神经内科', amount: 680, self_pay: 136, reimbursed: 544, category: '门诊' },
                                { date: '2026-08-21', hospital: '海淀医院', department: '呼吸内科', amount: 420, self_pay: 96, reimbursed: 324, category: '门诊' },
                                { date: '2026-07-30', hospital: '国大药房（中关村店）', department: '药店购药', amount: 760, self_pay: 180, reimbursed: 580, category: '购药' },
                            ],
                        },
                    },
                },
            ],
            reply: '为您查到近 3 个月共 **3 笔** 医保消费记录，总费用 1,860 元，统筹及报销比例约 **78%**，个人自付合计 412 元。',
        };
    }

    if (/(缴费记录|缴费明细|交了多少)/.test(text)) {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'insurance_node', content: '进入医保咨询模块' },
                { type: 'tool_start', tool: 'get_payment_records', content: '正在查询缴费记录…' },
                { type: 'tool_end', tool: 'get_payment_records' },
                {
                    type: 'card',
                    payload: {
                        type: 'insurance_payments',
                        data: {
                            annual_total_individual: 3840,
                            annual_total_employer: 18240,
                            records: [
                                { year_month: '2026-11', individual: 320, employer: 1520, total: 1840, status: '已入账' },
                                { year_month: '2026-10', individual: 320, employer: 1520, total: 1840, status: '已入账' },
                                { year_month: '2026-09', individual: 320, employer: 1520, total: 1840, status: '已入账' },
                            ],
                        },
                    },
                },
            ],
            reply: '您的城镇职工医保处于正常参保缴费状态，近 3 个月每月按时入账（个人缴纳 320 元 + 单位缴纳 1,520 元）。',
        };
    }

    if (/(异地就医|跨省|备案)/.test(text)) {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'insurance_node', content: '进入医保咨询模块' },
                { type: 'tool_start', tool: 'get_cross_region_info', content: '正在查询异地就医信息…' },
                { type: 'tool_end', tool: 'get_cross_region_info' },
                {
                    type: 'card',
                    payload: {
                        type: 'insurance_cross_region',
                        data: {
                            status: '已备案',
                            province: '上海市',
                            city: '上海市',
                            filed_date: '2026-06-01',
                            valid_until: '2027-05-31',
                            reimbursement_rate: '门诊跨省直接结算执行参保地目录与报销比例（约 70%–85%）',
                            designated_hospitals: [
                                { name: '复旦大学附属华山医院', level: '三甲', type: '综合' },
                                { name: '上海交通大学医学院附属瑞金医院', level: '三甲', type: '综合' },
                            ],
                            how_to_use: '持国家医保电子凭证二维码在当地联网定点医院刷码即可直接结算，无需垫付回京手工报销。',
                        },
                    },
                },
            ],
            reply: '您已开通 **北京市 → 上海市** 跨省异地就医备案，有效期内在当地联网定点医院出示医保电子凭证即可直接刷码结算。',
        };
    }

    if (/(医保|余额|电子凭证|账户)/.test(text) || (chatMode === 'insurance' && !/(疼|痛|药|报告|血糖)/.test(text))) {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'insurance_node', content: '进入医保咨询模块' },
                { type: 'tool_start', tool: 'get_insurance_balance', content: '正在查询医保余额…' },
                { type: 'tool_end', tool: 'get_insurance_balance' },
                {
                    type: 'card',
                    payload: {
                        type: 'insurance_balance',
                        data: {
                            user: { region: '北京市', insurance_type: '城镇职工医保' },
                            personal_account: 2458.32,
                            medical_savings: 12800,
                            last_month_deposit: 320,
                            updated_at: '2026-12-01',
                        },
                    },
                },
            ],
            reply: '您的**个人账户余额**为 **2,458.32 元**，年度门诊/住院统筹可用额度 12,800 元。您还可以继续问我“消费明细”“缴费记录”或“异地就医”。',
        };
    }

    // 2. Pharmacy scenarios
    if (/(附近药店|买药|药房)/.test(text)) {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'pharmacy_node', content: '进入用药咨询模块' },
                { type: 'tool_start', tool: 'find_nearby_pharmacy', content: '正在查找附近药店…' },
                { type: 'tool_end', tool: 'find_nearby_pharmacy' },
                {
                    type: 'card',
                    payload: {
                        type: 'hospital_list',
                        data: {
                            location: '当前位置',
                            pharmacies: [
                                { name: '国大药房（中关村店）', type: '连锁药店', hours: '08:00-22:00', distance: '0.3公里', phone: '010-62551234', supports_insurance: true },
                                { name: '同仁堂社区药店', type: '中西药店', hours: '09:00-21:00', distance: '0.8公里', phone: '010-62559876', supports_insurance: true },
                                { name: '美团买药（30分钟送达）', type: '网上药店', hours: '24小时', distance: '线上', phone: '', supports_insurance: false },
                            ],
                            tip: '支持医保刷卡的定点药店可直接使用医保个人账户余额购药。',
                        },
                    },
                },
            ],
            reply: '为您找到附近的药店，距离最近的是 **国大药房（0.3 公里）**，支持医保个人账户刷码购药，点击右侧电话图标可直接致电咨询库存。',
        };
    }

    if (/(药|布洛芬|阿莫西林|降压|追溯码|真伪|相互作用)/.test(text) || chatMode === 'pharmacy') {
        const isBp = /降压/.test(text);
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'pharmacy_node', content: '进入用药咨询模块' },
                { type: 'tool_start', tool: 'search_drug_info', content: '正在查询药品信息…' },
                { type: 'tool_end', tool: 'search_drug_info' },
                {
                    type: 'card',
                    payload: {
                        type: 'medication_task',
                        data: {
                            found: true,
                            query: isBp ? '苯磺酸氨氯地平片' : '布洛芬缓释胶囊',
                            drug: isBp
                                ? {
                                    generic_name: '苯磺酸氨氯地平片',
                                    brand_names: ['络活喜'],
                                    category: '钙通道阻滞剂（长效降压药）',
                                    otc: false,
                                    indications: ['原发性高血压', '慢性稳定性心绞痛'],
                                    dosage: '成人通常起始剂量 5mg，每日一次，固定时间温水送服',
                                    warnings: [
                                        '血压平稳达标是药物维持的结果，切勿自行停药或减量，以免引起反跳性血压骤升',
                                        '服药期间建议每日早晚监测并记录血压',
                                    ],
                                    contraindications: ['对二氢吡啶类钙拮抗剂过敏者'],
                                    price_range: '¥15 - ¥36（国家集采品种支持医保报销）',
                                }
                                : {
                                    generic_name: '布洛芬缓释胶囊',
                                    brand_names: ['芬必得', '美林'],
                                    category: '非甾体抗炎解热镇痛药',
                                    otc: true,
                                    indications: ['发热', '头痛', '关节痛', '痛经'],
                                    dosage: '成人一次 1 粒（0.3g），早晚各一次，温水送服',
                                    warnings: [
                                        '建议餐后服用以减少胃肠道刺激，服药期间禁饮酒',
                                        '用于退热连续不超过 3 天，用于止痛不超过 5 天；勿与其他含对乙酰氨基酚感冒药叠用',
                                    ],
                                    contraindications: ['对阿司匹林或其他非甾体抗炎药过敏者', '活动性消化道溃疡患者', '孕妇及哺乳期妇女'],
                                    price_range: '¥14 - ¥28',
                                },
                        },
                    },
                },
            ],
            reply: isBp
                ? '**降压药不能自行停用**。血压恢复正常正是药物平稳发挥作用的表现，擅自停药容易引发血压反弹波动，增加心脑血管风险。如需调整方案，请携带近期血压记录到心内科复诊。'
                : '为您整理了 **布洛芬缓释胶囊** 的用药说明。请注意餐后服用，且不要与复方感冒药重复叠加解热镇痛成分。*(演示模式：本信息仅供用药科普参考)*',
        };
    }

    // 3. Lab report scenarios
    if (/(血常规|肝功能|血糖|化验|报告|指标|影像|胆固醇)/.test(text) || chatMode === 'report') {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'report_node', content: '进入报告解读模块' },
                { type: 'tool_start', tool: 'lab_interpreter', content: '正在解读化验指标…' },
                { type: 'tool_end', tool: 'lab_interpreter' },
                {
                    type: 'card',
                    payload: {
                        type: 'report_analysis',
                        data: {
                            title: '检验报告解读',
                            hospital: '演示合成检验样本',
                            date: '2026-12-01',
                            summary: '4 项指标中 2 项偏高：空腹血糖与低密度脂蛋白胆固醇轻度升高，建议内分泌科复查糖化血红蛋白。',
                            findings: [
                                { name: 'GLU', full_name: '空腹血糖', value: 7.4, unit: 'mmol/L', status: 'HIGH', reference: '3.9-6.1', clinical_note: '高于正常空腹上限，需结合餐后2小时血糖与 HbA1c 排查糖耐量异常。' },
                                { name: 'LDL-C', full_name: '低密度脂蛋白胆固醇', value: 3.9, unit: 'mmol/L', status: 'HIGH', reference: '<3.4', clinical_note: '心血管风险关注指标，建议减少饱和脂肪摄入并规律有氧运动。' },
                                { name: 'WBC', full_name: '白细胞计数', value: 6.2, unit: '10^9/L', status: 'NORMAL', reference: '3.5-9.5' },
                                { name: 'HGB', full_name: '血红蛋白', value: 138, unit: 'g/L', status: 'NORMAL', reference: '130-175' },
                            ],
                            disclaimer: 'AI 解读基于合成演示数据生成，仅供参考，请结合临床医生面诊意见。',
                        },
                    },
                },
            ],
            reply: '报告中 **空腹血糖（7.4 mmol/L）** 与 **低密度脂蛋白（3.9 mmol/L）** 偏高，其余血常规指标均在参考范围内。建议近期减少精制碳水与油腻饮食，1–2 周内前往**内分泌科**复查。',
        };
    }

    // 4. Clinic pre-consultation subgraph (two-turn interactive interview or direct triage)
    if (clinicFollowupPending) {
        clinicFollowupPending = false;
        return {
            events: [
                { type: 'node_start', node: 'clinic_node', content: '进入预问诊模块' },
                { type: 'node_start', node: 'emergency_gate', content: '正在进行急症安全筛查…' },
                { type: 'node_end', node: 'emergency_gate' },
                { type: 'node_start', node: 'extract_symptoms', content: '正在整理症状要点…' },
                { type: 'node_end', node: 'extract_symptoms' },
                { type: 'node_start', node: 'conclude', content: '正在生成分诊建议…' },
                { type: 'tool_start', tool: 'symptom_scorer', content: '正在评估症状严重程度…' },
                { type: 'tool_end', tool: 'symptom_scorer' },
                {
                    type: 'card',
                    payload: {
                        type: 'clinic_recommendation',
                        data: {
                            summary: '症状持续数日且影响日常作息，建议 1–3 天内前往神经内科进一步评估。',
                            departments: ['神经内科', '睡眠医学门诊'],
                            urgency: 'soon',
                            notes: [
                                '记录症状发作时间、持续时长及诱因（如熬夜、咖啡因或情绪压力）',
                                '就诊前保持规律作息，避免自行服用镇静或强效止痛药物',
                                '若出现剧烈头痛伴喷射状呕吐、视物模糊或肢体麻木，请立即急诊',
                            ],
                        },
                    },
                },
                { type: 'node_end', node: 'conclude' },
            ],
            reply: '感谢补充！综合您描述的持续时间与严重程度，已为您生成**分诊建议卡片**。您也可以点击右下角 📞 体验**实时语音问诊**（支持实时字幕与症状要点点改）。',
        };
    }

    if (/中药|调理/.test(text)) {
        return {
            events: [
                { type: 'node_start', node: 'router', content: '分析您的需求' },
                { type: 'node_end', node: 'router' },
                { type: 'node_start', node: 'clinic_node', content: '进入预问诊模块' },
                { type: 'node_start', node: 'conclude', content: '正在生成分诊建议…' },
                {
                    type: 'card',
                    payload: {
                        type: 'clinic_recommendation',
                        data: {
                            summary: '日常体质辨证调理与开具中药方剂，建议挂中医内科（或治未病科）面诊脉象舌苔。',
                            departments: ['中医内科', '治未病科'],
                            urgency: 'routine',
                            notes: [
                                '面诊当天早晨请勿刷舌苔，避免饮用咖啡、浓茶或染舌食物（如桑葚、牛奶）',
                                '素颜或淡妆前往，便于医生准确望诊面色与唇色',
                                '整理近期睡眠、饮食、二便及怕冷怕热情况以便问诊',
                            ],
                        },
                    },
                },
                { type: 'node_end', node: 'conclude' },
            ],
            reply: '想开中药调理身体，优先推荐挂综合性医院或中医院的 **中医内科**（偏亚健康调理也可挂 **治未病科**）。记得就诊早上不要刮舌苔，方便医生准确望舌辨证。',
        };
    }

    // First symptom turn -> demonstrates LangGraph `interrupt()` follow-up question!
    clinicFollowupPending = true;
    return {
        events: [
            { type: 'node_start', node: 'router', content: '分析您的需求' },
            { type: 'node_end', node: 'router' },
            { type: 'node_start', node: 'clinic_node', content: '进入预问诊模块' },
            { type: 'node_start', node: 'emergency_gate', content: '正在进行急症安全筛查…' },
            { type: 'node_end', node: 'emergency_gate' },
            { type: 'node_start', node: 'extract_symptoms', content: '正在整理症状要点…' },
            { type: 'node_end', node: 'extract_symptoms' },
            { type: 'node_start', node: 'ask_followup', content: '正在准备追问…' },
            { type: 'node_end', node: 'ask_followup' },
        ],
        reply: '了解您的不适了。为了给您更稳妥的分诊科室建议，请问**这种情况大概持续几天了？程度算轻微、中等还是比较严重，有没有伴随恶心或发热？**',
    };
}

async function playDemoScript(script: DemoScript, options: ChatServiceOptions, threadId?: ThreadId | null) {
    const resolvedThread = threadId || `demo-thread-${Date.now()}`;
    dispatchStreamEvent({ type: 'session', thread_id: resolvedThread }, options);
    await sleep(120);

    let openNode: string | null = null;
    for (const event of script.events) {
        if (event.type === 'node_start') {
            openNode = event.node ?? null;
            dispatchStreamEvent(event, options);
            await sleep(220);
        } else if (event.type === 'tool_start') {
            dispatchStreamEvent(event, options);
            await sleep(280);
        } else {
            dispatchStreamEvent(event, options);
            await sleep(90);
        }
    }

    // Stream text smoothly in small natural chunks
    const chunks = script.reply.match(/.{1,4}/gu) ?? [script.reply];
    for (const chunk of chunks) {
        dispatchStreamEvent({ type: 'text', content: chunk }, options);
        await sleep(28);
    }

    if (openNode) {
        dispatchStreamEvent({ type: 'node_end', node: openNode }, options);
    }
    options.onDone();
}

export const streamDemoChat = async (
    messages: ChatMessage[],
    options: ChatServiceOptions,
    _userInfo?: UserInfoPayload,
    chatMode: ChatMode = 'general',
    threadId?: ThreadId | null,
) => {
    const latestUser = [...messages].reverse().find(m => m.role === 'user')?.text ?? '';
    const script = buildDemoScript(latestUser, chatMode);
    await playDemoScript(script, options, threadId);
};

export const streamDemoVisionChat = async (
    _file: File,
    scanType: VisionScanType,
    _messages: ChatMessage[],
    options: ChatServiceOptions,
    _userInfo?: UserInfoPayload,
    threadId?: ThreadId | null,
) => {
    dispatchStreamEvent({ type: 'tool_start', tool: 'vision_model', content: '正在识别图片内容…' }, options);
    await sleep(420);
    dispatchStreamEvent({ type: 'tool_end', tool: 'vision_model' }, options);

    const prompt = scanType === 'report' ? '血常规与生化化验单' : '布洛芬缓释胶囊药盒';
    const mode: ChatMode = scanType === 'report' ? 'report' : 'pharmacy';
    const script = buildDemoScript(prompt, mode);
    await playDemoScript(script, options, threadId);
};

// ─── In-Browser Demo Voice Call (Zero Backend / Zero Mic Required) ──────────

export class DemoVoiceCall {
    private readonly opts: VoiceCallOptions;
    private disposed = false;
    private muted = false;
    private stage: 'intro' | 'followup' | 'confirm' | 'concluded' | 'emergency' = 'intro';
    private turnId = 1;
    private sentenceId = 1;
    private factsVersion = 0;
    private startedIso = new Date().toISOString();
    private startedMs = Date.now();
    private timers = new Set<number>();
    private levelMode: 'idle' | 'user' | 'assistant' = 'idle';
    private emergencyFlags: string[] = [];

    private facts: Partial<SymptomFacts> = {};
    private recommendation: ClinicRecommendationData | null = null;

    constructor(options: VoiceCallOptions) {
        this.opts = options;
    }

    private later(ms: number, fn: () => void): void {
        const id = window.setTimeout(() => {
            this.timers.delete(id);
            if (!this.disposed) fn();
        }, ms);
        this.timers.add(id);
    }

    private clearTimers(): void {
        this.timers.forEach(id => window.clearTimeout(id));
        this.timers.clear();
    }

    private computeMissing(): SymptomFactField[] {
        const req: SymptomFactField[] = ['chief_complaint', 'duration', 'severity'];
        return req.filter(f => !this.facts[f]);
    }

    private emitFacts(): void {
        this.factsVersion += 1;
        this.opts.onFacts({
            collected: { ...this.facts },
            missing: this.computeMissing(),
            version: this.factsVersion,
        });
    }

    private speakSentence(text: string, durationMs: number, interruptible = true, after?: () => void): void {
        const tId = ++this.turnId;
        const sId = ++this.sentenceId;
        this.levelMode = 'assistant';
        this.opts.onState('speaking');
        this.opts.onSpeaking({ turnId: tId, sentenceId: sId, text, interruptible });
        this.opts.onChunk(text);
        this.later(durationMs, () => {
            this.levelMode = 'idle';
            this.opts.onSpeaking(null);
            after?.();
        });
    }

    async start(threadId: ThreadId | null, userInfo?: UserInfoPayload): Promise<void> {
        void userInfo;
        this.startedIso = new Date().toISOString();
        this.startedMs = Date.now();
        this.opts.onConnection('connecting');

        this.later(300, () => {
            this.opts.onConnection('open');
            this.opts.onSession?.(threadId || `demo-voice-${Date.now()}`);
            this.opts.onModeChange?.('clinic');

            this.speakSentence('您好，这里是交互演示通话。请说说您哪里不舒服？', 1600, true, () => {
                this.opts.onState('listening');
                this.scheduleAutoTurn1();
            });
        });
    }

    private scheduleAutoTurn1(): void {
        if (this.muted) return;
        const tId = ++this.turnId;
        this.later(900, () => {
            if (this.muted || this.stage !== 'intro') return;
            this.levelMode = 'user';
            this.opts.onTranscript(tId, '我头疼…', false);
        });
        this.later(1650, () => {
            if (this.muted || this.stage !== 'intro') return;
            this.opts.onTranscript(tId, '我头疼，已经…', false);
        });
        this.later(2350, () => {
            if (this.muted || this.stage !== 'intro') return;
            this.levelMode = 'idle';
            this.commitUserUtterance('我头疼，已经三天了', tId);
        });
    }

    private scheduleAutoTurn2(): void {
        if (this.muted) return;
        const tId = ++this.turnId;
        this.later(1400, () => {
            if (this.muted || this.stage !== 'followup') return;
            this.levelMode = 'user';
            this.opts.onTranscript(tId, '比较严重，还有点…', false);
        });
        this.later(2300, () => {
            if (this.muted || this.stage !== 'followup') return;
            this.levelMode = 'idle';
            this.commitUserUtterance('比较严重，还有点恶心', tId);
        });
    }

    private commitUserUtterance(text: string, existingTurnId?: number): void {
        this.clearTimers();
        this.levelMode = 'idle';
        const tId = existingTurnId ?? ++this.turnId;
        this.opts.onSpeaking(null);
        this.opts.onTranscript(tId, text, true);

        if (EMERGENCY_RE.test(text)) {
            this.stage = 'emergency';
            this.emergencyFlags = ['胸痛', '呼吸困难'];
            this.opts.onState('emergency');
            const emergencyRec: ClinicRecommendationData = {
                summary: '胸口剧痛伴呼吸困难，可能是危及生命的急症。',
                departments: ['急诊科'],
                urgency: 'emergency',
                notes: ['立即拨打 120', '不要自行驾车前往医院', '保持安静，尽量让身边的人陪同'],
            };
            this.recommendation = emergencyRec;
            this.opts.onCard?.({ type: 'clinic_recommendation', data: emergencyRec });
            this.opts.onSpeaking({
                turnId: ++this.turnId,
                sentenceId: ++this.sentenceId,
                text: '这可能是急症，请立即拨打 120 急救电话！',
                interruptible: false,
            });
            return;
        }

        this.opts.onState('thinking');
        this.opts.onStep({
            id: `step-${Date.now()}`,
            type: 'node_start',
            node: 'extract_symptoms',
            content: '正在整理症状要点…',
            isFinished: false,
        });

        if (this.stage === 'intro') {
            this.later(850, () => {
                this.stage = 'followup';
                this.facts = {
                    ...this.facts,
                    chief_complaint: text.includes('头') ? '头疼' : text.slice(0, 10),
                    duration: text.includes('天') ? '三天' : '近期',
                };
                this.emitFacts();
                const q = '疼得厉害吗？有没有伴随恶心或者发烧？';
                this.levelMode = 'assistant';
                this.opts.onState('speaking');
                this.opts.onSpeaking({ turnId: ++this.turnId, sentenceId: ++this.sentenceId, text: q, interruptible: true });
                this.opts.onChunk(q);
                this.opts.onPendingInterrupt('followup', q);
                this.later(1700, () => {
                    this.levelMode = 'idle';
                    this.opts.onSpeaking(null);
                    this.opts.onState('listening');
                    this.scheduleAutoTurn2();
                });
            });
            return;
        }

        if (this.stage === 'followup') {
            this.later(850, () => {
                this.stage = 'confirm';
                this.facts = {
                    ...this.facts,
                    location: this.facts.location || '太阳穴及前额',
                    severity: '严重',
                    associated_symptoms: ['恶心'],
                };
                this.emitFacts();
                const recap = `我确认一下：${this.facts.chief_complaint || '头疼'}，${this.facts.duration || '三天'}，程度${this.facts.severity}，伴随恶心，对吗？`;
                this.levelMode = 'assistant';
                this.opts.onState('speaking');
                this.opts.onSpeaking({ turnId: ++this.turnId, sentenceId: ++this.sentenceId, text: recap, interruptible: true });
                this.opts.onChunk(recap);
                this.opts.onPendingInterrupt('confirm', recap);
                this.later(1600, () => {
                    this.levelMode = 'idle';
                    this.opts.onSpeaking(null);
                    this.opts.onState('listening');
                });
            });
            return;
        }

        if (this.stage === 'confirm') {
            if (/^(对|是|没错|好的|继续)/.test(text)) {
                this.runConclusion();
            } else {
                this.facts = { ...this.facts, triggers: text };
                this.emitFacts();
                this.runConclusion();
            }
            return;
        }

        // Post-conclusion follow-up
        this.later(600, () => {
            this.speakSentence('不客气，就诊前注意多休息，有任何补充随时告诉我。', 1500, true, () => {
                this.opts.onState('listening');
            });
        });
    }

    private runConclusion(): void {
        this.clearTimers();
        this.stage = 'concluded';
        this.opts.onState('thinking');
        this.opts.onStep({
            id: `step-c-${Date.now()}`,
            type: 'node_start',
            node: 'conclude',
            content: '正在生成分诊建议…',
            isFinished: false,
        });

        this.later(850, () => {
            const firstSentence = '根据您的描述，建议尽快到神经内科就诊。';
            this.levelMode = 'assistant';
            this.opts.onState('speaking');
            this.opts.onSpeaking({
                turnId: ++this.turnId,
                sentenceId: ++this.sentenceId,
                text: firstSentence,
                interruptible: true,
            });
            this.opts.onChunk(firstSentence);

            this.later(700, () => {
                const rec: ClinicRecommendationData = {
                    summary: `${this.facts.chief_complaint || '头疼'}${this.facts.duration || '三天'}、程度较重伴恶心，建议尽快到神经内科就诊。`,
                    departments: ['神经内科'],
                    urgency: 'soon',
                    notes: [
                        '记录头痛发作的时间和诱因',
                        '出现剧烈头疼或呕吐不止请立即就医',
                    ],
                };
                this.recommendation = rec;
                this.opts.onCard?.({ type: 'clinic_recommendation', data: rec });
                this.opts.onSpeaking({
                    turnId: this.turnId,
                    sentenceId: ++this.sentenceId,
                    text: '详细分诊建议已同步显示在屏幕上。',
                    interruptible: true,
                });
                this.later(1400, () => {
                    this.levelMode = 'idle';
                    this.opts.onSpeaking(null);
                    this.opts.onState('listening');
                });
            });
        });
    }

    setMuted(muted: boolean): void {
        this.muted = muted;
        if (muted) this.levelMode = 'idle';
    }

    endTurn(): void {
        if (this.stage === 'intro') {
            this.commitUserUtterance('我头疼，已经三天了');
        } else if (this.stage === 'followup') {
            this.commitUserUtterance('比较严重，还有点恶心');
        } else if (this.stage === 'confirm') {
            this.confirm();
        }
    }

    sendText(text: string): void {
        this.commitUserUtterance(text);
    }

    confirm(): void {
        this.opts.onTranscript(++this.turnId, '对', true);
        this.runConclusion();
    }

    editFact(field: SymptomFactField, value: string | string[]): void {
        this.facts = { ...this.facts, [field]: value };
        const rendered = Array.isArray(value) ? value.join('、') : value;
        this.opts.onTranscript(++this.turnId, `更正一下：${rendered}`, true);
        this.emitFacts();
    }

    dismissEmergency(): void {
        this.stage = 'followup';
        this.speakSentence('好的，我们继续问诊，您也可以随时点击挂断。', 1300, true, () => {
            this.opts.onState('listening');
        });
    }

    async hangUp(): Promise<void> {
        this.clearTimers();
        this.levelMode = 'idle';
        const endedIso = new Date().toISOString();
        const durationSec = Math.max(1, Math.round((Date.now() - this.startedMs) / 1000));
        const labelMap: Record<SymptomFactField, string> = {
            chief_complaint: '主诉',
            location: '部位',
            duration: '持续时间',
            severity: '严重程度',
            associated_symptoms: '伴随症状',
            onset: '起病方式',
            triggers: '诱因',
        };
        const summaryFacts = (Object.keys(labelMap) as SymptomFactField[])
            .map(field => {
                const raw = this.facts[field];
                const val = Array.isArray(raw) ? raw.join('、') : (raw ?? '');
                return { field, label: labelMap[field], value: val };
            })
            .filter(item => item.value);

        this.opts.onSummary({
            type: 'clinic_summary',
            data: {
                status: this.recommendation ? 'completed' : 'incomplete',
                consultant: USER_NAME,
                started_at: this.startedIso,
                ended_at: endedIso,
                duration_seconds: durationSec,
                chief_complaint: this.facts.chief_complaint,
                facts: summaryFacts,
                departments: this.recommendation?.departments,
                urgency: this.recommendation?.urgency ?? null,
                summary: this.recommendation?.summary,
                notes: this.recommendation?.notes,
                emergency_flags: this.emergencyFlags.length > 0 ? this.emergencyFlags : undefined,
                disclaimer: '以上为 AI 预问诊演示整理，仅供就医参考，不能代替医生诊断。',
            },
        });
        await sleep(80);
        this.dispose();
    }

    getLevel(which?: 'mic' | 'playback'): number {
        void which;
        if (this.levelMode === 'idle') return 0;
        const t = performance.now() / 140;
        return Math.max(0.08, Math.min(0.92, 0.42 + 0.32 * Math.sin(t) + 0.16 * Math.cos(t * 2.3)));
    }

    dispose(): void {
        this.disposed = true;
        this.clearTimers();
    }
}
