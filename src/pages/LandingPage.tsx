import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Heart,
  HeartHandshake,
  Home,
  Layers,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ROLE_META } from '../components/layout/AppShell';
import { StatusBadge } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types/domain';

export const LandingPage: React.FC = () => {
  const { state, setActiveRole } = useApp();
  const navigate = useNavigate();
  const [activeCaseStep, setActiveCaseStep] = useState(0);

  const enterRole = (role: UserRole) => {
    setActiveRole(role);
    navigate(ROLE_META[role].path);
  };

  const approaches = [
    {
      en: '01 · Individualized Care',
      zh: '个性化照护',
      desc: '为每位长者建立独立个人需求档案，记录兴趣、习惯、沟通方式与自主愿望，绝不简单按年龄或身体能力自动标签化。',
    },
    {
      en: '02 · Emotional Wellbeing',
      zh: '情绪与生活体验',
      desc: '关注基础照护之外的兴趣探索、音乐艺术、生命故事与家庭连接，尤其照顾长期卧床、行动受限及缺少陪伴的长者。',
    },
    {
      en: '03 · Professional Care',
      zh: '专业照护协同',
      desc: '建立社工与护理人员的清晰协作边界，将长者表达转化为可执行、可护送、可反馈的服务任务。',
    },
    {
      en: '04 · Smart Operations',
      zh: '智慧化运营',
      desc: '帮助机构实时看见未处理需求、愿望替代进度、人员工作负荷与服务资源分布，让管理回到响应本身。',
    },
    {
      en: '05 · Continuous Improvement',
      zh: '持续优化',
      desc: '每次服务结束后记录长者个人体验与意愿反馈，避免单纯用「活动场次数量」衡量照护服务质量。',
    },
  ];

  const services = [
    { en: '01 Life Discovery', zh: '兴趣探索', desc: '慢节奏课程、社群雅集与无障碍预约协助机制。', icon: Compass },
    { en: '02 Personal Companionship', zh: '个性化陪伴', desc: '阅读、音乐、户外与日常交流，支持长者自主调时或谢绝。', icon: Heart },
    { en: '03 Life Stories', zh: '生命故事', desc: '真实素材口述与文字留存，分享范围完全由长者本人授权。', icon: BookOpen },
    { en: '04 Sensory Engagement', zh: '感官体验', desc: '围绕个人气味、音乐与记忆锚点的温和感官陪伴。', icon: Sparkles },
    { en: '05 Family Connection', zh: '家庭连接', desc: '在严格隐私边界内实现文字、语音留言与视频连线预约。', icon: HeartHandshake },
    { en: '06 Care Coordination', zh: '照护协同', desc: '社工规划、护理协助执行、一线观察转交的完整闭环。', icon: Layers },
  ];

  const caseSteps = [
    {
      role: '长者表达（Senior Space）',
      actor: '林静娴 · 78岁 · 右膝术后轮椅辅行',
      action: '林老师在个人空间自主提出：「想在晴朗上午去一楼阳光花房临摹梅枝」。',
      detail: '系统同步记录她的偏好时段（上午 10:00 光线柔和）与轮椅移动协助需求，不因行动受限而限制选择。',
    },
    {
      role: '社工评估与规划（Social Worker）',
      actor: '苏明慧 · 资深社工',
      action: '核实意愿后创建《阳光花房轮椅写生》服务计划，并注明地面防滑与护膝毯注意事项。',
      detail: '一键将关联的轮椅护送任务派发至护理团队，无需重复口头传话。',
    },
    {
      role: '护理协同执行（Care Staff）',
      actor: '陈婉君 · 护理班长',
      action: '接收任务，09:45 先确认林老师当日膝部舒适度，再安全护送至花房东侧窗位并提交状态反馈。',
      detail: '若当天长者偶感疲倦想取消，尊重意愿改为房内茶聊，绝不强制打卡。',
    },
    {
      role: '运营质量闭环（Management）',
      actor: '机构服务质量看板（Demo Data）',
      action: '自动沉淀本次需求的响应时长、执行闭环状态与长者真实体验反馈。',
      detail: '同时保护隐私：未授权的生活故事与院内内部记录不会泄露给家庭端。',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#373A35]">
      {/* Minimal Editorial Top Nav */}
      <header className="sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#DFDDD4]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            <span className="text-lg font-semibold tracking-tight">乐龄学堂</span>
            <span className="font-serif-en text-lg italic text-[#536B57]">Lively Age</span>
            <span className="hidden md:inline text-xs text-[#85877F] ml-2">
              智慧康养服务与运营协同平台
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-xs text-[#85877F]">
            <a href="#why" className="hover:text-[#373A35]">设计缘起</a>
            <a href="#approach" className="hover:text-[#373A35]">战略理念</a>
            <a href="#ecosystem" className="hover:text-[#373A35]">五端协同</a>
            <a href="#services" className="hover:text-[#373A35]">六大服务</a>
            <a href="#case" className="hover:text-[#373A35]">业务闭环</a>
          </div>

          <a
            href="#enter-platform"
            className="px-4 py-2 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-xs font-medium transition-colors flex items-center gap-1.5"
          >
            <span>Explore the Platform</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* SCREEN 1: HERO WITH LIVE PRODUCT INTERFACE PREVIEW */}
      <section className="border-b border-[#DFDDD4]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#EFEEE8] border border-[#DFDDD4] text-xs text-[#536B57]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>独立概念原型 · 面向养老机构的智慧康养与精细化协同方案</span>
            </div>

            <div>
              <p className="font-serif-en text-xl sm:text-2xl italic text-[#536B57] mb-2">
                Lively Age
              </p>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.15] text-[#373A35]">
                乐龄学堂
                <span className="block text-2xl sm:text-3xl font-normal text-[#85877F] mt-3">
                  智慧康养服务与运营协同平台
                </span>
              </h1>
            </div>

            <p className="text-base sm:text-lg text-[#373A35] leading-relaxed max-w-xl border-l-2 border-[#C58C70] pl-4">
              让照护更专业，让服务更及时，让每一种生活期待都得到回应。
            </p>

            <p className="text-sm text-[#85877F] leading-relaxed max-w-xl">
              这不是传统的老年人兴趣活动网站，也不是单纯的机构管理后台；而是一套连接长者个人意愿、社工规划、护理协同、家庭连接与机构质量决策的数字化服务系统。
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#enter-platform"
                className="px-6 py-3 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>Explore the Platform</span>
                <ArrowDown className="w-4 h-4" />
              </a>
              <button
                onClick={() => enterRole('social_worker')}
                className="px-5 py-3 bg-[#EFEEE8] hover:bg-[#E5E3DB] text-[#373A35] border border-[#DFDDD4] text-sm font-medium transition-colors"
              >
                直接进入社工工作台
              </button>
            </div>
          </div>

          {/* Live System UI Preview (replaces decorative stock photos) */}
          <div className="lg:col-span-6 bg-[#EFEEE8] border border-[#DFDDD4] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3">
              <div>
                <p className="font-serif-en text-[11px] uppercase tracking-[0.2em] text-[#85877F]">
                  LIVE PROTOTYPE SNAPSHOT · DEMO DATA
                </p>
                <p className="text-sm font-semibold text-[#373A35] mt-0.5">
                  五端统一数据层实时运行中（支持本地持久化）
                </p>
              </div>
              <span className="px-2 py-0.5 text-[11px] bg-[#536B57] text-[#F7F6F2]">可交互原型</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-3.5">
                <p className="text-[11px] text-[#85877F]">服务需求流转</p>
                <p className="text-xl font-semibold text-[#373A35] mt-1">{state.requests.length} 条</p>
              </div>
              <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-3.5">
                <p className="text-[11px] text-[#85877F]">护理协同任务</p>
                <p className="text-xl font-semibold text-[#536B57] mt-1">{state.careTasks.length} 项</p>
              </div>
              <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-3.5">
                <p className="text-[11px] text-[#85877F]">愿望替代方案</p>
                <p className="text-xl font-semibold text-[#C58C70] mt-1">{state.wishes.length} 个</p>
              </div>
            </div>

            <div className="bg-white border border-[#DFDDD4] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#85877F]">
                <span className="font-medium text-[#373A35]">实时跨端协同队列预览</span>
                <span>点击任意身份即可操作</span>
              </div>
              {state.requests.slice(0, 2).map((r) => (
                <div key={r.id} className="bg-[#F7F6F2] border border-[#DFDDD4] p-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-[#373A35] truncate">{r.title}</p>
                    <p className="text-[11px] text-[#85877F] mt-0.5">{r.source} · {r.module}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => enterRole(r)}
                  className="text-xs px-3 py-1.5 bg-white border border-[#DFDDD4] hover:border-[#536B57] text-[#373A35] transition-colors"
                >
                  {ROLE_META[r].label} →
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 2: WHY WE BUILD THIS */}
      <section id="why" className="bg-[#EFEEE8] border-b border-[#DFDDD4] py-16 px-5 sm:px-8">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="font-serif-en text-xs uppercase tracking-[0.24em] text-[#536B57] mb-2">
              02 · WHY WE BUILD THIS
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#373A35]">
              源于养老机构一线实习的真实观察
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-6 space-y-3">
              <p className="text-xs font-semibold text-[#536B57]">观察一 · 超越基础生活照护</p>
              <p className="text-sm text-[#373A35] leading-relaxed">
                养老服务不应该只停留在满足饮食起居等日常生活需求。每一位老人都拥有自己独特的人生经历、兴趣偏好、表达方式与选择权。
              </p>
            </div>
            <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-6 space-y-3">
              <p className="text-xs font-semibold text-[#536B57]">观察二 · 看见沉默的需求</p>
              <p className="text-sm text-[#373A35] leading-relaxed">
                部分老人希望继续学习与创作，部分长期卧床或行动受限的老人更需要稳定而有尊严的情感陪伴——行动受限并不等于失去表达意愿。
              </p>
            </div>
            <div className="sm:col-span-2 bg-white border-l-4 border-[#536B57] border-y border-r border-[#DFDDD4] p-6">
              <p className="text-sm text-[#373A35] leading-relaxed">
                因此我们设计了「乐龄学堂 Lively Age」：通过数字化协同工具帮助社工、护理团队和机构更及时地发现长者需求，将零散的口头心愿转化为可跟进、可协作、有体验反馈的服务闭环。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 3: OUR APPROACH */}
      <section id="approach" className="py-16 px-5 sm:px-8 border-b border-[#DFDDD4]">
        <div className="max-w-[1360px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-serif-en text-xs uppercase tracking-[0.24em] text-[#85877F] mb-2">
                03 · OUR APPROACH
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">五大战略设计支柱</h2>
            </div>
            <p className="text-xs text-[#85877F] max-w-md">
              从长者自主意愿出发，贯穿专业社工、一线护理、远程家属与管理决策的完整架构逻辑。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {approaches.map((item) => (
              <div key={item.en} className="bg-white border border-[#DFDDD4] p-5 flex flex-col justify-between gap-4">
                <div>
                  <p className="font-serif-en text-xs text-[#C58C70]">{item.en}</p>
                  <h3 className="text-base font-semibold text-[#373A35] mt-1">{item.zh}</h3>
                  <p className="text-xs text-[#85877F] mt-2.5 leading-relaxed">{item.desc}</p>
                </div>
                <div className="h-0.5 w-8 bg-[#536B57]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SCREEN 4: PLATFORM ECOSYSTEM */}
      <section id="ecosystem" className="bg-[#EFEEE8]/60 py-16 px-5 sm:px-8 border-b border-[#DFDDD4]">
        <div className="max-w-[1360px] mx-auto space-y-10">
          <div>
            <p className="font-serif-en text-xs uppercase tracking-[0.24em] text-[#536B57] mb-2">
              04 · PLATFORM ECOSYSTEM
            </p>
            <h2 className="text-3xl font-semibold tracking-tight">五种用户空间与权限协同关系</h2>
            <p className="text-sm text-[#85877F] mt-2">
              每个角色拥有独立的视觉布局、专属权限边界与实时共享的数据层。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
              const meta = ROLE_META[role];
              const Icon = meta.icon;
              return (
                <div key={role} className="bg-white border border-[#DFDDD4] p-5 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-serif-en text-[11px] tracking-widest text-[#85877F]">{meta.enLabel}</span>
                      <Icon className="w-4 h-4 text-[#536B57]" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#373A35]">{meta.label}</h3>
                    <p className="text-xs text-[#85877F] mt-2 leading-relaxed">{meta.desc}</p>
                  </div>
                  <button
                    onClick={() => enterRole(role)}
                    className="w-full py-2 text-xs font-medium border border-[#536B57] text-[#536B57] hover:bg-[#536B57] hover:text-[#F7F6F2] transition-colors"
                  >
                    进入空间 →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SCREEN 5: CORE SERVICES */}
      <section id="services" className="py-16 px-5 sm:px-8 border-b border-[#DFDDD4]">
        <div className="max-w-[1360px] mx-auto space-y-10">
          <div>
            <p className="font-serif-en text-xs uppercase tracking-[0.24em] text-[#85877F] mb-2">
              05 · CORE SERVICES
            </p>
            <h2 className="text-3xl font-semibold tracking-tight">六大核心服务产品模块</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.en} className="bg-[#EFEEE8]/50 border border-[#DFDDD4] p-6 flex items-start gap-4">
                  <div className="w-10 h-10 bg-white border border-[#DFDDD4] flex items-center justify-center shrink-0 text-[#536B57]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-serif-en text-xs text-[#536B57]">{s.en}</p>
                    <h3 className="text-base font-semibold text-[#373A35] mt-0.5">{s.zh}</h3>
                    <p className="text-xs text-[#85877F] mt-2 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SCREEN 6: FROM NEEDS TO ACTION */}
      <section id="case" className="bg-[#EFEEE8] py-16 px-5 sm:px-8 border-b border-[#DFDDD4]">
        <div className="max-w-[1360px] mx-auto space-y-8">
          <div>
            <p className="font-serif-en text-xs uppercase tracking-[0.24em] text-[#536B57] mb-2">
              06 · FROM NEEDS TO ACTION
            </p>
            <h2 className="text-3xl font-semibold tracking-tight">
              业务闭环实例：一次需求如何从长者心愿走向跨端协同完成
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-2.5">
              {caseSteps.map((step, idx) => (
                <button
                  key={step.role}
                  onClick={() => setActiveCaseStep(idx)}
                  className={`w-full text-left p-4 border transition-colors ${
                    activeCaseStep === idx
                      ? 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]'
                      : 'bg-[#F7F6F2] text-[#373A35] border-[#DFDDD4] hover:bg-white'
                  }`}
                >
                  <p className={`text-xs ${activeCaseStep === idx ? 'text-[#A9B8A6]' : 'text-[#85877F]'}`}>
                    STEP 0{idx + 1} · {step.role}
                  </p>
                  <p className="text-sm font-semibold mt-1">{step.actor}</p>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 bg-white border border-[#DFDDD4] p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="inline-block text-xs px-2.5 py-1 bg-[#EFEEE8] text-[#536B57]">
                  {caseSteps[activeCaseStep].role}
                </span>
                <h3 className="text-xl font-semibold text-[#373A35]">
                  {caseSteps[activeCaseStep].action}
                </h3>
                <p className="text-sm text-[#85877F] leading-relaxed">
                  {caseSteps[activeCaseStep].detail}
                </p>
              </div>

              <div className="pt-4 border-t border-[#DFDDD4] flex items-center justify-between text-xs text-[#536B57]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>以上全流程均可在下方进入系统真实操作与验证</span>
                </span>
                <a href="#enter-platform" className="underline font-medium">
                  立即体验 →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 7: ENTER THE PLATFORM */}
      <section id="enter-platform" className="py-20 px-5 sm:px-8">
        <div className="max-w-[1360px] mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="font-serif-en text-xs uppercase tracking-[0.26em] text-[#536B57]">
              07 · ENTER THE PLATFORM
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              选择您的身份空间，进入交互体验
            </h2>
            <p className="text-sm text-[#85877F]">
              五种身份共享同一套 LocalStorage 实时数据层，刷新页面后数据保持；您可在顶部随时切换身份验证跨端业务闭环。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                role: 'senior' as UserRole,
                badge: 'SPACE 01',
                title: '长者个人空间 · Senior',
                highlights: ['大字模式与行动受限简化交互', '自主预约课程或谢绝陪伴', '发起生活愿望、查看进度与回复家人'],
                icon: Home,
              },
              {
                role: 'social_worker' as UserRole,
                badge: 'SPACE 02',
                title: '社工工作空间 · Social Worker',
                highlights: ['长者个性化档案与需求流转', '愿望替代计划共创与派发护理', '嵌入式 AI 01 / AI 02 人工确认工作流'],
                icon: UserCheck,
              },
              {
                role: 'care_staff' as UserRole,
                badge: 'SPACE 03',
                title: '护理协作空间 · Care Staff',
                highlights: ['今日照护协助与活动护送队列', '一键接收/完成并提交体验反馈', '一线新兴趣观察转交社工（FLOW 04）'],
                icon: Activity,
              },
              {
                role: 'family' as UserRole,
                badge: 'SPACE 04',
                title: '家庭连接空间 · Family',
                highlights: ['严格遵循长者隐私授权边界', '发送文字/语音留言并查看长者回复', '视频连线预约与家庭共享相册'],
                icon: HeartHandshake,
              },
              {
                role: 'management' as UserRole,
                badge: 'SPACE 05',
                title: '机构运营管理 · Management',
                highlights: ['服务响应质量与人员负荷图表', 'AI 03 运营盲区分析建议', '模拟月度运营报告（Demo Data）'],
                icon: BarChart3,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.role}
                  className="bg-white border border-[#DFDDD4] p-6 flex flex-col justify-between gap-6 hover:border-[#536B57] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-serif-en text-xs tracking-widest text-[#C58C70]">{card.badge}</span>
                      <Icon className="w-5 h-5 text-[#536B57]" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#373A35]">{card.title}</h3>
                    <ul className="mt-3 space-y-1.5 text-xs text-[#85877F]">
                      {card.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5">
                          <span className="text-[#536B57]">•</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => enterRole(card.role)}
                    className="w-full py-2.5 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-xs font-medium transition-colors"
                  >
                    进入 {ROLE_META[card.role].label} →
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-5 text-xs text-[#85877F] leading-relaxed text-center max-w-4xl mx-auto">
            <strong>概念原型说明：</strong>「乐龄学堂 Lively Age」为面向养老机构的智慧康养服务与运营协同独立概念设计作品；系统内所有机构数据均为演示数据（Demo Data），不代表真实运营成果。
          </div>
        </div>
      </section>
    </div>
  );
};
