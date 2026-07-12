import { useState, useMemo } from "react";

function getNestedValue(obj, path) {
  if (!obj || !path) return "";
  return path.split(".").reduce((acc, part) => acc && acc[part], obj);
}

export function useSortableData(items, config = null) {
  const [sortConfig, setSortConfig] = useState(config);

  const sortedItems = useMemo(() => {
    let sortableItems = [...items];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aVal = getNestedValue(a, sortConfig.key);
        let bVal = getNestedValue(b, sortConfig.key);

        if (aVal === undefined || aVal === null) aVal = "";
        if (bVal === undefined || bVal === null) bVal = "";

        // If they are boolean, convert to number
        if (typeof aVal === "boolean" && typeof bVal === "boolean") {
          const aNum = aVal ? 1 : 0;
          const bNum = bVal ? 1 : 0;
          return sortConfig.direction === "ascending" ? aNum - bNum : bNum - aNum;
        }

        // If numeric, compare numerically
        const aNum = Number(aVal);
        const bNum = Number(bVal);
        const aIsNum = typeof aVal !== "string" && !isNaN(aNum);
        const bIsNum = typeof bVal !== "string" && !isNaN(bNum);

        if (aIsNum && bIsNum) {
          return sortConfig.direction === "ascending" ? aNum - bNum : bNum - aNum;
        }

        // Otherwise compare as strings (case-insensitive)
        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();

        if (aStr < bStr) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (aStr > bStr) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [items, sortConfig]);

  const requestSort = (key) => {
    let direction = "ascending";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "ascending"
    ) {
      direction = "descending";
    } else if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "descending"
    ) {
      // Toggle off sorting on third click
      setSortConfig(null);
      return;
    }
    setSortConfig({ key, direction });
  };

  return { items: sortedItems, requestSort, sortConfig };
}
