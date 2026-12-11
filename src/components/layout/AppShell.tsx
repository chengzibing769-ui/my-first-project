import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  HeartHandshake,
  Home,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types/domain';
import { ToastStack } from '../ui/Primitives';

export const ROLE_META: Record<
  UserRole,
  { label: string; enLabel: string; path: string; desc: string; icon: React.FC<{ className?: string }> }
> = {
  senior: {
    label: '长者个人空间',
    enLabel: 'SENIOR',
    path: '/space/senior',
    desc: '个人生活安排、兴趣预约、愿望表达与家庭连接',
    icon: Home,
  },
  social_worker: {
    label: '社工工作空间',
    enLabel: 'SOCIAL WORKER',
    path: '/space/social-worker',
    desc: '需求评估、个性化计划制定、愿望跟进与 AI 辅助',
    icon: UserCheck,
  },
  care_staff: {
    label: '护理协作空间',
    enLabel: 'CARE STAFF',
    path: '/space/care-staff',
    desc: '今日照护协助、活动护送、状态反馈与需求转交',
    icon: Activity,
  },
  family: {
    label: '家庭连接空间',
    enLabel: 'FAMILY',
    path: '/space/family',
    desc: '授权动态查看、音视频留言、相册与隐私边界',
    icon: HeartHandshake,
  },
  management: {
    label: '机构运营管理',
    enLabel: 'MANAGEMENT',
    path: '/space/management',
    desc: '服务响应质量、资源负荷、需求洞察与模拟月报',
    icon: BarChart3,
  },
};

export const AppShell: React.FC<{
  role: UserRole;
  children: React.ReactNode;
}> = ({ role, children }) => {
  const {
    state,
    toasts,
    dismissToast,
    setActiveRole,
    setActiveSeniorId,
    resetDemoData,
    simulateNetworkFailure,
    setSimulateNetworkFailure,
    isSyncing,
  } = useApp();
  const navigate = useNavigate();

  const handleRoleSwitch = (nextRole: UserRole) => {
    setActiveRole(nextRole);
    navigate(ROLE_META[nextRole].path);
  };

  const activeSenior = state.profiles.find((p) => p.id === state.activeSeniorId) ?? state.profiles[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#373A35]">
      {/* Top Global Role & Concept Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#DFDDD4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          {/* Top Brand + Utility Row */}
          <div className="py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#DFDDD4]/70">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="flex items-center gap-1.5 text-xs text-[#85877F] hover:text-[#536B57] transition-colors pr-3 border-r border-[#DFDDD4] shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>产品官网</span>
              </Link>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-semibold tracking-tight text-[#373A35] text-sm">乐龄学堂</span>
                <span className="font-serif-en text-sm italic text-[#536B57]">Lively Age</span>
                <span className="inline-flex items-center px-2 py-0.5 text-[11px] bg-[#EFEEE8] text-[#85877F] border border-[#DFDDD4] whitespace-nowrap">
                  独立概念原型 · Demo Data
                </span>
              </div>
            </div>

            {/* Utility Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {(role === 'senior' || role === 'family') && (
                <div className="flex items-center gap-1.5 text-xs bg-[#EFEEE8] border border-[#DFDDD4] px-2.5 py-1">
                  <Users className="w-3.5 h-3.5 text-[#536B57]" />
                  <span className="text-[#85877F]">当前长者：</span>
                  <select
                    value={activeSenior.id}
                    onChange={(e) => setActiveSeniorId(e.target.value)}
                    className="bg-transparent font-medium text-[#373A35] focus:outline-none cursor-pointer"
                    aria-label="切换演示长者"
                  >
                    {state.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}（{p.room}）
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                onClick={() => setSimulateNetworkFailure(!simulateNetworkFailure)}
                title="用于验证异常状态下的失败反馈提示"
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] border transition-colors ${
                  simulateNetworkFailure
                    ? 'bg-[#FAF3EF] text-[#9A5E42] border-[#C58C70]'
                    : 'bg-[#F7F6F2] text-[#85877F] border-[#DFDDD4] hover:text-[#373A35]'
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                <span>{simulateNetworkFailure ? '异常模拟中' : '测试失败反馈'}</span>
              </button>

              <button
                onClick={resetDemoData}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] text-[#85877F] hover:text-[#373A35] border border-[#DFDDD4] bg-[#F7F6F2] transition-colors"
                title="恢复初始演示数据"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重置数据</span>
              </button>
            </div>
          </div>

          {/* 5-Role Quick Switcher Row (zero clipping across viewports) */}
          <nav aria-label="切换用户空间" className="py-2 flex flex-wrap items-center gap-1.5">
            {(Object.keys(ROLE_META) as UserRole[]).map((r) => {
              const meta = ROLE_META[r];
              const Icon = meta.icon;
              const isActive = role === r;
              return (
                <button
                  key={r}
                  onClick={() => handleRoleSwitch(r)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors border ${
                    isActive
                      ? 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]'
                      : 'bg-transparent text-[#373A35] border-transparent hover:bg-[#EFEEE8] hover:border-[#DFDDD4]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Sync Indicator Strip */}
      {isSyncing && (
        <div className="h-0.5 bg-[#536B57] transition-all duration-300" aria-hidden="true" />
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#DFDDD4] bg-[#EFEEE8]/60 py-6 px-4 sm:px-6 mt-12">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-[#85877F]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#536B57] shrink-0" />
            <span>
              <strong>独立概念产品声明：</strong>「乐龄学堂 Lively Age」为面向养老机构的智慧康养服务与运营协同概念原型；页面运营指标均为演示数据（Demo Data）。
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#C58C70]" />
              本地持久化已开启（LocalStorage）
            </span>
            <button onClick={resetDemoData} className="underline hover:text-[#373A35] xl:hidden">
              重置演示数据
            </button>
          </div>
        </div>
      </footer>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
