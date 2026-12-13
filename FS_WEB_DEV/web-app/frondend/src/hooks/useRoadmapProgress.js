import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { progressApi } from '../utils/api';
import { getRoadmapProgressMap, toggleRoadmapItemProgress } from '../utils/session';

/**
 * Syncs roadmap step completion with the backend when logged in,
 * or falls back to localStorage for guest sessions.
 */
export function useRoadmapProgress(activeRole) {
  const { isAuthenticated } = useAuth();
  const [guestMap, setGuestMap] = useState(() => getRoadmapProgressMap());
  const [accountMap, setAccountMap] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      setAccountMap({});
      return;
    }

    let cancelled = false;
    progressApi
      .list()
      .then((res) => {
        if (cancelled) return;
        const nextMap = {};
        const items = res?.data?.items || [];
        for (const item of items) {
          if (item.item_type === 'roadmap_step' && item.completed) {
            if (!nextMap[item.role_id]) nextMap[item.role_id] = [];
            nextMap[item.role_id].push(item.item_key);
          }
        }
        setAccountMap(nextMap);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const roleKey = activeRole?.role_id || activeRole?.role_name || 'role';
  const completedItems = isAuthenticated
    ? accountMap[roleKey] || []
    : guestMap[roleKey] || [];

  const toggleCourse = useCallback(
    async (stepNum, course) => {
      const itemKey = `${stepNum}:${course.nama_skill}`;

      if (!isAuthenticated) {
        const updated = toggleRoadmapItemProgress(roleKey, itemKey);
        setGuestMap((prev) => ({ ...prev, [roleKey]: updated }));
        return;
      }

      const currentList = accountMap[roleKey] || [];
      const wasCompleted = currentList.includes(itemKey);
      const nextList = wasCompleted
        ? currentList.filter((k) => k !== itemKey)
        : [...currentList, itemKey];

      setAccountMap((prev) => ({ ...prev, [roleKey]: nextList }));

      try {
        await progressApi.toggle({
          role_id: activeRole?.role_id || roleKey,
          role_name: activeRole?.role_name || roleKey,
          item_type: 'roadmap_step',
          item_key: itemKey,
          item_label: course.nama_skill,
          step_number: Number(stepNum) || null,
          platform: course.platform || null,
          completed: !wasCompleted
        });
      } catch {
        setAccountMap((prev) => ({ ...prev, [roleKey]: currentList }));
      }
    },
    [isAuthenticated, accountMap, roleKey, activeRole]
  );

  return { completedItems, toggleCourse };
}
