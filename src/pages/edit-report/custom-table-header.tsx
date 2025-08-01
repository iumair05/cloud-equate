import React from "react";
import { useTranslation } from "react-i18next"; // Import useTranslation hook for localization

const CustomTableHeader = () => {
  const { t } = useTranslation();

  return (
    <thead
      className="dashboard-font-Size"
      style={{
        position: "sticky",
        top: "0",
        zIndex: "100",
      }}
    >
      <tr>
        {[
          "instance",
          "cpu",
          "ram",
          "storageType",
          "storage",
          // "storageCode",
          "os",
          "count",
        ].map((key, index) => (
          <th
            key={key}
            style={{
              backgroundColor: "#E3E3E3",
              width: "50px",

              borderRadius:
                index === 0
                  ? "10px 0 0 0"
                  : index === 8
                  ? "0 10px 0 0"
                  : "none",
            }}
          >
            {t(`pages.reports.dbServerSelection.${key}`)}
          </th>
        ))}
        <th
          style={{
            backgroundColor: "#E3E3E3",
            width: "20px",
          }}
        ></th>
        <th
          style={{
            backgroundColor: "#E3E3E3",
            borderRadius: "0 10px 0 0",
            width: "20px",
          }}
        ></th>
      </tr>
    </thead>
  );
};

export default CustomTableHeader;
