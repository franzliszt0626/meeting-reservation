import { useEffect, useState } from 'react';
import { Button, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { type VerifyRecord } from '@/types';
import { recordService } from '@/api';
import { PageHead } from '@/components/PageHead';
import { ApplyStatusTag } from '@/components/StatusTag';

export function AdminVerifyHistoryPage() {
  const [rows, setRows] = useState<VerifyRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setRows(await recordService.listVerifies());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const columns: ColumnsType<VerifyRecord> = [
    { title: '会议室', dataIndex: 'roomName', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    { title: '申请人', dataIndex: 'bookerName' },
    { title: '审核结果', dataIndex: 'result', render: (s) => <ApplyStatusTag status={s} /> },
    { title: '审核意见', dataIndex: 'description', ellipsis: true },
    { title: '审核人', dataIndex: 'approverName' },
    { title: '审核时间', dataIndex: 'createTime', render: (v) => dayjs(v).format('MM-DD HH:mm') },
  ];

  return (
    <>
      <PageHead title="审核历史" desc="历次审核的结果与意见记录，便于追溯与统计分析。" />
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
          locale={{ emptyText: '暂无审核记录' }}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
        />
      </div>
    </>
  );
}
