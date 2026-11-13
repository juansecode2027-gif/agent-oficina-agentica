import React, { useState } from 'react';
import { Search, Filter, Plus, MoreHorizontal, ArrowUpDown } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

export const ProductPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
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
          <h1 className="text-xl font-bold text-neutral-100">Product Catalog</h1>
          <p className="text-xs text-neutral-400 mt-0.5">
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
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs w-72">
          <Search className="w-3.5 h-3.5 text-neutral-500" />
          <input
            type="text"
            placeholder="Filter products..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="flex-1 bg-transparent text-neutral-200 placeholder:text-neutral-500 focus:outline-none"
          />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 hover:bg-neutral-800 transition">
          <Filter className="w-3.5 h-3.5 text-neutral-400" />
          <span>Filters</span>
        </button>
      </div>

      <div className="rounded-xl bg-neutral-900/50 border border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-900/80 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">
                  <div className="flex items-center gap-1 cursor-pointer">
                    <span>Price</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-500" />
                  </div>
                </th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-neutral-800/30 transition text-neutral-200"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-neutral-100">{item.name}</div>
                    <div className="text-[10px] text-neutral-500 font-mono">
                      {item.id}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-400">{item.category}</td>
                  <td className="px-4 py-3 font-semibold font-mono text-neutral-100">
                    {item.price}
                  </td>
                  <td className="px-4 py-3 font-mono">{item.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-semibold',
                        item.status === 'In Stock'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                          : item.status === 'Low Stock'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800/50'
                          : 'bg-rose-950 text-rose-400 border border-rose-800/50'
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-500">{item.updated}</td>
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

