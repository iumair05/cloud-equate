import { useMutation, useQuery } from "@apollo/client";
import { faTrash, faCodeCompare } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { DefaultConfig, DeleteModal, InlineEdit, Loader } from "components";
import { APP_ROUTES } from "router/routes";
import ButtonLoader from "components/ui-elements/loader/buttonLoader";
import {
  DELETE_REPORT,
  UPDATE_REPORT_NAME,
  Create_Container,
} from "graphql/mutations";
import { GET_CONTAINER_DATA, REGIONS } from "graphql/queries";
import { useTranslate } from "hooks";
import { formatAmount } from "pages/edit-report/quotation-display";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { GET_Container } from "graphql/queries";
import { Button, Pagination, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  StorageHelper,
  StorageKeys,
  ToasterHelper,
  UserHelper,
  formatTimestamp,
} from "utils";
import { Spinner } from "react-bootstrap";
import Form from "react-bootstrap/Form";
import inputSearch from "../../assets/images/input-search.png";
import Sidebar from "components/layouts/main-layout/SideBar";

type ReportOverview = {
  createdAt: string;
  id: string;
  memoryRequirement: number;
  memoryRequirementAfterOptimization: number;
  memoryRequirementForShadowInstance: number;
  sapsCategory: string;
  sid: string;
  sizingReportFile: string;
  updatedAt: string;
  reportModifiedAt: string;
  completedAt: string;
  amount: number;
  isCompleted: boolean;
  isEdit: any;
  containerName: string;

  sids: string[];
  totalAmount: number;
  paymentPlan: string;
  platform: string;
  status: string;
  primaryRegionId: number;
};

type Props = {
  itemsPerPage?: number;
};

const ReportsPage: React.FC<Props> = ({ itemsPerPage = 10 }) => {
  const t = useTranslate();

  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [sortColumn, setSortColumn] = useState<string>("createdAt");
  const [reportToDelete, setReportToDelete] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportData, setReportData] = useState<ReportOverview[]>([]);
  const [editable, setEditable] = useState<boolean>(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showDefaultConfig, setShowDefaultConfig] = useState(false);
  const [repoData, setRepoData] = useState("");
  const [createRepo, setCreateRepo] = useState(false);
  const reportsData = UserHelper.getRegions();
  const { loading, data, refetch } = useQuery(GET_CONTAINER_DATA, {
    fetchPolicy: "no-cache",
  });

  const {
    loading: pageloading,
    data: containerdata,
    refetch: refetchContainer,
  } = useQuery(GET_Container, {
    variables: { cid: repoData },
    fetchPolicy: "no-cache",

    skip: !createRepo,
    onCompleted: async (data) => {
      const ReportContainerData = data?.getContainerReports;
      setCreateRepo(false);
      const isCompleted = null;
      navigate(`${APP_ROUTES.EDITREPORT.replace(":id", repoData)}`, {
        state: { isCompleted, ReportContainerData },
      });
    },
  });
  const [UpdateContainerNameMutation, { loading: updateLoading }] = useMutation(
    UPDATE_REPORT_NAME,
    {
      onCompleted: async (data) => {
        const updateContainerResponse = data?.UpdateContainerName;
        if (updateContainerResponse) {
          const { success, errors } = updateContainerResponse;
          if (success) {
            ToasterHelper.success("Report name updated successfully.");
          } else {
            console.error("UpdateContainerNameMutation failed:", errors);
          }
        } else {
          console.error(
            "Invalid response format from UpdateContainerNameMutation"
          );
        }
        refetch();
      },
      onError: async (error) => {
        console.error("UpdateContainerNameMutation error:", error);
      },
    }
  );

  const [deleteReportMutation, { loading: deleteLoading }] = useMutation(
    DELETE_REPORT,
    {
      onCompleted: async ({ deleteReportGroup: { success } }) => {
        ToasterHelper.success(
          t("pages.reports.pricingReport.message.reportdel")
        );
        closeDeleteModal();
        setReportData(reportData.filter((item) => item.id !== reportToDelete));
        setReportToDelete("");
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const [CreateContainerMutation, { loading: create }] = useMutation(
    Create_Container,
    {
      onCompleted: async ({ createContainer }) => {
        setRepoData(createContainer?.containerId);
        setCreateRepo(true);
        setTimeout(() => {
          refetchContainer();
        }, 1000);
      },

      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const handleAddAnother = () => {
    CreateContainerMutation();
  };

  useEffect(() => {
    if (data?.containers) {
      setReportData(
        data?.containers
          ?.map((reports: ReportOverview) => ({
            ...reports,
            isEdit: false,
          }))
          .sort((a: ReportOverview, b: ReportOverview) => {})
      );
    }
  }, [data]);

  const handleReportNameChange = (reportId: string, containerName: string) => {
    if (!containerName) {
      ToasterHelper.error(t("delete-modals.repoName") as string);
      return;
    }

    UpdateContainerNameMutation({
      variables: { input: { containerId: reportId, name: containerName } },
    });
  };

  const handleCompareClick = (reportId: string) => {
    navigate(`${APP_ROUTES.COMPARE_REPORT.replace(":id", reportId)}`, {
      state: { reportId },
    });
  };

  const filteredItems = useMemo(() => {
    let filtered = reportData.filter(
      (item) => item.status === "In Progress" || item.status === "Completed"
    );

    if (searchTerm) {
      filtered = filtered.filter((item) => {
        const sidMatches = item.status
          ?.toLowerCase()
          .includes(searchTerm?.toLowerCase());
        const plateform = item?.platform
          ?.toLowerCase()
          .includes(searchTerm?.toLowerCase());
        const fileMatches = item.containerName
          ?.toLowerCase()
          .includes(searchTerm?.toLowerCase());
        return sidMatches || plateform || fileMatches;
      });
    }

    return filtered;
  }, [searchTerm, reportData]);

  // const filteredItems = useMemo(() => {

  //   if (!searchTerm) return reportData; // Return all items if no search term

  //   return reportData.filter((item) => {

  //    const sidMatches = item.status?.toLowerCase().includes(searchTerm?.toLowerCase());
  //        const plateform = item?.platform?.toLowerCase().includes(searchTerm?.toLowerCase());
  //        const fileMatches = item.containerName?.toLowerCase().includes(searchTerm?.toLowerCase());

  //        // return true if either sid or file or memory requirement match the search term
  //        return sidMatches || fileMatches || plateform;

  //   });
  // }, [searchTerm, reportData,sortOrder]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  if (loading) {
    return <Loader />;
  }

  const totalItems = filteredItems?.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredItems?.slice(startIndex, endIndex);

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
  };

  const openDeleteModal = (containerId: string) => {
    setReportToDelete(containerId);
    setShowDeleteModal(true);
  };

  const handleDelete = () => {
    deleteReportMutation({ variables: { containerId: reportToDelete } });
  };

  StorageHelper.remove(StorageKeys.ConfigurationDBInstanceType);
  localStorage.removeItem("PrimaryDBServerInstances");
  StorageHelper.remove(StorageKeys.ConfigurationApplicationServerInstanceType);

  currentItems.forEach((item) => {
    item?.sids?.forEach((sid) => {});
  });

  return (
    <>
      <div style={{ display: "flex", flexDirection: "row" }}>
        <div className="col-1">
          <Sidebar />
        </div>
        <div className="container-fluid p-3 col-11 edit-report-wrapper pt-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <p className="fw-bolder fs-4">
              {t("pages.reports.tableHead.reports")}
            </p>

            <div className="d-flex align-items-center justify-content-between gap-4 flex-wrap ">
              <div className="position-relative">
                <img
                  src={inputSearch}
                  alt=""
                  className="position-absolute"
                  style={{
                    left: "7px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <Form.Control
                  className="w-100 ps-5"
                  type="text"
                  placeholder={t("Qutation.search") as string}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div>
                <Button
                  className="prt_submit_link w-100 "
                  style={{ backgroundColor: "#0D61BB", fontWeight: "600" }}
                  onClick={handleAddAnother}
                >
                  {create ? (
                    <div
                      className={`d-flex justify-content-center align-items-center`}
                    >
                      <Spinner
                        as="span"
                        animation="grow"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        variant="primary"
                      />
                      {t("loadTemplate.loading")}
                    </div>
                  ) : (
                    <>
                      {t("pages.reports.tableHead.createNewReport")}
                      <span className="d-none d-lg-block d-md-block ms-2"></span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="report-table-responsive">
            <Table
              className="table shadow-sm mt-2"
              // responsive
            >
              <thead
                className="rounded-5"
                style={{
                  borderRadius: "10px",
                  position: "sticky",
                  top: "0",
                  zIndex: "100",
                }}
              >
                <tr>
                  <th
                    className="rounded-start p-3 ps-4"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.SID")}
                  </th>

                  <th
                    className="p-3"
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.reportFile")}
                  </th>
                  <th
                    className="p-3"
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.status")}
                  </th>
                  <th
                    className="p-3"
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.region")}
                  </th>
                  <th
                    className="p-3"
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.modifiedAt")}
                  </th>

                  <th
                    className="p-3"
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.paymentoption")}
                  </th>

                  <th
                    className="p-3"
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {t("pages.reports.tableHead.amount")}
                  </th>

                  <th
                    scope="col"
                    style={{
                      backgroundColor: "#0D61BB",
                      color: "white",
                      textAlign: "center",
                    }}
                    className="action-button-column rounded-end p-3"
                  >
                    {t("pages.reports.tableHead.action")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {currentItems?.length > 0 ? (
                  currentItems?.map((item: ReportOverview, index: number) => (
                    <tr key={item.id}>
                      <td
                        className="memory-size-column ms-2"
                        style={{ textAlign: "center" }}
                      >
                        {updateLoading && editingItemId === item.id ? (
                          <ButtonLoader fullPage={false} />
                        ) : (
                          <div>
                            <InlineEdit
                              value={item.containerName}
                              defaultValue={"Manually Entered"}
                              onChange={(e) =>
                                handleReportNameChange(item.id, e)
                              }
                              editable={item?.isEdit}
                              setEditable={setEditable}
                              reportData={reportData}
                              setReportData={setReportData}
                              reportId={item.id}
                              isCompleted={item.totalAmount}
                            />
                          </div>
                        )}
                      </td>

                      <td
                        className="text-center"
                        style={{ textAlign: "center" }}
                      >
                        {item?.platform}
                      </td>

                      <td className="status" style={{ textAlign: "center" }}>
                        <p
                          className="rounded-pill p-2 badge text-center"
                          style={{
                            backgroundColor:
                              item.status === "Completed"
                                ? "rgba(79, 193, 35, 0.5)"
                                : "rgba(255, 172, 6, 0.2)",
                            color:
                              item.status === "Completed"
                                ? "#4FC123"
                                : "#FFAC06",
                          }}
                        >
                          {item.status}
                        </p>
                      </td>

                      <td
                        className="memory-size-column"
                        style={{ textAlign: "center" }}
                      >
                        {(() => {
                          const region = reportsData?.regions?.find(
                            (region: any) => region.id === item.primaryRegionId
                          );

                          if (region) {
                            return region.code;
                          } else {
                            // No matching region found, handle it accordingly
                            return ""; // or any other default value
                          }
                        })()}
                      </td>

                      <td style={{ textAlign: "center" }}>
                        {item?.updatedAt === null
                          ? formatTimestamp(
                              parseInt(item.updatedAt),
                              "MM/dd/yyyy hh:mm:ss a"
                            )
                          : new Date(parseInt(item.updatedAt))
                              .toLocaleDateString("en-US", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })
                              .replace(",", "")}
                      </td>

                      <td
                        className="status-payment"
                        style={{ textAlign: "center" }}
                      >
                        {item?.paymentPlan}
                      </td>

                      <td
                        className="status-payment"
                        style={{ textAlign: "center" }}
                      >
                        {item?.totalAmount
                          ? formatAmount(item.totalAmount)
                          : "$0.00"}
                      </td>

                      <td
                        className="action-button"
                        style={{ textAlign: "center" }}
                      >
                        {item.status == "Completed" && (
                          <Button
                            title="Compare"
                            variant="outline-primary"
                            type="button"
                            size="sm"
                            onClick={() => handleCompareClick(item.id)}
                          >
                            <FontAwesomeIcon icon={faCodeCompare} />
                          </Button>
                        )}
                        <Button
                          title="Delete"
                          variant="outline-danger"
                          type="button"
                          size="sm"
                          onClick={() => openDeleteModal(item.id)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center" }}>
                      {t("pages.notFound.norecordfound")}
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>

          {totalPages > 1 && (
            <Pagination>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <Pagination.Item
                    key={page}
                    active={page === currentPage}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </Pagination.Item>
                )
              )}
            </Pagination>
          )}

          <DeleteModal
            title={t("errorMessages.Report")}
            showModal={showDeleteModal}
            closeModal={closeDeleteModal}
            handleDelete={handleDelete}
            loading={deleteLoading}
          />
        </div>
        {showDefaultConfig && <DefaultConfig />}
      </div>
    </>
  );
};

export default ReportsPage;
