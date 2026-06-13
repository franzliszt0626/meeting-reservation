import { Navigate } from 'react-router-dom';
import { Session } from '@/store/session';
import { Role } from '@/types';

// 未登录 → 回登录页；角色不符 → 回各自首页。
export function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const user = Session.get();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === Role.ADMIN ? '/app/manage-rooms' : '/app/rooms'} replace />;
  }
  return <>{children}</>;
}

export function RedirectHome() {
  const user = Session.get();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === Role.ADMIN ? '/app/manage-rooms' : '/app/rooms'} replace />;
}
