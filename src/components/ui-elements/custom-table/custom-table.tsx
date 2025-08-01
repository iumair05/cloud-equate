import React, { useState } from "react";
import { Table } from "react-bootstrap";
import TableRow from "./table-row";

interface CustomTableProps {
  data: any[];
  columns: string[];
  searchable?: boolean;
  sortable?: boolean;
  pageSize?: number;
}

const CustomTable: React.FC<CustomTableProps> = ({
  data,
  columns,
  searchable = false,
  sortable = false,
  pageSize = 10,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [sortColumn, setSortColumn] = useState<string>("");

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };

  const filteredData = searchable
    ? data.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : data;

  const sortedData = sortable
    ? [...filteredData].sort((a, b) => {
        if (!sortColumn) return 0;
        const order = sortOrder === "asc" ? 1 : -1;
        if (a[sortColumn] < b[sortColumn]) return -1 * order;
        if (a[sortColumn] > b[sortColumn]) return 1 * order;
        return 0;
      })
    : filteredData;

  const totalItems = sortedData?.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentData = sortedData.slice(startIndex, endIndex);

  return (
    <Table striped bordered hover>
      <thead>
        <tr>
          {columns.map((col, index) => (
            <th key={index} onClick={() => handleSort(col)}>
              {col}
              {sortColumn === col && sortOrder === "asc" && <span>↑</span>}
              {sortColumn === col && sortOrder === "desc" && <span>↓</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {currentData.map((row, index) => (
          <TableRow key={index} row={row} />
        ))}
      </tbody>
    </Table>
  );
};

export default CustomTable;

  
  