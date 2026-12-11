import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  BarChart3,
  Bot,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  PieChart as PieIcon,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { StatusBadge } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';

type MgmtTab = 'overview' | 'quality' | 'resources' | 'insights' | 'reports';

export const ManagementSpace: React.FC = () => {
  const { state, pushToast } = useApp();
  const [activeTab, setActiveTab] = useState<MgmtTab>('overview');
  const [reportMonth, setReportMonth] = useState('2026 年 12 月（Demo Period）');
  const [reportGeneratedAt, setReportGeneratedAt] = useState('2026-12-11 12:00');

  // Live metrics blended transparently with institutional demo baseline
  const livePendingRequests = state.requests.filter((r) => r.status === '待确认').length;
  const liveOpenRequests = state.requests.filter((r) => r.status !== '已完成' && r.status !== '暂缓处理').length;
  const liveCompletedPlans = state.carePlans.filter((p) => p.status === '已完成' || p.status === '执行中').length;
  const planExecutionRate = state.carePlans.length
    ? Math.round((liveCompletedPlans / state.carePlans.length) * 100)
    : 0;
  const livePendingTasks = state.careTasks.filter((t) => t.status === '待接收').length;
  const liveFollowUpObs = state.observations.filter((o) => o.status === '待社工评估').length;
  const alternativeWishes = state.wishes.filter((w) => w.status === '已制定替代方案').length;

  // Chart datasets (marked Demo Data)
  const monthlyTrendData = [
    { month: '07月', 需求响应率: 78, 计划执行率: 74, 主动参与度: 68 },
    { month: '08月', 需求响应率: 82, 计划执行率: 79, 主动参与度: 72 },
    { month: '09月', 需求响应率: 86, 计划执行率: 83, 主动参与度: 76 },
    { month: '10月', 需求响应率: 89, 计划执行率: 86, 主动参与度: 80 },
    { month: '11月', 需求响应率: 91, 计划执行率: 88, 主动参与度: 84 },
    {
      month: '12月(含实时)',
      需求响应率: Math.min(98, 92 + (state.requests.length - 3)),
      计划执行率: Math.max(85, planExecutionRate),
      主动参与度: 86,
    },
  ];

  const moduleUsageData = [
    { name: '兴趣探索', 参与人次: 38 + state.bookings.length, 满意分: 4.7 },
    { name: '个性化陪伴', 参与人次: 46 + state.companionships.length, 满意分: 4.9 },
    { name: '生命故事', 参与人次: 21 + state.lifeStories.length, 满意分: 4.8 },
    { name: '感官体验', 参与人次: 32, 满意分: 4.6 },
    { name: '家庭连接', 参与人次: 54 + state.familyMessages.length, 满意分: 4.9 },
  ];

  const staffWorkloadData = useMemo(() => {
    const chenTasks = state.careTasks.filter((t) => t.assignedTo === '陈婉君').length;
    const zhouTasks = state.careTasks.filter((t) => t.assignedTo === '周建华').length;
    const suPlans = state.carePlans.filter((p) => p.responsibleStaff.includes('苏明慧')).length;
    return [
      { name: '苏明慧（社工）', 当前任务数: suPlans + livePendingRequests + 3 },
      { name: '林致远（社工）', 当前任务数: 4 },
      { name: '陈婉君（护理协助）', 当前任务数: chenTasks + 2 },
      { name: '周建华（护理协助）', 当前任务数: zhouTasks + 1 },
    ];
  }, [state.careTasks, state.carePlans, livePendingRequests]);

  const interestDistribution = [
    { name: '音乐与戏曲', value: 34, color: '#536B57' },
    { name: '阅读与口述历史', value: 26, color: '#A9B8A6' },
    { name: '园艺与芳香感官', value: 22, color: '#C58C70' },
    { name: '书画与茶席', value: 18, color: '#85877F' },
  ];

  // Dynamic AI 03 Operational Insights
  const aiOperationalInsights = useMemo(() => {
    const unconfirmedSeniorNames = state.profiles
      .filter((p) => p.interests.length <= 2)
      .map((p) => p.name);
    const pendingReqs = state.requests.filter((r) => r.status === '待确认');
    const unassignedBookings = state.bookings.filter((b) => b.needsAssistance && b.status === '已预约');

    return [
      {
        tag: '未回应需求预警',
        finding:
          pendingReqs.length > 0
            ? `当前有 ${pendingReqs.length} 条需求处于「待确认」状态（例如：${pendingReqs[0].title}），建议今日内由责任社工完成意愿核实。`
            : '当前所有主动需求均已进入确认或服务计划流转，暂无积压。',
      },
      {
        tag: '协助任务响应追踪',
        finding:
          livePendingTasks > 0 || unassignedBookings.length > 0
            ? `发现 ${livePendingTasks} 项护理协助任务待接收、${unassignedBookings.length} 项课程轮椅协助待社工排班，建议在活动开始前 2 小时完成派发。`
            : '当前所有协助任务均已接收并按时段协同推进。',
      },
      {
        tag: '兴趣档案深度提示',
        finding:
          unconfirmedSeniorNames.length > 0
            ? `${unconfirmedSeniorNames.join('、')} 的已确认兴趣标签较少（≤2 个），建议结合「AI 01 访谈整理」补充一次非打扰式轻访谈。`
            : '当前在院演示长者均已建立 3 项以上确认兴趣偏好。',
      },
      {
        tag: '人员负荷均衡建议',
        finding:
          '陈婉君当前承担较多跨楼层活动护送，建议将二楼静养区的床旁音乐环境调试适度平衡至周建华，避免单人跨区奔波。',
      },
    ];
  }, [state.profiles, state.requests, state.bookings, livePendingTasks]);

  const tabs: { id: MgmtTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: 'A. 服务总览', icon: BarChart3 },
    { id: 'quality', label: 'B. 服务质量监测', icon: TrendingUp },
    { id: 'resources', label: 'C. 资源与负荷分配', icon: Layers },
    { id: 'insights', label: 'D. 需求洞察分析', icon: PieIcon },
    { id: 'reports', label: 'E. 模拟月报 & AI 03', icon: FileSpreadsheet },
  ];

  return (
    <AppShell role="management">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Executive Header with Prominent Demo Data Badge */}
        <section className="bg-[#373A35] text-[#F7F6F2] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="font-serif-en text-xs uppercase tracking-[0.24em] text-[#A9B8A6]">
                SPACE 05 — INSTITUTIONAL OPERATIONS
              </span>
              <span className="px-2 py-0.5 text-[11px] font-medium bg-[#C58C70] text-[#F7F6F2]">
                DEMO DATA · 模拟运营数据
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              机构服务质量与运营协同看板
            </h1>
            <p className="text-xs text-[#DFDDD4] mt-1.5 max-w-3xl leading-relaxed">
              面向机构管理者的决策视角：聚焦需求是否被及时回应、愿望是否形成跟进闭环、人员协同负荷是否合理——而非仅统计「办了多少场活动」。本页所有基准指标均为 Demo Data，并实时联动前四端交互操作。
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs bg-[#536B57]/40 border border-[#A9B8A6]/30 px-4 py-3 shrink-0">
            <Users className="w-4 h-4 text-[#A9B8A6]" />
            <div>
              <p className="text-[#DFDDD4]">当前演示档案规模</p>
              <p className="font-semibold text-white">4 位典型长者（机构基准容量 48 床位 · Demo）</p>
            </div>
          </div>
        </section>

        {/* Sub-Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#DFDDD4]">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === t.id
                    ? 'border-[#536B57] text-[#373A35] bg-white'
                    : 'border-transparent text-[#85877F] hover:text-[#373A35]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* A. SERVICE OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: '在院示范长者 / 模拟床位', value: `${state.profiles.length} / 48`, note: 'Demo Data' },
                { label: '本月累计服务需求', value: `${36 + state.requests.length} 条`, note: `含实时新增 ${state.requests.length} 条` },
                { label: '待处理/待确认需求', value: `${liveOpenRequests} 条`, note: `其中待确认 ${livePendingRequests} 条` },
                { label: '服务计划执行率', value: `${planExecutionRate}%`, note: '执行中 + 已完成计划占比' },
                { label: '待跟进跨端事项', value: `${livePendingTasks + liveFollowUpObs} 项`, note: '待收护理任务 + 待审一线观察' },
              ].map((card) => (
                <div key={card.label} className="bg-white border border-[#DFDDD4] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#85877F]">{card.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-[#EFEEE8] text-[#85877F]">Demo</span>
                  </div>
                  <p className="text-2xl font-semibold text-[#373A35] mt-2">{card.value}</p>
                  <p className="text-xs text-[#536B57] mt-1">{card.note}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white border border-[#DFDDD4] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold">半年服务响应率与计划执行趋势（Demo Data）</h2>
                    <p className="text-xs text-[#85877F]">衡量需求响应及时性与个性化计划兑现率，而非单纯活动场次</p>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 bg-[#EFEEE8] text-[#85877F]">模拟趋势数据</span>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFEEE8" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#85877F' }} />
                      <YAxis domain={[50, 100]} tick={{ fontSize: 12, fill: '#85877F' }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="需求响应率" stroke="#536B57" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="计划执行率" stroke="#C58C70" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="主动参与度" stroke="#A9B8A6" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#EFEEE8] border border-[#DFDDD4] p-6 space-y-4">
                <h2 className="text-lg font-semibold">当前实时业务流转状态</h2>
                <div className="space-y-3 text-xs">
                  <div className="bg-white border border-[#DFDDD4] p-3.5 flex justify-between items-center">
                    <span>FLOW 01 需求 → 计划转化</span>
                    <span className="font-semibold text-[#536B57]">
                      {state.carePlans.length} 个计划运行中
                    </span>
                  </div>
                  <div className="bg-white border border-[#DFDDD4] p-3.5 flex justify-between items-center">
                    <span>FLOW 02 愿望替代方案机制</span>
                    <span className="font-semibold text-[#9A5E42]">{alternativeWishes} 项已共创替代方案</span>
                  </div>
                  <div className="bg-white border border-[#DFDDD4] p-3.5 flex justify-between items-center">
                    <span>FLOW 03 课程协助协同</span>
                    <span className="font-semibold text-[#536B57]">{state.bookings.length} 条有效课程预约</span>
                  </div>
                  <div className="bg-white border border-[#DFDDD4] p-3.5 flex justify-between items-center">
                    <span>FLOW 04 一线观察转交</span>
                    <span className="font-semibold text-[#373A35]">{state.observations.length} 条记录</span>
                  </div>
                  <div className="bg-white border border-[#DFDDD4] p-3.5 flex justify-between items-center">
                    <span>FLOW 05 家庭双向留言</span>
                    <span className="font-semibold text-[#536B57]">
                      {state.familyMessages.filter((m) => m.replyContent).length}/{state.familyMessages.length} 已回复
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* B. SERVICE QUALITY */}
        {activeTab === 'quality' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#DFDDD4] p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">六大服务模块参与度与满意度（Demo Data）</h2>
                <span className="text-xs text-[#85877F]">5 分制长者体验评价</span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={moduleUsageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEEE8" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#373A35' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#85877F' }} />
                    <Tooltip />
                    <Bar dataKey="参与人次" fill="#536B57" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#DFDDD4] p-6 space-y-4">
              <h2 className="text-lg font-semibold">长者主动反馈与愿望跟进质量</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-4">
                  <p className="text-xs text-[#85877F]">体验反馈记录率（Demo）</p>
                  <p className="text-2xl font-semibold text-[#536B57] mt-1">94%</p>
                </div>
                <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-4">
                  <p className="text-xs text-[#85877F]">愿望零“直接失败”率</p>
                  <p className="text-2xl font-semibold text-[#C58C70] mt-1">100%</p>
                </div>
              </div>
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-[#373A35]">最新长者真实反馈摘录：</p>
                {state.serviceRecords.slice(0, 3).map((rec) => (
                  <div key={rec.id} className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-3 text-xs">
                    <span className="font-medium text-[#536B57]">{rec.serviceTitle}：</span>
                    <span className="text-[#373A35]">{rec.seniorFeedback}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* C. RESOURCE ALLOCATION */}
        {activeTab === 'resources' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#DFDDD4] p-6 space-y-4">
              <h2 className="text-lg font-semibold">人员协同工作负荷分布（实时任务 + 模拟基数）</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={staffWorkloadData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEEE8" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: '#85877F' }} />
                    <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 12, fill: '#373A35' }} />
                    <Tooltip />
                    <Bar dataKey="当前任务数" fill="#C58C70" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#DFDDD4] p-6 space-y-3">
              <h2 className="text-lg font-semibold">当前护理协助任务调度队列（{state.careTasks.length}）</h2>
              {state.careTasks.map((t) => (
                <div key={t.id} className="bg-[#F7F6F2] border border-[#DFDDD4] p-3 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-[#373A35]">{t.title}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="text-[#85877F]">
                    执行人：{t.assignedTo} · 时段：{t.scheduledTime}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* D. DEMAND INSIGHTS */}
        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-[#DFDDD4] p-6 space-y-4">
              <h2 className="text-lg font-semibold">长者最常表达的兴趣结构（Demo Data）</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={interestDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={2}
                    >
                      {interestDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {interestDistribution.map((i) => (
                  <div key={i.name} className="flex items-center gap-2">
                    <span className="w-3 h-3 shrink-0" style={{ backgroundColor: i.color }} />
                    <span>
                      {i.name}（{i.value}%）
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#EFEEE8]/60 border border-[#DFDDD4] p-6 space-y-4">
              <h2 className="text-lg font-semibold">主动愿望与未充分回应需求洞察</h2>
              <div className="space-y-3">
                {state.wishes.map((w) => (
                  <div key={w.id} className="bg-white border border-[#DFDDD4] p-4 text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm text-[#373A35]">{w.title}</span>
                      <StatusBadge status={w.status} />
                    </div>
                    <p className="text-[#85877F]">{w.detail}</p>
                    {w.alternativePlan && (
                      <p className="text-[#536B57]">替代方案落地：{w.alternativePlan}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* E. OPERATIONS REPORTS + AI 03 */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* AI 03 Operational Insights */}
            <div className="lg:col-span-6 bg-white border border-[#DFDDD4] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-serif-en text-xs uppercase tracking-widest text-[#C58C70]">
                    AI 03 · OPERATIONAL INSIGHTS
                  </span>
                  <h2 className="text-lg font-semibold mt-0.5 flex items-center gap-2">
                    <Bot className="w-5 h-5 text-[#536B57]" />
                    <span>运营盲区与协同建议（辅助决策，不自动执行）</span>
                  </h2>
                </div>
              </div>

              <div className="space-y-3">
                {aiOperationalInsights.map((item) => (
                  <div key={item.tag} className="bg-[#F7F6F2] border border-[#DFDDD4] p-4 space-y-1">
                    <p className="text-xs font-semibold text-[#536B57] flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-[#C58C70]" />
                      <span>{item.tag}</span>
                    </p>
                    <p className="text-xs text-[#373A35] leading-relaxed">{item.finding}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Monthly Operations Report */}
            <div className="lg:col-span-6 bg-[#EFEEE8] border border-[#DFDDD4] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] px-2 py-0.5 bg-[#C58C70] text-white font-medium">
                    SIMULATED REPORT · DEMO DATA
                  </span>
                  <h2 className="text-lg font-semibold mt-1">月度智慧康养运营协同报告</h2>
                </div>
                <button
                  onClick={() => {
                    const now = new Date().toLocaleTimeString('zh-CN', { hour12: false });
                    setReportGeneratedAt(`2026-12-11 ${now}`);
                    pushToast('success', '模拟月度运营报告已刷新生成', '所有指标均基于当前系统状态与 Demo 基准计算。');
                  }}
                  className="px-3.5 py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium shrink-0"
                >
                  重新生成报告
                </button>
              </div>

              <div className="bg-white border border-[#DFDDD4] p-5 space-y-3 text-xs leading-relaxed">
                <div className="flex justify-between text-[#85877F] border-b border-[#DFDDD4] pb-2">
                  <span>报告周期：{reportMonth}</span>
                  <span>生成时间：{reportGeneratedAt}</span>
                </div>
                <p>
                  <strong>1. 需求响应概览：</strong>本周期累计受理服务需求 {36 + state.requests.length} 项（Demo 基准 + 实时提交），其中待确认 {livePendingRequests} 项，服务计划执行率 {planExecutionRate}%。
                </p>
                <p>
                  <strong>2. 情绪与个性化体验：</strong>「个性化陪伴」与「家庭连接」仍为长者最高频触发维度；针对出行受限长者的 {alternativeWishes} 项愿望均已制定院内替代方案。
                </p>
                <p>
                  <strong>3. 下阶段改进建议：</strong>建议社工团队于每周四上午集中补充低活跃长者偏好访谈，并通过排班平衡减少单名护理人员跨楼层往返。
                </p>
                <div className="pt-2 border-t border-[#DFDDD4] flex items-center gap-1.5 text-[#536B57]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>以上结论仅供管理团队与社工督导参考（Demo Data）。</span>
                </div>
              </div>
              <select
                value={reportMonth}
                onChange={(e) => setReportMonth(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#DFDDD4]"
              >
                <option value="2026 年 12 月（Demo Period）">2026 年 12 月（Demo Period）</option>
                <option value="2026 年 11 月（Demo Period）">2026 年 11 月（Demo Period）</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
