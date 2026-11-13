import React, { useState } from 'react';
import { Search, UserPlus, MoreHorizontal, ShieldCheck, Mail } from 'lucide-react';
import { cn } from '../lib/utils';

export const UsersPage: React.FC = () => {
  const [filter, setFilter] = useState('');

  const users = [
    {
      id: 'USR-01',
      name: 'Alex Morgan',
      email: 'alex.morgan@ejemplo.com',
      role: 'Super Admin',
      status: 'Active',
      lastSeen: 'Now',
      avatar: 'AM',
      avatarBg: 'bg-emerald-600',
    },
    {
      id: 'USR-02',
      name: 'Olivia Martin',
      email: 'olivia.martin@email.com',
      role: 'Product Lead',
      status: 'Active',
      lastSeen: '10m ago',
      avatar: 'OM',
      avatarBg: 'bg-blue-600',
    },
    {
      id: 'USR-03',
      name: 'Jackson Lee',
      email: 'jackson.lee@email.com',
      role: 'Fullstack Engineer',
      status: 'Active',
      lastSeen: '1h ago',
      avatar: 'JL',
      avatarBg: 'bg-amber-600',
    },
    {
      id: 'USR-04',
      name: 'Isabella Nguyen',
      email: 'isabella.nguyen@email.com',
      role: 'AI Researcher',
      status: 'Offline',
      lastSeen: '2d ago',
      avatar: 'IN',
      avatarBg: 'bg-purple-600',
    },
    {
      id: 'USR-05',
      name: 'William Kim',
      email: 'will@email.com',
      role: 'DevOps / Infra',
      status: 'Invited',
      lastSeen: 'Pending',
      avatar: 'WK',
      avatarBg: 'bg-rose-600',
    },
  ];

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(filter.toLowerCase()) ||
      u.email.toLowerCase().includes(filter.toLowerCase()) ||
      u.role.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text">Users</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Manage organization members, assign roles, and audit logins.
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite Member</span>
        </button>
      </div>

      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs w-72">
        <Search className="w-3.5 h-3.5 text-text-faint" />
        <input
          type="text"
          placeholder="Filter members..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 bg-transparent text-text placeholder:text-text-faint focus:outline-none"
        />
      </div>

      <div className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Last Active</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-surface-2/60 transition text-text"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-[11px] shrink-0',
                          user.avatarBg
                        )}
                      >
                        {user.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-text flex items-center gap-1.5">
                          <span>{user.name}</span>
                          {user.role === 'Super Admin' && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                          )}
                        </div>
                        <div className="text-[11px] text-text-muted truncate flex items-center gap-1">
                          <Mail className="w-3 h-3 text-text-faint" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-text-muted">
                    {user.role}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-semibold border',
                        user.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60'
                          : user.status === 'Offline'
                          ? 'bg-surface-2 text-text-muted border-border'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300 dark:border-blue-800/60'
                      )}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{user.lastSeen}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="p-1 rounded text-text-muted hover:text-text hover:bg-surface-2 transition">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
