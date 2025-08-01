import { useQuery } from "@apollo/client";
import { GET_REPORT } from "graphql/queries";
import { useTranslate } from "hooks";
import { useState } from "react";
import { Card } from "react-bootstrap";
import Accordion from "react-bootstrap/Accordion";
import Table from "react-bootstrap/Table";
import { useLocation } from "react-router-dom";
import Loader from "../loader";

interface PropTypes {
  sizingReportId: string | undefined;
  editStepper?: boolean | undefined;
  setReportDetails?: any | undefined;
  isComplete?: boolean | undefined;
  isCompleted?: any;
}

const SizingStats = ({
  sizingReportId,
  setReportDetails,
  isComplete,
  isCompleted,
}: PropTypes) => {
  const url = useLocation();
  const isAuthenticatedPages =
    String(url.pathname).includes("register") ||
    String(url.pathname).includes("login");
  const [accordionKey] = useState(isAuthenticatedPages ? "1" : "0");
  const t = useTranslate();
  const { loading, data } = useQuery(GET_REPORT, {
    variables: { sizingReportId: sizingReportId },
    fetchPolicy: "no-cache",
  });

  if (loading) {
    return <Loader />;
  }
  const sizing = data?.report;

  if (setReportDetails) setReportDetails(sizing);
  return (
    <>
      {isCompleted !== null && isCompleted !== undefined &&  isComplete === false ? null : (
        <>
          <Accordion defaultActiveKey={accordionKey}>
            <Accordion.Item eventKey="1">
              <Accordion.Header className="table-row">
                <div className="uploaded-data-sid">
                  {sizing?.sizingReportFile && (
                    <span style={{ fontWeight: "bold" }}>
                      {sizing?.sizingReportFile}
                    </span>
                  )}
                  <div>
                    <span style={{ fontWeight: "bold" }}>SID: </span>
                    <span>{sizing?.sid}&nbsp;&nbsp;</span>
                  </div>
                </div>
              </Accordion.Header>
              <Accordion.Body>
                <Card.Body>
                  <Table bordered>
                    <tbody>
                      <tr>
                        <th>{t("pages.manualInput.form.sapsCategory")}</th>
                        <td>{sizing?.sapsCategory}</td>
                      </tr>
                      <tr>
                        <th>{t("pages.manualInput.form.memoryRequirement")}</th>
                        <td>{sizing?.memoryRequirement} GB</td>
                      </tr>
                      {sizing?.memoryRequirementAfterOptimization && (
                        <tr>
                          <th>
                            {t(
                              "pages.manualInput.form.memoryRequirementAfterOptimization"
                            )}
                          </th>
                          <td>
                            {sizing?.memoryRequirementAfterOptimization} GB
                          </td>
                        </tr>
                      )}

                      {sizing?.memoryRequirementForShadowInstance && (
                        <tr>
                          <th>
                            {t(
                              "pages.manualInput.form.memoryRequirementForShadowInstance"
                            )}
                          </th>
                          <td>
                            {sizing?.memoryRequirementForShadowInstance} GB
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </Card.Body>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </>
      )}
    </>
  );
};

export default SizingStats;
