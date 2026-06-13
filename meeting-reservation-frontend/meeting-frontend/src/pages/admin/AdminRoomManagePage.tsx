import { useEffect, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Table,
  message,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import {
  RoomStatus,
  RoomStatusLabel,
  type MeetingRoom,
  type RoomInput,
} from '@/types';
import { roomService } from '@/api';
import { PageHead } from '@/components/PageHead';
import { RoomStatusTag } from '@/components/StatusTag';

interface FormShape {
  name: string;
  location: string;
  capacity: number;
  status: RoomStatus;
  window: [Dayjs, Dayjs];
}

export function AdminRoomManagePage() {
  const [rows, setRows] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<MeetingRoom | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<FormShape>();

  const load = async () => {
    setLoading(true);
    try {
      setRows(await roomService.list());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ status: RoomStatus.AVAILABLE, capacity: 20 });
    setOpen(true);
  };

  const openEdit = (room: MeetingRoom) => {
    setEditing(room);
    form.setFieldsValue({
      name: room.name,
      location: room.location,
      capacity: room.capacity,
      status: room.status,
      window: [dayjs(room.startAvailableTime), dayjs(room.endAvailableTime)],
    });
    setOpen(true);
  };

  const save = async () => {
    const v = await form.validateFields();
    const payload: RoomInput = {
      name: v.name,
      location: v.location,
      capacity: v.capacity,
      status: v.status,
      startAvailableTime: v.window[0].format('YYYY-MM-DD HH:mm:ss'),
      endAvailableTime: v.window[1].format('YYYY-MM-DD HH:mm:ss'),
    };
    setSaving(true);
    try {
      if (editing) {
        await roomService.update(editing.id, payload);
        message.success('已保存修改');
      } else {
        await roomService.create(payload);
        message.success('已新增会议室');
      }
      setOpen(false);
      void load();
    } catch (e) {
      message.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await roomService.remove(id);
      message.success('已删除');
      void load();
    } catch (e) {
      message.error((e as Error).message);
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
        <>
          <Button type="text" onClick={() => openEdit(r)}>
            编辑
          </Button>
          <Popconfirm title="确认删除该会议室？" onConfirm={() => remove(r.id)} okText="删除" cancelText="取消">
            <Button type="text" danger>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <>
      <PageHead title="会议室管理" desc="维护会议室的基本信息、开放时段与可用状态。" />
      <div className="surface-card">
        <div className="toolbar">
          <div className="spacer" />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增会议室
          </Button>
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
        title={editing ? '编辑会议室' : '新增会议室'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={save}
        confirmLoading={saving}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" requiredMark={false} style={{ marginTop: 8 }}>
          <Form.Item label="名称" name="name" rules={[{ required: true, message: '请输入会议室名称' }]}>
            <Input placeholder="如：中会议室 A301" />
          </Form.Item>
          <Form.Item label="位置" name="location" rules={[{ required: true, message: '请输入位置' }]}>
            <Input placeholder="如：新管理大楼 3F" />
          </Form.Item>
          <Form.Item label="容量（人）" name="capacity" rules={[{ required: true, message: '请输入容量' }]}>
            <InputNumber min={1} max={1000} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="开放时段" name="window" rules={[{ required: true, message: '请选择开放时段' }]}>
            <DatePicker.RangePicker
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item label="状态" name="status" rules={[{ required: true }]}>
            <Select
              options={Object.values(RoomStatus)
                .filter((v) => typeof v === 'number')
                .map((v) => ({ value: v, label: RoomStatusLabel[v as RoomStatus] }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
