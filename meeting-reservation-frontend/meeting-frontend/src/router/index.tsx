import { createBrowserRouter } from 'react-router-dom';
import { Role } from '@/types';
import { AppShell } from '@/components/AppShell';
import { LoginPage } from '@/pages/Login/LoginPage';
import { StudentRoomsPage } from '@/pages/student/StudentRoomsPage';
import { StudentApplyPage } from '@/pages/student/StudentApplyPage';
import { AdminRoomManagePage } from '@/pages/admin/AdminRoomManagePage';
import { AdminReviewPage } from '@/pages/admin/AdminReviewPage';
import { AdminBookRecordPage } from '@/pages/admin/AdminBookRecordPage';
import { AdminVerifyHistoryPage } from '@/pages/admin/AdminVerifyHistoryPage';
import { RedirectHome, RequireRole } from './guards';

export const router = createBrowserRouter([
  { path: '/', element: <RedirectHome /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/app',
    element: <AppShell />,
    children: [
      // 学生
      {
        path: 'rooms',
        element: (
          <RequireRole role={Role.STUDENT}>
            <StudentRoomsPage />
          </RequireRole>
        ),
      },
      {
        path: 'my-applies',
        element: (
          <RequireRole role={Role.STUDENT}>
            <StudentApplyPage />
          </RequireRole>
        ),
      },
      // 教务
      {
        path: 'manage-rooms',
        element: (
          <RequireRole role={Role.ADMIN}>
            <AdminRoomManagePage />
          </RequireRole>
        ),
      },
      {
        path: 'review',
        element: (
          <RequireRole role={Role.ADMIN}>
            <AdminReviewPage />
          </RequireRole>
        ),
      },
      {
        path: 'books',
        element: (
          <RequireRole role={Role.ADMIN}>
            <AdminBookRecordPage />
          </RequireRole>
        ),
      },
      {
        path: 'verifies',
        element: (
          <RequireRole role={Role.ADMIN}>
            <AdminVerifyHistoryPage />
          </RequireRole>
        ),
      },
    ],
  },
  { path: '*', element: <RedirectHome /> },
]);
