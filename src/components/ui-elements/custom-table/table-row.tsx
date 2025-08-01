import React from "react";

interface RowProps {
    row: any;
  }
  
  const TableRow: React.FC<RowProps> = ({ row }) => {
    return (
      <tr>
        {Object.values(row).map((val:any, index:number) => (
          <td key={index}>{val}</td>
        ))}
      </tr>
    );
  };
  export default TableRow;