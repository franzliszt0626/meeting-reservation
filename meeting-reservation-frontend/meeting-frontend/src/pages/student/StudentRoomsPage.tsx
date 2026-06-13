import { useEffect, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Table,
  message,
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import {
  RoomStatus,
  RoomStatusLabel,
  type MeetingRoom,
  type SessionUser,
} from '@/types';
import { applyService, roomService } from '@/api';
import { Session } from '@/store/session';
import { PageHead } from '@/components/PageHead';
import { RoomStatusTag } from '@/components/StatusTag';

export function StudentRoomsPage() {
  const user = Session.get() as SessionUser;
  const [rows, setRows] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [target, setTarget] = useState<MeetingRoom | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      setRows(await roomService.list({ keyword: keyword || undefined }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openBooking = (room: MeetingRoom) => {
    setTarget(room);
    form.resetFields();
  };

  const submit = async () => {
    const v = await form.validateFields();
    const [start, end] = v.range as [Dayjs, Dayjs];
    if (!target) return;
    setSubmitting(true);
    try {
      await applyService.submit({
        roomId: target.id,
        roomName: target.name,
        bookerId: user.userId,
        bookerName: user.name,
        bookerPhone: v.phone,
        bookReason: v.reason,
        startTime: start.format('YYYY-MM-DD HH:mm:ss'),
        endTime: end.format('YYYY-MM-DD HH:mm:ss'),
      });
      message.success('申请已提交，请在「我的申请」查看进度');
      setTarget(null);
    } catch (e) {
      message.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnsType<MeetingRoom> = [
    { title: '会议室', dataIndex: 'name', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    { title: '位置', dataIndex: 'location' },
    { title: '容量', dataIndex: 'capacity', render: (v) => `${v} 人` },
    {
      title: '开放时段',
      key: 'window',
      render: (_, r) =>
        `${dayjs(r.startAvailableTime).format('MM-DD HH:mm')} ~ ${dayjs(r.endAvailableTime).format('MM-DD HH:mm')}`,
    },
    { title: '状态', dataIndex: 'status', render: (s: RoomStatus) => <RoomStatusTag status={s} /> },
    {
      title: '',
      key: 'op',
      align: 'right',
      render: (_, r) => (
        <Button
          type="primary"
          ghost
          disabled={r.status === RoomStatus.DISABLED}
          onClick={() => openBooking(r)}
        >
          预约
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHead title="会议室" desc="选择合适的会议室与时间段，提交预约申请。" />
      <div className="surface-card">
        <div className="toolbar">
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: '#9a9da6' }} />}
            placeholder="搜索会议室名称或位置"
            style={{ width: 280 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={load}
          />
          <Button onClick={load}>搜索</Button>
          <div className="spacer" />
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
        />
      </div>

      <Modal
        title={target ? `预约 · ${target.name}` : '预约'}
        open={!!target}
        onCancel={() => setTarget(null)}
        onOk={submit}
        confirmLoading={submitting}
        okText="提交申请"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" requiredMark={false} style={{ marginTop: 8 }}>
          <Form.Item label="使用时间段" name="range" rules={[{ required: true, message: '请选择使用时间段' }]}>
            <DatePicker.RangePicker
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
              disabledDate={(d) => d.isBefore(dayjs().startOf('day'))}
            />
          </Form.Item>
          <Form.Item
            label="联系电话"
            name="phone"
            rules={[{ required: true, message: '请输入联系电话' }, { pattern: /^\d{6,15}$/, message: '请输入有效的电话号码' }]}
          >
            <Input placeholder="便于教务联系" />
          </Form.Item>
          <Form.Item
            label="预定事由"
            name="reason"
            rules={[{ required: true, message: '请填写预定事由' }]}
          >
            <Input.TextArea rows={3} placeholder="如：大创小组例会、论文中期讨论" />
          </Form.Item>
          {target && (
            <div style={{ fontSize: 13, color: '#71747e' }}>
              当前状态：{RoomStatusLabel[target.status]} · 容量 {target.capacity} 人
            </div>
          )}
        </Form>
      </Modal>
    </>
  );
}
