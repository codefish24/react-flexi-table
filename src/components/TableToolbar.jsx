import React, { useEffect, useRef, useState } from 'react';
import { IconColumns, IconDownload } from './icons';

function ColumnToggle({ columns, hiddenSet, onToggle, styles, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const visibleCount = columns.filter((col) => !hiddenSet.has(col.key)).length;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        className={styles.toolbarButton}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <IconColumns />
        <span>{label}</span>
      </button>
      {open && (
        <div className={styles.dropdownMenu} role="group" aria-label="Toggle columns">
          {columns.map((col) => {
            const visible = !hiddenSet.has(col.key);
            // Never let the last visible column be hidden
            const locked = col.hideable === false || (visible && visibleCount === 1);
            return (
              <label key={col.key} className={styles.dropdownItem}>
                <input
                  type="checkbox"
                  className={styles.selectionCheckbox}
                  checked={visible}
                  disabled={locked}
                  onChange={() => onToggle(col.key)}
                />
                <span>{typeof col.title === 'string' && col.title ? col.title : col.key}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TableToolbar({
  styles,
  search,
  enableColumnVisibility,
  columns,
  hiddenSet,
  onToggleColumn,
  columnsLabel,
  enableExport,
  onExport,
  exportLabel,
  exportDisabled,
}) {
  return (
    <div className={styles.searchContainer}>
      <div className={styles.toolbar}>
        <div style={{ flex: 1, minWidth: 0 }}>{search}</div>
        {(enableColumnVisibility || enableExport) && (
          <div className={styles.toolbarActions}>
            {enableColumnVisibility && (
              <ColumnToggle
                columns={columns}
                hiddenSet={hiddenSet}
                onToggle={onToggleColumn}
                styles={styles}
                label={columnsLabel}
              />
            )}
            {enableExport && (
              <button type="button" className={styles.toolbarButton} onClick={onExport} disabled={exportDisabled}>
                <IconDownload />
                <span>{exportLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
