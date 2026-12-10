import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';

const DataTable = ({ columns, data, loading, emptyTitle, emptyDescription, keyField = '_id' }) => {
  if (loading) {
    return <LoadingSkeleton rows={5} height={42} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle || 'No data available'} description={emptyDescription} />;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key || col.label}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row[keyField]}>
              {columns.map((col) => (
                <td key={col.key || col.label}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
