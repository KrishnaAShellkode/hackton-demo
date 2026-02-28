
import React, { ReactNode } from 'react';

interface TableProps {
  headers: string[];
  children: ReactNode;
}

export const Table: React.FC<TableProps> = ({ headers, children }) => {
  return (
    <div className="overflow-x-auto bg-surface-dark rounded-lg border border-border-dark">
      <table className="w-full text-sm text-left text-text-secondary-dark">
        <thead className="text-xs text-text-primary-dark uppercase bg-background-dark">
          <tr>
            {headers.map((header, index) => (
              <th key={index} scope="col" className="px-6 py-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children}
        </tbody>
      </table>
    </div>
  );
};

interface TableRowProps {
  children: ReactNode;
}

export const TableRow: React.FC<TableRowProps> = ({ children }) => {
  return (
    <tr className="border-b border-border-dark hover:bg-background-dark/50">
      {children}
    </tr>
  );
};

interface TableCellProps {
  children: ReactNode;
  isPrimary?: boolean;
}

export const TableCell: React.FC<TableCellProps> = ({ children, isPrimary = false }) => {
  return (
    <td className={`px-6 py-4 ${isPrimary ? 'font-medium text-text-primary-dark' : ''}`}>
      {children}
    </td>
  );
};
