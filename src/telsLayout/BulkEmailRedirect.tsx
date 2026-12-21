/*
 * "Bulk Email" lives in the communications MFE, not here. InstructorNav already points the tab
 * at COMMUNICATIONS_MICROFRONTEND_URL; this route catches a direct /bulk_email URL (bookmark,
 * refresh, or an API tab that still uses the instructor-dashboard path) and sends the browser
 * there — or to course_info when communications is not configured.
 */
import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';

import { getSiteConfig } from '@openedx/frontend-base';

const BulkEmailRedirect = () => {
  const { courseId = '' } = useParams<{ courseId: string }>();
  const communicationsUrl = (
    getSiteConfig().commonAppConfig?.COMMUNICATIONS_MICROFRONTEND_URL as string | undefined
  )?.replace(/\/+$/, '');

  useEffect(() => {
    if (communicationsUrl) {
      window.location.replace(`${communicationsUrl}/courses/${courseId}/bulk_email`);
    }
  }, [communicationsUrl, courseId]);

  if (communicationsUrl) {
    return null;
  }

  return <Navigate to={`/instructor-dashboard/${courseId}/course_info`} replace />;
};

export default BulkEmailRedirect;
