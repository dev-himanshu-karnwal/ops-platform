import type { Admin } from '@ops/contracts';
import { timeAgo } from '@/lib/format';
import { Badge, Button, Table } from '../ui';

export function AdminTable({
  admins,
  onDisable,
  onEnable,
}: {
  admins: Admin[];
  onDisable: (admin: Admin) => void;
  onEnable: (admin: Admin) => void;
}) {
  const action = (admin: Admin) => {
    if (admin.isMe)
      return <span className="text-xs text-ink3">This is you</span>;
    return admin.isActive ? (
      <Button variant="danger" onClick={() => onDisable(admin)}>
        Disable
      </Button>
    ) : (
      <Button onClick={() => onEnable(admin)}>Enable</Button>
    );
  };
  return (
    <Table head={['Name', 'Status', 'Last login', '']}>
      {admins.map((admin) => (
        <tr key={admin.id}>
          <td>
            <span className="font-medium whitespace-nowrap">{admin.name}</span>
            <span className="block text-xs text-ink3">{admin.email}</span>
          </td>
          <td>
            <Badge status={admin.isActive ? 'active' : 'disabled'} />
          </td>
          <td className="whitespace-nowrap text-ink2">
            {admin.lastLoginAt
              ? timeAgo(Date.parse(admin.lastLoginAt))
              : 'Never'}
          </td>
          <td className="text-right">{action(admin)}</td>
        </tr>
      ))}
    </Table>
  );
}
