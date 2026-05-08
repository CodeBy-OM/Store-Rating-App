import React from 'react';

export default function SortableTable({ columns, data, sortBy, sortOrder, onSort, renderRow }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && onSort && onSort(col.key)}
                style={{ cursor: col.sortable === false ? 'default' : 'pointer' }}
              >
                {col.label}
                {col.sortable !== false && sortBy === col.key && (
                  <span style={{ marginLeft: 4 }}>{sortOrder === 'ASC' ? '↑' : '↓'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', color: 'var(--text-3)', padding: '40px' }}>
                No records found.
              </td>
            </tr>
          ) : (
            data.map((row, i) => renderRow(row, i))
          )}
        </tbody>
      </table>
    </div>
  );
}
