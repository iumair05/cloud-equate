import React, { useState } from "react";
import { Col, Row } from "react-bootstrap";
import { t } from "i18next";
import Table from "react-bootstrap/Table";
import {
  DetailedUsageType,
  DetailedUsageTypeTextMapping,
} from "entities/enums";
import { Dimension } from "entities/models/quotation";
import { Unit, formatAmount } from "../edit-report/quotation-display";
import {
  faChevronDown,
  faChevronUp,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ProviderGroupedInstances } from "./compare-report";

const CompareReportTables = ({ groupedInstances, reservationTerm }: any) => {
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  const toggleRow = (index: number) => {
    if (expandedRows.includes(index)) {
      setExpandedRows(expandedRows.filter((row) => row !== index));
    } else {
      setExpandedRows([...expandedRows, index]);
    }
  };

  const determineQuanityHours = (dimensions: Dimension[]) => {
    const quantity =
      dimensions.find((d) => d.unit === Unit.QUANTITY)?.amount || 0;
    const hours = dimensions.find((d) => d.unit === Unit.HOURS)?.amount || 0;
    return { quantity: Number(quantity), hours: Number(hours) };
  };

  const noPriceFound = "-";

  const priceDisplay = (amount: number, unit: Unit) => {
    if (amount <= 0) {
      return noPriceFound;
    }
    return `${formatAmount(amount)} ${
      unit === Unit.QUANTITY ? "USD" : "USD per hour"
    }`;
  };

  let grandTotalHours = 0;
  let grandTotalQuantity = 0;
  let totalStorage = 0;
  let totalCost = 0;

  const shouldShowColumn = (instances: ProviderGroupedInstances) => {
    let showHours = false;
    let showQuantity = false;
    Object.entries(instances).forEach(([type, group]) => {
      //@ts-ignore
      group.forEach((item: any) => {
        const { dimensions } = item;
        const { quantity, hours } = determineQuanityHours(dimensions);
        if (hours > 0) {
          showHours = true;
        }
        if (quantity > 0) {
          showQuantity = true;
        }
      });
    });

    return { showHours, showQuantity };
  };

  const { showHours, showQuantity } = groupedInstances
    ? shouldShowColumn(groupedInstances)
    : { showHours: false, showQuantity: false };

  return (
    <div>
      <Row className="mx-1 my-4">
        <Col
          className=" rounded border p-3"
          style={{
            backgroundColor: "white",
            height: "auto",
            borderRadius: "10px",
            border: "1px solid #DEE2E6",
          }}
        >
          <div style={{ marginBottom: "3px" }}>
            <div className="quotation-title">
              <h3
                style={{
                  color: "#000",
                  fontSize: "20px",
                  fontWeight: 600,
                  lineHeight: "normal",
                }}
              >
                {t("pages.reports.quotation.pricingReport")}
              </h3>
            </div>
          </div>
          <div className="table-responsive" style={{ height: "520px" }}>
            <Table
              className="table"
              responsive
              style={{
                width: "100%",
                borderCollapse: "collapse",
              }}
            >
              <thead
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "100",
                }}
              >
                <tr className="text-white table-heading">
                  <th
                    className=" text-white"
                    style={{
                      background: "#0D61BB",
                      borderRadius: "10px 0 0 0",
                      textAlign: "center",
                    }}
                  ></th>
                  <th
                    className=" text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.tier")}
                  </th>
                  <th
                    className="text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.sid")}
                  </th>
                  <th
                    className="text-white text-center"
                    style={{ background: "#0D61BB" }}
                  >
                    {t("pages.reports.quotation.purpose")}
                  </th>
                  <th
                    className="text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.region")}
                  </th>
                  <th
                    className=" text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.instance")}
                  </th>
                  <th
                    className="text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.cpu")}
                  </th>
                  <th
                    className=" text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.memory")}
                  </th>

                  <th
                    className=" text-white"
                    style={{ background: "#0D61BB", textAlign: "center" }}
                  >
                    {t("pages.reports.quotation.os")}
                  </th>

                  {showHours && (
                    <th
                      className=" text-white"
                      style={{
                        background: "#0D61BB",
                        textAlign: "center",
                      }}
                    >
                      {t("pages.reports.quotation.hours")}
                    </th>
                  )}
                  {showQuantity && (
                    <th
                      className=" text-white"
                      style={{
                        background: "#0D61BB",
                        textAlign: "center",
                      }}
                    >
                      {t("pages.reports.quotation.quantity")}
                    </th>
                  )}

                  <th
                    className=" text-white"
                    style={{
                      background: "#0D61BB",
                      borderRadius: "0 10px 0 0",
                      textAlign: "center",
                    }}
                  ></th>
                </tr>
              </thead>
              <tbody className="table-Body" style={{ overflow: "auto" }}>
                {groupedInstances &&
                  Object.entries(groupedInstances)
                    .sort((a: any, b: any) => a[1][0].index - b[1][0].index)
                    .map(([type, group]: any) => {
                      const row = group[0];
                      const firstRowIndex = row.index;
                      const expanded = expandedRows.includes(firstRowIndex);

                      let totalHours = 0;
                      let totalQuantity = 0;

                      const hasDuplicates = group.length > 1;
                      // LOOP TO GRAND SUM OF THE ROWS AMOUNT
                      group.forEach(
                        (item: {
                          dimensions: any;
                          cpu: any;
                          memoryRequirement: any;
                        }) => {
                          const { dimensions } = item;
                          const { quantity, hours } =
                            determineQuanityHours(dimensions);
                          grandTotalHours += hours;
                          grandTotalQuantity += quantity;

                          const HOURS_IN_A_YEAR = 8760;

                          if (hours && quantity) {
                            const hoursToYears =
                              hours * reservationTerm * HOURS_IN_A_YEAR;
                            totalCost += hoursToYears + quantity;
                          } else {
                            totalCost += hours + quantity;
                          }

                          if (hasDuplicates) {
                            totalHours += Number(hours);
                            totalQuantity += Number(quantity);
                          }
                        }
                      );
                      const { quantity, hours } = determineQuanityHours(
                        row.dimensions
                      );

                      return (
                        <React.Fragment key={type}>
                          <tr
                            onClick={
                              hasDuplicates
                                ? () => toggleRow(firstRowIndex)
                                : undefined
                            }
                          >
                            <td></td>
                            <td
                              style={{
                                textAlign: "center",
                              }}
                            >
                              {row.tier ? row.tier : "-"}
                            </td>
                            <td
                              style={{
                                textAlign: "center",
                              }}
                            >
                              {row.sid ? row.sid : "-"}
                            </td>
                            <td className="text-center">
                              {
                                DetailedUsageTypeTextMapping[
                                  row.type as DetailedUsageType
                                ]
                              }
                            </td>
                            <td>
                              <span
                                style={{
                                  width: "100%",
                                  display: "block",
                                  textAlign: "center",
                                }}
                              >
                                {row.region}
                              </span>
                            </td>
                            <td
                              style={{
                                textAlign: "center",
                              }}
                            >
                              {row.instanceCode
                                ? row.instanceCode
                                : row.instance}{" "}
                              &nbsp;{" "}
                              {group.length > 1 && (
                                <span className="text-primary">
                                  {group?.length}x
                                </span>
                              )}
                            </td>
                            <td
                              style={{
                                textAlign: "center",
                              }}
                            >
                              {row.cpu}
                            </td>
                            <td
                              style={{
                                textAlign: "center",
                              }}
                            >
                              {row.memoryRequirement
                                ? row.memoryRequirement
                                : "-"}
                            </td>

                            <td
                              style={{
                                textAlign: "center",
                              }}
                            >
                              {row.os}
                            </td>

                            {showHours && (
                              <td className="text-center">
                                <span>
                                  {priceDisplay(
                                    hasDuplicates ? totalHours : hours,
                                    Unit.HOURS
                                  )}
                                </span>
                              </td>
                            )}

                            {showQuantity && (
                              <td className="text-center">
                                <span>
                                  {priceDisplay(
                                    hasDuplicates ? totalQuantity : quantity,
                                    Unit.QUANTITY
                                  )}
                                </span>
                              </td>
                            )}

                            <td>
                              {hasDuplicates && (
                                <span>
                                  <FontAwesomeIcon
                                    icon={
                                      expanded ? faChevronUp : faChevronDown
                                    }
                                    style={{
                                      cursor: "pointer",
                                      marginLeft: "4px",
                                      color: "#236ee8",
                                    }}
                                  />
                                </span>
                              )}
                            </td>
                          </tr>
                          {expanded &&
                            group.map((item: any, index: number) => {
                              const { quantity, hours } = determineQuanityHours(
                                row.dimensions
                              );
                              return (
                                <tr key={`expanded_${index}`}>
                                  <td></td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {row.tier}
                                  </td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {row.sid}
                                  </td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {
                                      DetailedUsageTypeTextMapping[
                                        row.type as DetailedUsageType
                                      ]
                                    }
                                  </td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {row.region}
                                  </td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {row.instanceCode
                                      ? row.instanceCode
                                      : row.instance}
                                  </td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {row.cpu}
                                  </td>
                                  <td
                                    style={{
                                      textAlign: "center",
                                    }}
                                  >
                                    {row.memoryRequirement
                                      ? row.memoryRequirement
                                      : "-"}
                                  </td>

                                  <td className="text-center">{row.os}</td>

                                  <td className="text-center">
                                    {priceDisplay(hours, Unit.HOURS)}
                                  </td>

                                  {showHours && (
                                    <td className="text-center">
                                      {priceDisplay(hours, Unit.HOURS)}
                                    </td>
                                  )}
                                  {showHours && (
                                    <td className="text-center">
                                      {priceDisplay(quantity, Unit.QUANTITY)}
                                    </td>
                                  )}

                                  <td></td>
                                </tr>
                              );
                            })}
                        </React.Fragment>
                      );
                    })}
              </tbody>
            </Table>
          </div>
          <Row>
            <Col md={7} lg={9} className="ml-auto mt-4 custom-width">
              <div
                className="error-warning"
                style={{ flex: 1, marginRight: "10px" }}
              >
                <strong>
                  <FontAwesomeIcon
                    icon={faTriangleExclamation}
                    className="error-icon-warning"
                  />
                  {t("Qutation.warning")}
                  <span>{t("Qutation.warningmsg")}</span>
                </strong>
              </div>
            </Col>
            <Col md={5} lg={3} className="mt-4 custom-responsive-col">
              {grandTotalHours > 0 && (
                <Row>
                  <Col xs={6} md={5}>
                    {t("Qutation.Hours")}
                  </Col>
                  <Col xs={6} md={7} className="text-right">{`${priceDisplay(
                    grandTotalHours,
                    Unit.HOURS
                  )}`}</Col>
                </Row>
              )}
              {grandTotalQuantity > 0 && (
                <Row>
                  <Col xs={6} md={5}>
                    {t("Qutation.Quantity")}
                  </Col>
                  <Col xs={6} md={7} className="text-right">{`${priceDisplay(
                    grandTotalQuantity,
                    Unit.QUANTITY
                  )}`}</Col>
                </Row>
              )}
              <Row className="total-cost ">
                <Col xs={6} md={5}>
                  <strong>{t("Qutation.TotalCost")}</strong>
                </Col>
                <Col xs={6} md={7} className="text-right ">
                  <strong>{formatAmount(totalCost)}</strong>
                </Col>
              </Row>
            </Col>
          </Row>
        </Col>
      </Row>
    </div>
  );
};

export default CompareReportTables;
