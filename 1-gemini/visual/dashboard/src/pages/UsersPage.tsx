import React, { useState } from 'react';
import { Search, UserPlus, MoreHorizontal, ShieldCheck, Mail } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

export const UsersPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const [filter, setFilter] = useState('');

  const users = [
    {
      id: 'USR-01',
      name: 'Juanse Correa',
      email: 'juansebascorrea2011@gmail.com',
      role: 'Super Admin',
      status: 'Active',
      lastSeen: 'Now',
      avatar: 'JC',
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
          <h1 className="text-xl font-bold text-neutral-100">Users</h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage organization members, assign roles, and audit logins.
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite Member</span>
        </button>
      </div>

      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs w-72">
        <Search className="w-3.5 h-3.5 text-neutral-500" />
        <input
          type="text"
          placeholder="Filter members..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 bg-transparent text-neutral-200 placeholder:text-neutral-500 focus:outline-none"
        />
      </div>

      <div className="rounded-xl bg-neutral-900/50 border border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-900/80 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Last Active</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-neutral-800/30 transition text-neutral-200"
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
                        <div className="font-medium text-neutral-100 flex items-center gap-1.5">
                          <span>{user.name}</span>
                          {user.role === 'Super Admin' && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-500 truncate flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-300">
                    {user.role}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-semibold',
                        user.status === 'Active'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                          : user.status === 'Offline'
                          ? 'bg-neutral-800 text-neutral-400 border border-neutral-700'
                          : 'bg-blue-950 text-blue-400 border border-blue-800/50'
                      )}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-500">{user.lastSeen}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-800 transition">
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

