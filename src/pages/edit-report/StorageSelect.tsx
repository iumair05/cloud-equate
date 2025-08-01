import React, { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { STORAGE_CODE } from "graphql/queries/report.query";
import { Form } from "react-bootstrap";

interface SelectProps {
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  style?: React.CSSProperties;
  disabled?: boolean;
  cloudVendor: any;

}

export const StorageSelect = ({
  name,
  value,
  onChange,
  style,
  cloudVendor,
  disabled
}: SelectProps) => {
  const { data: StorageData } = useQuery(STORAGE_CODE);
  // Initialize state for options
  const [options, setOptions] = useState<{ value: string; label: string }[]>(
    []
  );

  useEffect(() => {

    if (cloudVendor) {
      const options = (
        StorageData?.getDisksCode?.filter(
          (disk: any) => disk.vendor === cloudVendor
        ) || []
      ).map((disk: any) => {
        return {
          label: disk.code,
          value: disk.code,
        };
      }) as { label: string; value: string }[];

      setOptions(options);
    }
  }, [StorageData, cloudVendor]);

  return (
    <Form.Select
      name={name}
      value={value}
     
      onChange={onChange}
      disabled={disabled}
      style={{
        border: "1px solid #CBD5E0",
        borderRadius: "6px",
        width: "110px",
        backgroundColor: "#F7FAFC",
        overflow: "hidden",
        textOverflow: "ellipsis",
        ...style,
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Form.Select>
  );
};
