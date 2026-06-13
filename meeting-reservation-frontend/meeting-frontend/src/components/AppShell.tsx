import { useMemo } from 'react';
import { Menu } from 'antd';
import {
  AppstoreOutlined,
  AuditOutlined,
  CalendarOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LogoutOutlined,
  ProfileOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Role, RoleLabel, type SessionUser } from '@/types';
import { Session } from '@/store/session';
import { isMockMode } from '@/api';

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  title: string;
  sub: string;
}

const studentNav: NavItem[] = [
  { key: '/app/rooms', label: '会议室', icon: <AppstoreOutlined />, title: '会议室', sub: '浏览可用会议室并发起预约' },
  { key: '/app/my-applies', label: '我的申请', icon: <ProfileOutlined />, title: '我的申请', sub: '查看预约进度与审核意见' },
];

const adminNav: NavItem[] = [
  { key: '/app/manage-rooms', label: '会议室管理', icon: <AppstoreOutlined />, title: '会议室管理', sub: '维护会议室信息与可用状态' },
  { key: '/app/review', label: '预约审核', icon: <AuditOutlined />, title: '预约审核', sub: '处理待审核的预约申请' },
  { key: '/app/books', label: '预定记录', icon: <CalendarOutlined />, title: '预定记录', sub: '已生效的会议室预定' },
  { key: '/app/verifies', label: '审核历史', icon: <HistoryOutlined />, title: '审核历史', sub: '历次审核结果与意见' },
];

export function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = Session.get() as SessionUser;

  const nav = user.role === Role.ADMIN ? adminNav : studentNav;
  const current = useMemo(
    () => nav.find((n) => location.pathname.startsWith(n.key)) ?? nav[0],
    [location.pathname, nav],
  );

  const logout = () => {
    Session.clear();
    navigate('/login', { replace: true });
  };

  const menuItems = [
    ...nav.map((n) => ({ key: n.key, icon: n.icon, label: n.label })),
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__mark">
            <FileTextOutlined />
          </span>
          会议室预定
        </div>
        <div className="sidebar__role">{RoleLabel[user.role]}工作台</div>
        <Menu
          mode="inline"
          selectedKeys={[current.key]}
          items={menuItems}
          style={{ border: 'none', background: 'transparent' }}
          onClick={({ key }) => (key === 'logout' ? logout() : navigate(key))}
        />
        <div className="sidebar__foot">
          <div className="sidebar__avatar">{user.name.slice(0, 1)}</div>
          <div className="sidebar__who">
            <b>{user.name}</b>
            <span>
              {user.role === Role.ADMIN ? '工号' : '学号'} {user.userId}
            </span>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <div className="topbar__title">{current.title}</div>
            <div className="topbar__sub">{current.sub}</div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>

      {isMockMode && <div className="mock-pill">演示数据模式 · 未接后端</div>}
    </div>
  );
}
