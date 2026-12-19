/**
 * When the TELS Copilot changes the course's data (enrollments, grades, cohorts, certificates…), the open tab
 * refetches what it shows, so the change appears without a reload.
 */
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export const COURSE_DATA_CHANGED = 'tels:course-data-changed';

const CopilotRefresh = () => {
  const queryClient = useQueryClient();
  useEffect(() => {
    const refresh = (event: Event) => {
      queryClient.invalidateQueries();
      const { detail } = event as CustomEvent<{ refreshed?: boolean }>;
      if (detail) { detail.refreshed = true; }
    };
    window.addEventListener(COURSE_DATA_CHANGED, refresh);
    return () => window.removeEventListener(COURSE_DATA_CHANGED, refresh);
  }, [queryClient]);
  return null;
};

export default CopilotRefresh;
