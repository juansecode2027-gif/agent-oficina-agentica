import React, { useState } from 'react';
import { Search, Filter, Plus, MoreHorizontal, ArrowUpDown } from 'lucide-react';
import { cn } from '../lib/utils';

export const ProductPage: React.FC = () => {
  const [filter, setFilter] = useState('');

  const products = [
    {
      id: 'PROD-001',
      name: 'Agentic Workflow Orchestrator',
      category: 'Software Engine',
      price: '$4,900.00',
      stock: 48,
      status: 'In Stock',
      updated: '2 hours ago',
    },
    {
      id: 'PROD-002',
      name: 'LLM Multi-Tenant Routing Gateway',
      category: 'Infrastructure',
      price: '$1,200.00',
      stock: 120,
      status: 'In Stock',
      updated: 'Yesterday',
    },
    {
      id: 'PROD-003',
      name: 'Realtime 3D Digital Twin Viewer',
      category: 'UI Suite',
      price: '$850.00',
      stock: 12,
      status: 'Low Stock',
      updated: '3 days ago',
    },
    {
      id: 'PROD-004',
      name: 'Autonomous Code Review Harness',
      category: 'Developer Tools',
      price: '$350.00',
      stock: 0,
      status: 'Out of Stock',
      updated: '1 week ago',
    },
    {
      id: 'PROD-005',
      name: 'Decision Inbox Stream Server',
      category: 'Operations',
      price: '$1,800.00',
      stock: 65,
      status: 'In Stock',
      updated: '2 weeks ago',
    },
  ];

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(filter.toLowerCase()) ||
      p.category.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text">Product Catalog</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Manage product inventory, pricing, and availability states.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs w-72">
          <Search className="w-3.5 h-3.5 text-text-faint" />
          <input
            type="text"
            placeholder="Filter products..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="flex-1 bg-transparent text-text placeholder:text-text-faint focus:outline-none"
          />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs text-text-muted hover:text-text hover:bg-surface-2 transition">
          <Filter className="w-3.5 h-3.5 text-text-faint" />
          <span>Filters</span>
        </button>
      </div>

      <div className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">
                  <div className="flex items-center gap-1 cursor-pointer">
                    <span>Price</span>
                    <ArrowUpDown className="w-3 h-3 text-text-faint" />
                  </div>
                </th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-surface-2/60 transition text-text"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-text">{item.name}</div>
                    <div className="text-[10px] text-text-faint font-mono">
                      {item.id}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{item.category}</td>
                  <td className="px-4 py-3 font-semibold font-mono text-text">
                    {item.price}
                  </td>
                  <td className="px-4 py-3 font-mono">{item.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-semibold border',
                        item.status === 'In Stock'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60'
                          : item.status === 'Low Stock'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800/60'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300 dark:border-rose-800/60'
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{item.updated}</td>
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
