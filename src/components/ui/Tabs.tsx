import { useState, createContext, useContext, type ReactNode } from 'react';
import { motion } from 'framer-motion';

/* ——— Tabs Context ——— */
interface TabsContextValue {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within a <Tabs> provider');
  }
  return context;
}

/* ——— Tabs Root ——— */
interface TabsProps {
  defaultTab: string;
  children: ReactNode;
  className?: string;
}

export function Tabs({ defaultTab, children, className = '' }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={`flex flex-col ${className}`}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

/* ——— Tab List ——— */
interface TabListProps {
  children: ReactNode;
  className?: string;
}

export function TabList({ children, className = '' }: TabListProps) {
  return (
    <div
      className={`
        flex border-b border-[var(--gh-border-muted)] bg-[var(--gh-canvas)]
        ${className}
      `}
      role="tablist"
    >
      {children}
    </div>
  );
}

/* ——— Tab Trigger ——— */
interface TabTriggerProps {
  value: string;
  children: ReactNode;
  icon?: ReactNode;
  count?: number;
  className?: string;
}

export function TabTrigger({ value, children, icon, count, className = '' }: TabTriggerProps) {
  const { activeTab, setActiveTab } = useTabsContext();
  const isActive = activeTab === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => setActiveTab(value)}
      className={`
        relative flex items-center gap-2 px-4 py-3
        text-[13px] font-medium transition-colors cursor-pointer
        border-b-2 -mb-px
        ${isActive
          ? 'border-[var(--gh-fg-default)] text-[var(--gh-fg-default)]'
          : 'border-transparent text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)] hover:border-[var(--gh-border-muted)]'
        }
        ${className}
      `}
    >
      {icon}
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={`
            text-[11px] px-1.5 py-0.5 rounded-full
            ${isActive
              ? 'bg-[var(--gh-canvas-inset)] text-[var(--gh-fg-default)]'
              : 'bg-[var(--gh-canvas-subtle)] text-[var(--gh-fg-muted)]'
            }
          `}
        >
          {count}
        </span>
      )}
    </button>
  );
}

/* ——— Tab Content ——— */
interface TabContentProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabContent({ value, children, className = '' }: TabContentProps) {
  const { activeTab } = useTabsContext();

  if (activeTab !== value) return null;

  return (
    <motion.div
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      role="tabpanel"
      className={`p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
}
