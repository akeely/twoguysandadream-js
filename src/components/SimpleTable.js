import React, { useEffect, useMemo, useState } from 'react';

function defaultGetValue(row, column) {
  if (typeof column.getValue === 'function') return column.getValue(row);
  if (typeof column.accessor === 'function') return column.accessor(row);
  if (column.key) return row[column.key];
  return undefined;
}

function normalize(value) {
  if (value === null || value === undefined) return '';
  return String(value).toLowerCase();
}

export default function SimpleTable({
  columns,
  rows = [],
  rowKey = 'id',
  noDataText = 'No data',
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50],
}) {
  const [filters, setFilters] = useState({});
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const filteredRows = useMemo(() => {
    return rows.filter((row) =>
      columns.every((col) => {
        if (!col.filter) return true;
        const filterValue = normalize(filters[col.key]);
        if (!filterValue) return true;
        const raw = col.filterValue ? col.filterValue(row) : defaultGetValue(row, col);
        return normalize(raw).includes(filterValue);
      })
    );
  }, [rows, columns, filters]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filteredRows;
    const dir = sortDir === 'desc' ? -1 : 1;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const av = col.sortValue ? col.sortValue(a) : defaultGetValue(a, col);
      const bv = col.sortValue ? col.sortValue(b) : defaultGetValue(b, col);
      if (av === bv) return 0;
      if (av === null || av === undefined) return -1 * dir;
      if (bv === null || bv === undefined) return 1 * dir;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
    return copy;
  }, [filteredRows, columns, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== currentPage) setPage(currentPage);
  }, [page, currentPage]);

  useEffect(() => {
    setPage(1);
  }, [filters, pageSize]);

  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage, pageSize]);

  const onSort = (col) => {
    if (!col.sortable) return;
    if (sortKey !== col.key) {
      setSortKey(col.key);
      setSortDir('asc');
    } else {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    }
  };

  const renderSortIndicator = (col) => {
    if (!col.sortable) return null;
    if (sortKey !== col.key) return <span className="sort-indicator muted">↕</span>;
    return <span className="sort-indicator">{sortDir === 'asc' ? '▲' : '▼'}</span>;
  };

  const startRow = sortedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(sortedRows.length, currentPage * pageSize);

  return (
    <div className="table-shell">
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key || col.label}
                  style={{ textAlign: col.align || 'left', width: col.width }}
                  className={col.sortable ? 'is-sortable' : ''}
                  onClick={() => onSort(col)}
                >
                  <span className="th-label">
                    {col.label}
                    {renderSortIndicator(col)}
                  </span>
                </th>
              ))}
            </tr>
            {columns.some((c) => c.filter) && (
              <tr className="filter-row">
                {columns.map((col) => (
                  <th key={`${col.key || col.label}-filter`}>
                    {col.filter === 'text' ? (
                      <input
                        type="text"
                        className="input input-sm"
                        placeholder={col.filterPlaceholder || `Filter ${col.label}`}
                        value={filters[col.key] || ''}
                        onChange={(e) => setFilters((prev) => ({ ...prev, [col.key]: e.target.value }))}
                      />
                    ) : null}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="empty-cell">
                  {noDataText}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const key = typeof rowKey === 'function' ? rowKey(row) : row[rowKey];
                return (
                  <tr key={key}>
                    {columns.map((col) => (
                      <td key={col.key || col.label} style={{ textAlign: col.align || 'left' }}>
                        {col.render ? col.render(row) : defaultGetValue(row, col)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <div className="muted small-text">
          Showing {startRow}-{endRow} of {sortedRows.length}
        </div>
        <div className="table-controls">
          <label className="small-text muted page-size-label">
            Rows
            <select className="input input-sm input-inline" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="pager">
            <button className="btn btn-ghost btn-sm" disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Prev
            </button>
            <span className="pager-status">{currentPage} / {totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
