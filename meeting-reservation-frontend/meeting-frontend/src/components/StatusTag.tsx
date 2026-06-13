import { Tag } from 'antd';
import {
  ApplyStatus,
  ApplyStatusLabel,
  RoomStatus,
  RoomStatusLabel,
} from '@/types';

const applyColor: Record<ApplyStatus, string> = {
  [ApplyStatus.PENDING]: 'gold',
  [ApplyStatus.APPROVED]: 'green',
  [ApplyStatus.REJECTED]: 'red',
};

const roomColor: Record<RoomStatus, string> = {
  [RoomStatus.AVAILABLE]: 'green',
  [RoomStatus.BOOKED]: 'blue',
  [RoomStatus.DISABLED]: 'default',
};

export function ApplyStatusTag({ status }: { status: ApplyStatus }) {
  return (
    <Tag color={applyColor[status]} bordered={false} style={{ fontWeight: 500 }}>
      {ApplyStatusLabel[status]}
    </Tag>
  );
}

export function RoomStatusTag({ status }: { status: RoomStatus }) {
  return (
    <Tag color={roomColor[status]} bordered={false} style={{ fontWeight: 500 }}>
      {RoomStatusLabel[status]}
    </Tag>
  );
}
