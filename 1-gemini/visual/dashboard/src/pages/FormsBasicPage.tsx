import React, { useState } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { Check, UploadCloud } from 'lucide-react';
import { cn } from '../lib/utils';

export const FormsBasicPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const [toggle, setToggle] = useState(true);
  const [sliderVal, setSliderVal] = useState(65);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-neutral-100">Basic Form Controls</h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Showcase of standard shadcn/ui inputs, switches, selects, and textareas.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 space-y-6">
        {/* Row 1: Text & Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-300">Full Name</label>
            <input
              type="text"
              defaultValue="Juanse Correa"
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-300">Email Address</label>
            <input
              type="email"
              defaultValue="juansebascorrea2011@gmail.com"
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Row 2: Select & Role */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-300">Department</label>
            <select className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500">
              <option>AI Engineering</option>
              <option>Operations & Delivery</option>
              <option>Core Architecture</option>
              <option>Frontend & UX</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-300">Workspace Role</label>
            <select className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500">
              <option>Administrator</option>
              <option>Lead Engineer</option>
              <option>Observer</option>
            </select>
          </div>
        </div>

        {/* Row 3: Range Slider & Toggle Switch */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-neutral-300">
              <span>Token Allocation Limit</span>
              <span className="font-mono text-blue-400">{sliderVal}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-900 border border-neutral-800">
            <div>
              <div className="text-xs font-medium text-neutral-200">
                Realtime Telemetry
              </div>
              <div className="text-[11px] text-neutral-500">
                Stream events directly to the dashboard
              </div>
            </div>
            <button
              onClick={() => setToggle(!toggle)}
              className={cn(
                'w-10 h-6 rounded-full transition p-1 flex items-center cursor-pointer',
                toggle ? 'bg-blue-600 justify-end' : 'bg-neutral-800 justify-start'
              )}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow-sm"></div>
            </button>
          </div>
        </div>

        {/* Row 4: Textarea */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-neutral-300">
            System Instructions / Prompt
          </label>
          <textarea
            rows={3}
            defaultValue="Ensure all agentic state machines adhere to 2-contrato/decisiones.md standards."
            className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
          ></textarea>
        </div>

        {/* Row 5: Dropzone upload */}
        <div className="border-2 border-dashed border-neutral-800 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-neutral-700 transition cursor-pointer">
          <UploadCloud className="w-8 h-8 text-neutral-500 mb-2" />
          <div className="text-xs font-medium text-neutral-300">
            Click to upload or drag & drop configuration files
          </div>
          <div className="text-[11px] text-neutral-500 mt-1">
            JSON, YAML, or Markdown (up to 10MB)
          </div>
        </div>

        {/* Submit button */}
        <div className="flex justify-end gap-3 pt-2">
          <button className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition cursor-pointer">
            Cancel
          </button>
          <button className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

