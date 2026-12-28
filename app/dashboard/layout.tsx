import type { Metadata } from 'next'

import { DashboardShell } from '@/components/dashboard/shell'

export const metadata: Metadata = {
  title: 'Decision deck',
  description:
    'CropVision, ClimateGuard, ColdChain Sentinel, MandiMitra, RuralRoute and the farm-to-market digital twin for Uttar Pradesh.',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>
}
