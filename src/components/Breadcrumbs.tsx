import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[]; dark?: boolean }> = ({ items, dark = false }) => {
  const { navigate } = useApp();

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className={`flex flex-wrap items-center gap-1.5 text-xs ${dark ? 'text-[#D6CEC2]/80' : 'text-[#292929]/75'}`}>
        <li>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className={`transition-colors ${dark ? 'hover:text-[#F8F6F2]' : 'hover:text-[#171717]'}`}
          >
            Home
          </a>
        </li>
        {items.map((item, idx) => (
          <React.Fragment key={item.label}>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </li>
            <li>
              {item.path && idx < items.length - 1 ? (
                <a
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path!);
                  }}
                  className={`transition-colors ${dark ? 'hover:text-[#F8F6F2]' : 'hover:text-[#171717]'}`}
                >
                  {item.label}
                </a>
              ) : (
                <span className={dark ? 'text-[#F8F6F2] font-medium' : 'text-[#171717] font-medium'}>
                  {item.label}
                </span>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};
