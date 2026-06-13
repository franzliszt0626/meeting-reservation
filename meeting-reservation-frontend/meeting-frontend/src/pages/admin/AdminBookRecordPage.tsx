import { useEffect, useState } from 'react';
import { Button, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import type { BookRecord } from '@/types';
import { recordService } from '@/api';
import { PageHead } from '@/components/PageHead';

export function AdminBookRecordPage() {
  const [rows, setRows] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setRows(await recordService.listBooks());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const columns: ColumnsType<BookRecord> = [
    { title: '会议室', dataIndex: 'roomName', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    { title: '预定人', dataIndex: 'bookerName' },
    { title: '学号', dataIndex: 'bookerId' },
    {
      title: '使用时间段',
      key: 'time',
      render: (_, r) =>
        `${dayjs(r.startTime).format('YYYY-MM-DD HH:mm')} ~ ${dayjs(r.endTime).format('HH:mm')}`,
    },
    { title: '事由', dataIndex: 'bookReason', ellipsis: true },
    { title: '生成时间', dataIndex: 'createTime', render: (v) => dayjs(v).format('MM-DD HH:mm') },
  ];

  return (
    <>
      <PageHead title="预定记录" desc="审核通过后自动生成的正式预定，可用于资源调度与统计。" />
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
          locale={{ emptyText: '暂无预定记录' }}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
        />
      </div>
    </>
  );
}
