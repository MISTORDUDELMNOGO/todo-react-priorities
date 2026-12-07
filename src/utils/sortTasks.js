const PRIORITY_ORDER = { high: 0, normal: 1, low: 2 };

export function sortByPriority(tasks) {
  return [...tasks].sort((a, b) => {
    const pa = PRIORITY_ORDER[a.priority] ?? PRIORITY_ORDER.normal;
    const pb = PRIORITY_ORDER[b.priority] ?? PRIORITY_ORDER.normal;
    if (pa !== pb) return pa - pb;

    // Защита от NaN для старых задач без createdAt
    return (a.createdAt ?? 0) - (b.createdAt ?? 0);
  });
}
