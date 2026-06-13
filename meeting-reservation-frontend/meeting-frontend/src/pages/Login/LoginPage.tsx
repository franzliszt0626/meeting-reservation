import { useMemo, useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { LockOutlined, UserOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Role } from '@/types';
import { authService } from '@/api';
import { Session } from '@/store/session';

export function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>(Role.STUDENT);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // 标志元素：10×14 的"房间×时段"网格，随机点亮少数格子模拟已预定。
  const cells = useMemo(() => {
    const total = 10 * 14;
    return Array.from({ length: total }, () => Math.random() < 0.12);
  }, []);

  const onSubmit = async (values: { userId: string; password: string }) => {
    setLoading(true);
    try {
      const user = await authService.login({ ...values, role });
      Session.set(user);
      message.success(`欢迎回来，${user.name}`);
      navigate(role === Role.ADMIN ? '/app/manage-rooms' : '/app/rooms', { replace: true });
    } catch (e) {
      message.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <section className="login__brand">
        <div className="login__aurora" />
        <div className="login__grid">
          {cells.map((on, i) => (
            <i key={i} className={on ? 'on' : ''} style={{ animationDelay: `${(i % 9) * 0.4}s` }} />
          ))}
        </div>

        <div className="login__brandTop">
          <span className="login__logo">
            <span className="login__mark">
              <FileTextOutlined />
            </span>
            管理学院 · 会议资源平台
          </span>
        </div>

        <div className="login__brandBottom">
          <h1 className="login__headline">
            把会议室
            <br />
            交给规则，而非抢占。
          </h1>
          <p className="login__sub">
            统一登记、在线预约、流程化审核。让每一间会议室的每一个时段，都清晰可见、有据可查。
          </p>
          <div className="login__meta" style={{ marginTop: 34 }}>
            <span>
              <b>6</b>
              在用会议室
            </span>
            <span>
              <b>2</b>
              协作角色
            </span>
            <span>
              <b>1</b>
              审核闭环
            </span>
          </div>
        </div>
      </section>

      <section className="login__form">
        <div className="login__panel">
          <h2 className="login__title">登录</h2>
          <p className="login__hint">选择身份后，使用学校账号进入工作台。</p>

          <div className="role-seg" role="tablist">
            <button
              type="button"
              className={role === Role.STUDENT ? 'active' : ''}
              onClick={() => setRole(Role.STUDENT)}
            >
              学生
            </button>
            <button
              type="button"
              className={role === Role.ADMIN ? 'active' : ''}
              onClick={() => setRole(Role.ADMIN)}
            >
              教务老师
            </button>
          </div>

          <Form form={form} layout="vertical" onFinish={onSubmit} requiredMark={false}>
            <Form.Item
              name="userId"
              label={role === Role.ADMIN ? '工号' : '学号'}
              rules={[{ required: true, message: `请输入${role === Role.ADMIN ? '工号' : '学号'}` }]}
            >
              <Input
                size="large"
                prefix={<UserOutlined style={{ color: '#9a9da6' }} />}
                placeholder={role === Role.ADMIN ? '请输入工号' : '请输入学号'}
                autoComplete="username"
              />
            </Form.Item>
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined style={{ color: '#9a9da6' }} />}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading}>
              进入工作台
            </Button>
          </Form>

          <p className="login__demo">
            Copyright © 2026合肥工业大学
            安徽省合肥市屯溪路193号
          </p>
        </div>
      </section>
    </div>
  );
}
