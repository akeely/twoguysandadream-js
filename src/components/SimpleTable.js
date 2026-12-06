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
    if (sortKey !== col.key) return <span className="text-muted" style={{ marginLeft: 4 }}>↕</span>;
    return <span style={{ marginLeft: 4 }}>{sortDir === 'asc' ? '▲' : '▼'}</span>;
  };

  const startRow = sortedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(sortedRows.length, currentPage * pageSize);

  return (
    <div>
      <div className="table-responsive">
        <table className="table table-striped table-hover table-condensed" style={{ marginBottom: 10 }}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key || col.label}
                  style={{
                    cursor: col.sortable ? 'pointer' : 'default',
                    textAlign: col.align || 'left',
                    width: col.width,
                    whiteSpace: 'nowrap',
                  }}
                  onClick={() => onSort(col)}
                >
                  {col.label}
                  {renderSortIndicator(col)}
                </th>
              ))}
            </tr>
            {columns.some((c) => c.filter) && (
              <tr>
                {columns.map((col) => (
                  <th key={`${col.key || col.label}-filter`} style={{ paddingTop: 4 }}>
                    {col.filter === 'text' ? (
                      <input
                        type="text"
                        className="form-control input-sm"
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
                <td colSpan={columns.length} className="text-muted text-center" style={{ padding: '20px 8px' }}>
                  {noDataText}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const key = typeof rowKey === 'function' ? rowKey(row) : row[rowKey];
                return (
                  <tr key={key}>
                    {columns.map((col) => (
                      <td key={col.key || col.label} style={{ textAlign: col.align || 'left', verticalAlign: 'middle' }}>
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

      <div className="row" style={{ marginTop: 5 }}>
        <div className="col-sm-6 col-xs-12">
          <div className="text-muted small" style={{ marginTop: 6 }}>
            Showing {startRow}-{endRow} of {sortedRows.length}
          </div>
        </div>
        <div className="col-sm-6 col-xs-12 text-right">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <label className="small text-muted" style={{ margin: 0, fontWeight: 'normal' }}>
              Rows{' '}
              <select
                className="input-sm"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                style={{ display: 'inline-block', width: 'auto' }}
              >
                {pageSizeOptions.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <ul className="pagination pagination-sm" style={{ margin: 0 }}>
              <li className={currentPage <= 1 ? 'disabled' : ''}>
                <a href="#" onClick={(e) => { e.preventDefault(); if (currentPage > 1) setPage(currentPage - 1); }} aria-label="Previous">
                  <span aria-hidden="true">&laquo;</span>
                </a>
              </li>
              <li className="disabled">
                <span>{currentPage} / {totalPages}</span>
              </li>
              <li className={currentPage >= totalPages ? 'disabled' : ''}>
                <a href="#" onClick={(e) => { e.preventDefault(); if (currentPage < totalPages) setPage(currentPage + 1); }} aria-label="Next">
                  <span aria-hidden="true">&raquo;</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
