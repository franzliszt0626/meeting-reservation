import { useEffect, useState } from 'react';
import {
  Button,
  Descriptions,
  Form,
  Input,
  Modal,
  Radio,
  Table,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import {
  ApplyStatus,
  type ApplyRecord,
  type ReviewInput,
  type SessionUser,
} from '@/types';
import { applyService } from '@/api';
import { Session } from '@/store/session';
import { PageHead } from '@/components/PageHead';

export function AdminReviewPage() {
  const admin = Session.get() as SessionUser;
  const [rows, setRows] = useState<ApplyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState<ApplyRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<{ result: ApplyStatus.APPROVED | ApplyStatus.REJECTED; description: string }>();

  const load = async () => {
    setLoading(true);
    try {
      setRows(await applyService.listPending());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openReview = (apply: ApplyRecord) => {
    setCurrent(apply);
    form.resetFields();
    form.setFieldsValue({ result: ApplyStatus.APPROVED });
  };

  const submit = async () => {
    const v = await form.validateFields();
    if (!current) return;
    const input: ReviewInput = {
      result: v.result,
      description: v.description,
      approverName: admin.name,
      approverPhone: admin.phone ?? '',
    };
    setSaving(true);
    try {
      await applyService.review(current.id, input);
      message.success(v.result === ApplyStatus.APPROVED ? '已通过，预定记录已生成' : '已驳回');
      setCurrent(null);
      void load();
    } catch (e) {
      message.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<ApplyRecord> = [
    { title: '会议室', dataIndex: 'roomName', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    { title: '申请人', dataIndex: 'bookerName' },
    {
      title: '使用时间段',
      key: 'time',
      render: (_, r) =>
        `${dayjs(r.startTime).format('MM-DD HH:mm')} ~ ${dayjs(r.endTime).format('HH:mm')}`,
    },
    { title: '事由', dataIndex: 'bookReason', ellipsis: true },
    { title: '提交时间', dataIndex: 'createTime', render: (v) => dayjs(v).format('MM-DD HH:mm') },
    {
      title: '',
      key: 'op',
      align: 'right',
      render: (_, r) => (
        <Button type="primary" ghost onClick={() => openReview(r)}>
          审核
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHead title="预约审核" desc="逐条处理待审核申请。通过后自动生成预定记录并锁定时段。" />
      <div className="surface-card">
        <div className="toolbar">
          <div className="spacer" />
          <Button onClick={load}>刷新</Button>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          locale={{ emptyText: '暂无待审核申请' }}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
        />
      </div>

      <Modal
        title="审核申请"
        open={!!current}
        onCancel={() => setCurrent(null)}
        onOk={submit}
        confirmLoading={saving}
        okText="提交审核"
        cancelText="取消"
        destroyOnClose
      >
        {current && (
          <>
            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="会议室">{current.roomName}</Descriptions.Item>
              <Descriptions.Item label="申请人">
                {current.bookerName}（{current.bookerId}）· {current.bookerPhone}
              </Descriptions.Item>
              <Descriptions.Item label="时间段">
                {dayjs(current.startTime).format('YYYY-MM-DD HH:mm')} ~{' '}
                {dayjs(current.endTime).format('HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="事由">{current.bookReason}</Descriptions.Item>
            </Descriptions>
            <Form form={form} layout="vertical" requiredMark={false}>
              <Form.Item label="审核结果" name="result" rules={[{ required: true }]}>
                <Radio.Group>
                  <Radio.Button value={ApplyStatus.APPROVED}>通过</Radio.Button>
                  <Radio.Button value={ApplyStatus.REJECTED}>驳回</Radio.Button>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                label="审核意见"
                name="description"
                rules={[{ required: true, message: '请填写审核意见' }]}
              >
                <Input.TextArea rows={3} placeholder="通过的注意事项，或驳回的原因与改进建议" />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </>
  );
}
