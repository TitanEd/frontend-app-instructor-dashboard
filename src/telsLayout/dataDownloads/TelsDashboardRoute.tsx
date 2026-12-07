// Carries only tabId/content for the routes slot, which reads the props of its widgets (see src/slots/SlotUtils.ts).
import type { FC } from 'react';
import type { DashboardRouteProps } from '@src/dashboardConfig/DashboardConfigContext';

const TelsDashboardRoute: FC<DashboardRouteProps> = () => null;

export { TelsDashboardRoute };
