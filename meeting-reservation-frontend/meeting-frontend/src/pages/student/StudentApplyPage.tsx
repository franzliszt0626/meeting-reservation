import { useEffect, useState } from 'react';
import { Button, Popconfirm, Select, Table, Tooltip, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import {
  ApplyStatus,
  ApplyStatusLabel,
  type ApplyRecord,
  type SessionUser,
} from '@/types';
import { applyService } from '@/api';
import { Session } from '@/store/session';
import { PageHead } from '@/components/PageHead';
import { ApplyStatusTag } from '@/components/StatusTag';

export function StudentApplyPage() {
  const user = Session.get() as SessionUser;
  const [rows, setRows] = useState<ApplyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<ApplyStatus | undefined>();

  const load = async () => {
    setLoading(true);
    try {
      setRows(await applyService.listByBooker(user.userId));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = async (id: number) => {
    try {
      await applyService.cancel(id);
      message.success('已撤销该申请');
      void load();
    } catch (e) {
      message.error((e as Error).message);
    }
  };

  const filtered = status === undefined ? rows : rows.filter((r) => r.status === status);

  const columns: ColumnsType<ApplyRecord> = [
    { title: '会议室', dataIndex: 'roomName', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    {
      title: '使用时间段',
      key: 'time',
      render: (_, r) =>
        `${dayjs(r.startTime).format('MM-DD HH:mm')} ~ ${dayjs(r.endTime).format('HH:mm')}`,
    },
    { title: '事由', dataIndex: 'bookReason', ellipsis: true },
    { title: '审核状态', dataIndex: 'status', render: (s: ApplyStatus) => <ApplyStatusTag status={s} /> },
    {
      title: '审核意见',
      key: 'note',
      render: (_, r) =>
        r.status === ApplyStatus.PENDING ? (
          <span style={{ color: '#9a9da6' }}>等待教务处理</span>
        ) : (
          <span style={{ color: '#71747e' }}>{r.verifyNote || '—'}</span>
        ),
    },
    { title: '提交时间', dataIndex: 'createTime', render: (v) => dayjs(v).format('MM-DD HH:mm') },
    {
      title: '',
      key: 'op',
      align: 'right',
      render: (_, r) =>
        r.status === ApplyStatus.PENDING ? (
          <Popconfirm title="确认撤销该申请？" onConfirm={() => cancel(r.id)} okText="撤销" cancelText="取消">
            <Button type="text" danger>
              撤销
            </Button>
          </Popconfirm>
        ) : (
          <Tooltip title="已审核的申请不可撤销">
            <Button type="text" disabled>
              撤销
            </Button>
          </Tooltip>
        ),
    },
  ];

  return (
    <>
      <PageHead title="我的申请" desc="跟踪每条预约的审核进度。通过即视为预定成功。" />
      <div className="surface-card">
        <div className="toolbar">
          <Select
            allowClear
            placeholder="按状态筛选"
            style={{ width: 180 }}
            value={status}
            onChange={(v) => setStatus(v)}
            options={Object.values(ApplyStatus)
              .filter((v) => typeof v === 'number')
              .map((v) => ({ value: v, label: ApplyStatusLabel[v as ApplyStatus] }))}
          />
          <div className="spacer" />
          <Button onClick={load}>刷新</Button>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filtered}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
        />
      </div>
    </>
  );
}
