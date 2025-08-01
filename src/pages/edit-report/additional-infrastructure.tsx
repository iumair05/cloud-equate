import React, { useCallback, useEffect, useState } from "react";
import { Accordion, Button, Form, Modal, Spinner } from "react-bootstrap";
import InstanceSelect from "./instance-select";
import { CloudVendor, UsageType } from "entities/enums";
import { Region } from "entities/models/report";
import { useTranslate } from "hooks";
import { STORAGE_CODE } from "graphql/queries/report.query";
import {
  storageType_AWS,
  storageType_AZURE,
  storageType_GCP,
} from "entities/enums/storage-type";
import { allowOnlyNumbers } from "utils/allow-only-numbers";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrashCan,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { IDBServerChange } from "entities/models/edit-report.model";
import { Disk, DiskCode, formatDiskLabel } from "./db-server-selection";
import {
  ADD_OTHER_INFRASTRUCTURE_MUTATION,
  DELETE_INFRASTRUCTURE_MUTATION,
} from "graphql/mutations";
import { useMutation, useQuery } from "@apollo/client";
import { useParams } from "react-router-dom";
import { StorageSelect } from "./StorageSelect";
import { toast } from "react-toastify";

import CustomTableHeader from "./custom-table-header";
import Save from "assets/icons/Save";
import DeleteModal from "components/modal/delete-modal";

interface AdditionalInfrastructureProps {
  instanceData?: any;
  primaryRegion: Region | null;
  cloudVendor: CloudVendor | null;
  gcpserver?: any;
  server?: any;
  appServerInstanceData?: any;
  detailConfig?: any;
  setDetailConfig: React.Dispatch<React.SetStateAction<any>>;
}
interface OtherInfrastructureItem {
  id?: string;
  primaryDBServerInstance: {
    code: string;
    memory: string;
    vcpu: string;
  };
  storageSpace: number | null;
  storageType: string | null;
  storageCode: string | null;
  operatingSystem: string;
  count: number;
  isSaved: boolean;
}
type StorageOptions = {
  [key: string]: string;
};

// Define the structure for errors object
interface errors {
  [key: string]: string;
}

const AdditionalInfrastructure = ({
  instanceData,
  primaryRegion,
  cloudVendor,
  detailConfig,
  setDetailConfig,
}: AdditionalInfrastructureProps) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRowForDeletion, setSelectedRowForDeletion] =
    useState<number>();
  const [savedStates, setSavedStates] = useState<boolean[]>([]);

  const [loadingStates, setLoadingStates] = useState<{
    [key: number]: boolean;
  }>({});
  const [
    deleteAdditionalInfrastructure,
    { data: deleteData, loading: deleteLoading },
  ] = useMutation(DELETE_INFRASTRUCTURE_MUTATION);

  const [addOtherInfrastructure, { data, loading, error }] = useMutation(
    ADD_OTHER_INFRASTRUCTURE_MUTATION
  );
  const { id } = useParams();
  const [otherInfrastructure, setOtherInfrastructure] = useState<
    OtherInfrastructureItem[]
  >([]);
  const [vendor, setVendor] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const getStorageTypeOptions = (vendor: string): string => {
    switch (cloudVendor) {
      case "AWS":
        return "SSD";
      case "GCP":
        return "SSD";
      case "AZURE":
        return "SSD";
      default:
        return "";
    }
  };
  const t = useTranslate();
  const storageTypeOptions: string = getStorageTypeOptions(vendor);

  const getDefaultStorageCode = useCallback(() => {
    switch (cloudVendor) {
      case "AWS":
        return "gp2";
      case "GCP":
        return "Balanced provisioned";
      case "AZURE":
        return "P4 LRS";
      default:
        return "";
    }
  }, [cloudVendor]);

  useEffect(() => {
    const fetchData = async () => {
      const defaultStorageCode = getDefaultStorageCode();
      const otherInfrastructureConfig = detailConfig.find(
        (item: any) => item.tierName === "Other Infrastructure"
      );

      if (
        otherInfrastructureConfig &&
        otherInfrastructureConfig?.otherInfrastructure?.length > 0
      ) {
        setOtherInfrastructure(
          otherInfrastructureConfig.otherInfrastructure.map((item: any) => ({
            primaryDBServerInstance: {
              code: item.serverInstance,
              memory: String(item.ram),
              vcpu: String(item.cpu),
            },
            ...item,
            isSaved: true,
          }))
        );
      } else {
        setOtherInfrastructure([
          {
            primaryDBServerInstance: { code: "", memory: "", vcpu: "" },
            storageSpace: null,
            storageType: null,
            storageCode: null,
            // storageSpace: "",
            // storageType: "size",
            // storageCode: defaultStorageCode,
            operatingSystem: "SUSE",
            count: 1,
            isSaved: false,
          },
        ]);
      }
    };

    fetchData();
  }, []);

  const addOtherInfrasturcture1 = () => {
    const vendor = cloudVendor;
    let defaultStorageCode = "";
    if (vendor === "GCP") {
      defaultStorageCode = "Balanced provisioned";
    } else if (vendor === "AWS") {
      defaultStorageCode = "gp2";
    } else if (vendor === "AZURE") {
      defaultStorageCode = "P4 LRS";
    }
    const newRow = {
      primaryDBServerInstance: { code: "", memory: "", vcpu: "" },
      containerId: "",
      cpu: 0,
      id: "",
      ram: 0,
      serverInstance: "",
      // storageType: "size",
      // storageCode: defaultStorageCode,
      storageSpace: null,
      storageType: null,
      storageCode: null,
      operatingSystem: "SUSE",
      count: 1,
      isSaved: false,
    };
    setOtherInfrastructure([...otherInfrastructure, newRow]);

    setSavedStates([...savedStates, false]);
    const newLoadingStateIndex = Object.keys(loadingStates)?.length;
    setLoadingStates({ ...loadingStates, [newLoadingStateIndex]: false });
  };

  const addEmptyRow = () => {
    const defaultStorageCode = getDefaultStorageCode();
    const newRow = {
      primaryDBServerInstance: { code: "", memory: "", vcpu: "" },
      // storageSpace: "",
      // storageType: "size",
      // storageCode: defaultStorageCode,
      storageSpace: null,
      storageType: null,
      storageCode: null,
      operatingSystem: "SUSE",
      count: 1,
      isSaved: false,
    };
    setOtherInfrastructure([newRow]);
  };
  const deleteOtherInfrastructure = (index: number) => {
    setLoadingStates((prev) => ({ ...prev, [index]: true }));
    const rowToDelete = otherInfrastructure[index];

    // Ensure you have an ID to use for deletion
    if (!rowToDelete.id) {
      toast.error("Cannot delete this row because it does not have an ID.");
      return;
    }

    deleteAdditionalInfrastructure({
      variables: { aid: rowToDelete.id },
    })
      .then((response) => {
        if (response.data.deleteAdditionalInfrastructure.success) {
          const updatedRows = otherInfrastructure.filter(
            (_, idx) => idx !== index
          );
          setOtherInfrastructure(updatedRows);
          toast.success(t("errorMessages.recorddelete"));
          if (updatedRows?.length === 0) {
            addEmptyRow();
          }
        } else {
          toast.error("Failed to delete the row.");
        }
      })
      .catch((error) => {
        console.error("Error deleting row:", error);
        toast.error("An error occurred while deleting the row.");
      })
      .finally(() => {
        setLoadingStates((prev) => ({ ...prev, [index]: false }));
      });
  };

  const { data: StorageData } = useQuery(STORAGE_CODE);
  const [options, setOptions] = useState<
    { label: string; type: string; code: string }[]
  >([]);
  useEffect(() => {
    const seenCodes = new Set<string>();

    const options = (
      StorageData?.getDisksCode?.filter(
        (disk: Disk) => disk.vendor === cloudVendor
      ) || []
    )
      .filter((disk: Disk) => {
        // Check if the code has been seen before
        if (seenCodes.has(disk.code)) {
          return false;
        } else {
          seenCodes.add(disk.code);
          return true;
        }
      })
      .map((disk: Disk) => ({
        label: `${formatDiskLabel(disk.code, disk.vendor)}`,
        type: disk.type,
        code: disk.code,
      }))
      .sort(
        (
          a: { code: string; type: string },
          b: { code: string; type: string }
        ) => a.code.localeCompare(b.code)
      );

    setOptions(options);
  }, [StorageData, cloudVendor]);

  const updateDetailConfigWithOtherInfrastructure = (transformedRow: any) => {
    setDetailConfig((prevConfig: any) =>
      prevConfig.map((config: any) => {
        if (config.tierName === "Other Infrastructure") {
          return {
            ...config,
            otherInfrastructure: config.otherInfrastructure.map(
              (infrastructure: any) => {
                if (infrastructure.id === transformedRow.id) {
                  // Update only the corresponding keys from transformedRow
                  return {
                    ...infrastructure,
                    cpu: transformedRow.cpu,
                    serverInstance: transformedRow.primaryDBServerInstance.code,
                    storageCode: transformedRow.storageCode,
                    storageSpace: transformedRow.storageSpace,
                    storageType: transformedRow.storageType,
                    operatingSystem: transformedRow.operatingSystem,
                    ram: transformedRow.ram,
                    count: transformedRow.count,
                  };
                }
                return infrastructure;
              }
            ),
          };
        }
        return config;
      })
    );
  };
  const handleAdditionalInfrastructure = (
    data: IDBServerChange,
    index: number
  ) => {
    setOtherInfrastructure((currentRows) =>
      currentRows.map((row, rowIndex) => {
        if (rowIndex === index) {
          let updatedRow = {
            ...row,
            [data.key]: data.value,
          };

          if (data.key === "storageType") {
            const [storageType, storageCode] = data.value.split(",");
            updatedRow = {
              ...row,
              storageType: storageType,
              storageCode: storageCode,
            };
          } else if (data.key === "storageSpace") {
            updatedRow = {
              ...row,
              storageSpace: Number(data.value),
            };
          }

          updateDetailConfigWithOtherInfrastructure(updatedRow);
          return updatedRow;
        }
        return row;
      })
    );
  };

  const validateAndSaveRow = (index: any) => {
    const row = otherInfrastructure[index];
    let errors = {};
    let errorMsg = "";
    let hasError = false;

    if (!row?.primaryDBServerInstance?.code) {
      //@ts-ignore
      errors["primaryDBServerInstance.code"] =
        (t("errorMessages.adError") as string) + "\n";
      errorMsg += (t("errorMessages.adError") as string) + "\n";
      <br />;
    }
    // if (!row?.storageSpace) {
    //   //@ts-ignore
    //   errors["storageSpace"] =t("errorMessages.storageError") as string ;
    //   errorMsg += t("errorMessages.storageError") as string + " ";
    // }

    // Check if there are any errors
    if (Object.keys(errors)?.length > 0) {
      setValidationErrors({ ...validationErrors, [index]: errors });
      setErrorMessage(errorMsg);
      return; // Stop the save operation
    } else {
      setValidationErrors({ ...validationErrors, [index]: {} });
      saveRow(index);
      setErrorMessage("");
    }
  };

  const saveRow = (index: any) => {
    const rowToSave = otherInfrastructure[index];
    const defaultStorageCode = getDefaultStorageCode();
    // if (!rowToSave.primaryDBServerInstance.code || !rowToSave.storageSpace) {

    //   toast.error("Please fill in all fields before saving.");
    //   return;
    // }

    setLoadingStates((prev) => ({ ...prev, [index]: true }));

    const input = {
      containerId: id,

      cpu: +rowToSave.primaryDBServerInstance.vcpu,
      operatingSystem: rowToSave.operatingSystem,
      ram: +rowToSave.primaryDBServerInstance.memory,
      serverInstance: rowToSave.primaryDBServerInstance.code,
      // storageSpace: null,
      // storageType: null,
      // storageCode: null,
      storageCode: rowToSave.storageCode,
      storageSpace: +(rowToSave.storageSpace ?? 0),
      storageType: rowToSave.storageType,
      count: +rowToSave.count,
    };

    addOtherInfrastructure({
      variables: {
        input,
      },
    }).then((response) => {
      const { id, serverInstance, containerId, cpu, ram } =
        response.data.addOtherInfrastructure;
      setErrorMessage("");
      setOtherInfrastructure((current) => {
        return current.map((item, idx) =>
          idx === index
            ? {
                ...item,
                isSaved: true,
                id: id,
                serverInstance: serverInstance,
                containerId: containerId,
                cpu: cpu,
                ram: ram,
              }
            : item
        );
      });
      setDetailConfig((prevConfig: any) => {
        return prevConfig.map((tier: any) => {
          if (tier.tierName === "Other Infrastructure") {
            return {
              ...tier,
              otherInfrastructure: [
                ...tier.otherInfrastructure,
                {
                  id,
                  serverInstance,
                  containerId,
                  cpu,
                  ram,
                  operatingSystem: rowToSave.operatingSystem,
                  storageCode: rowToSave.storageCode,
                  storageSpace: rowToSave.storageSpace,
                  storageType: rowToSave.storageType,
                  count: rowToSave.count,
                },
              ],
            };
          }
          return tier;
        });
      });
      toast.success(t("errorMessages.recordsave"));
      setLoadingStates((prev) => ({ ...prev, [index]: false }));
    });
  };

  return (
    <div>
      <Accordion defaultActiveKey={["0"]} alwaysOpen>
        <>
          <Accordion.Item eventKey="0">
            <Accordion.Header
              style={{
                color: "white",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ flex: 1 }} className="accordian-heads"></div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginTop: "9px",
                }}
              ></div>
            </Accordion.Header>

            <Accordion.Body
              className="accordion-body"
              style={{ height: "240px" }}
            >
              <div style={{ height: "166px", overflow: "auto" }}>
                <table className="table">
                  <CustomTableHeader />
                  <tbody
                    className="dashboard-font-Size"
                    style={{
                      borderRadius: "0px 0px 10px 10px",
                      border: "1px solid #E3E3E3",
                      height: "50px",
                      backgroundColor: "#FFF",
                    }}
                  >
                    {otherInfrastructure.map(
                      (row: OtherInfrastructureItem, index: number) => (
                        <tr style={{ verticalAlign: "middle" }} key={index}>
                          <td className="dashboard-font-Size">
                            <InstanceSelect
                              //@ts-ignore
                              // prettier-ignore
                              isInvalid={!!validationErrors[index]?.['primaryDBServerInstance.code']}
                              id="databaseInstanceSelect"
                              usage={UsageType.HANA_INSTANCE}
                              region={primaryRegion}
                              noOverlay={true}
                              context="dbInstance"
                              disabled={row.isSaved}
                              //@ts-ignore
                              value={
                                otherInfrastructure[index]
                                  .primaryDBServerInstance?.code
                              }
                              onChange={(data) => {
                                handleAdditionalInfrastructure(
                                  {
                                    id: index,
                                    key: "primaryDBServerInstance",
                                    value: data,
                                  },
                                  index
                                );
                              }}
                              options={instanceData}
                            />
                          </td>
                          <td style={{ width: "100px" }}>
                            <InstanceSelect
                              //@ts-ignore
                              // prettier-ignore

                              isInvalid={!!validationErrors[index]?.['primaryDBServerInstance.code']}
                              context="cpu"
                              id="vcpuInstanceSelect"
                              usage={UsageType.HANA_INSTANCE}
                              region={primaryRegion}
                              noOverlay={true}
                              disabled={row.isSaved}
                              //@ts-ignore
                              value={
                                otherInfrastructure[index]
                                  .primaryDBServerInstance?.vcpu
                              }
                              onChange={(data) => {
                                handleAdditionalInfrastructure(
                                  {
                                    id: index,
                                    key: "primaryDBServerInstance",
                                    value: data,
                                  },
                                  index
                                );
                              }}
                              options={instanceData}
                            />
                          </td>
                          <td>
                            <InstanceSelect
                              //@ts-ignore
                              // prettier-ignore

                              isInvalid={!!validationErrors[index]?.['primaryDBServerInstance.code']}
                              context="ram"
                              id="ramInstanceSelect"
                              toolTipText="Tooltip Info"
                              usage={UsageType.HANA_INSTANCE}
                              region={primaryRegion}
                              noOverlay={true}
                              disabled={row.isSaved}
                              //@ts-ignore
                              value={
                                otherInfrastructure[index]
                                  .primaryDBServerInstance?.memory
                              }
                              onChange={(data) => {
                                handleAdditionalInfrastructure(
                                  {
                                    id: index,
                                    key: "primaryDBServerInstance",
                                    value: data,
                                  },
                                  index
                                );
                              }}
                              options={instanceData}
                            />
                          </td>

                          <td>
                            <Form.Select
                              name="Storage Type"
                              value={`${otherInfrastructure[index].storageType},${otherInfrastructure[index].storageCode}`}
                              className=" storage storageType"
                              disabled={row.isSaved}
                              onChange={(data) => {
                                handleAdditionalInfrastructure(
                                  {
                                    id: index,
                                    key: "storageType",
                                    value: data?.target?.value,
                                  },
                                  index
                                );
                              }}
                            >
                              {" "}
                              {!row.isSaved && <option value="">Select</option>}
                              {options.map((option) => (
                                <option
                                  key={option.label}
                                  value={`${option.type},${option.code}`}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </Form.Select>
                          </td>

                          <td>
                            <div>
                              <input
                                type="text"
                                disabled={row.isSaved}
                                style={{
                                  //@ts-ignore
                                  border: validationErrors[index]?.storageSpace
                                    ? "1px solid red"
                                    : "1px solid #CBD5E0",
                                  borderRadius: "6px",
                                  width: "100px",
                                  padding: "0.375rem 0.75rem",
                                  backgroundColor: "#F7FAFC",
                                }}
                                value={
                                  otherInfrastructure[index].storageSpace ?? ""
                                }
                                onChange={(e) => {
                                  const validNumber = e.target.value.replace(
                                    /[^0-9]/g,
                                    ""
                                  );
                                  handleAdditionalInfrastructure(
                                    {
                                      id: index,
                                      key: "storageSpace",
                                      value: validNumber,
                                    },
                                    index
                                  );
                                }}
                              />
                            </div>
                          </td>
                          {/*
                          <td>
                            <Form.Select
                              name="Storage Type"
                              style={{
                                border: "1px solid  #CBD5E0",
                                borderRadius: "6px",
                                width: "110px",

                                backgroundColor: "#F7FAFC",
                              }}
                              disabled={row.isSaved}
                              value={row.storageType}
                              onChange={(e) => {
                                handleAdditionalInfrastructure({
                                  id: index,

                                  key: "storageType",
                                  value: e?.target?.value,
                                },index);
                              }}
                              
                            >
                              {Object.entries(storageTypeOptions).map(
                                ([key, val]) => (
                                  <option key={String(key)} value={String(val)}>
                                    {val}
                                  </option>
                                )
                              )}
                            </Form.Select>
                          </td>
                          <td>
                            <StorageSelect
                              name={"storageCode"}
                              value={row.storageCode}
                              disabled={row.isSaved}
                              onChange={(e) => {
                                handleAdditionalInfrastructure({
                                  id: index,

                                  key: "storageCode",
                                  value: e?.target?.value,
                                }, index);
                              }}
                              
                              cloudVendor={cloudVendor}
                            />
                          </td> */}
                          <td>
                            <input
                              style={{
                                border: "1px solid  #CBD5E0",
                                borderRadius: "6px",
                                width: "200px",
                                padding: "0.375rem 0.75rem",
                                backgroundColor: "#F7FAFC",
                              }}
                              disabled={row.isSaved}
                              type="text"
                              readOnly
                              value="SUSE"
                            />
                          </td>

                          <td>
                            <div>
                              <input
                                type="text"
                                style={{
                                  border: "1px solid  #CBD5E0",
                                  borderRadius: "6px",
                                  width: "50px",
                                  padding: "0.375rem 0.75rem",

                                  backgroundColor: "#F7FAFC",
                                }}
                                disabled={row.isSaved}
                                value={row.count}
                                onChange={(e) => {
                                  handleAdditionalInfrastructure(
                                    {
                                      id: index,
                                      key: "count",
                                      value: e?.target?.value,
                                    },
                                    index
                                  );
                                }}
                                onKeyDown={(e) => allowOnlyNumbers(e)}
                                inputMode="numeric"
                              />
                            </div>
                          </td>
                          <td>
                            {row.isSaved ? (
                              deleteLoading && loadingStates[index] ? (
                                <div
                                  className={`d-flex justify-content-center align-items-center`}
                                >
                                  <Spinner
                                    as="span"
                                    animation="grow"
                                    size="sm"
                                    role="status"
                                    aria-hidden="true"
                                    variant="danger"
                                  />
                                </div>
                              ) : (
                                <Button
                                  title="Delete"
                                  type="button"
                                  size="sm"
                                  style={{
                                    border: "1px solid  #CBD5E0",
                                    borderRadius: "6px",
                                    padding: "9px",
                                    backgroundColor: "#F7FAFC",
                                  }}
                                  disabled={loadingStates[index]}
                                  onClick={() => {
                                    setSelectedRowForDeletion(index);
                                    setShowDeleteModal(true);
                                  }}
                                >
                                  <FontAwesomeIcon
                                    icon={faTrashCan}
                                    color="red"
                                  />
                                </Button>
                              )
                            ) : loading && loadingStates[index] ? (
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
                              </div>
                            ) : (
                              <Button
                                title="Save"
                                variant="outline"
                                type="button"
                                size="sm"
                                style={{
                                  border: "1px solid  #CBD5E0",
                                  borderRadius: "6px",
                                  padding: "7px",
                                  backgroundColor: "#F7FAFC",
                                }}
                                disabled={loadingStates[index]}
                                onClick={() => validateAndSaveRow(index)}
                              >
                                <Save />
                              </Button>
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "10px",
                }}
              >
                <button
                  className="add-instance"
                  onClick={addOtherInfrasturcture1}
                >
                  {t("pages.Infrastructure.addInstance")}
                  {/* ADD INSTANCE */}
                </button>
              </div>
            </Accordion.Body>

            {errorMessage && (
              <div className="error-message">
                <FontAwesomeIcon
                  icon={faTriangleExclamation}
                  className="error-icon"
                />
                <strong>{t("errorMessages.errorInAd")}</strong>
                <ul>
                  {errorMessage
                    .split(". ")
                    .map(
                      (msg, index) => msg && <li key={index}>{msg.trim()}.</li>
                    )}
                </ul>
              </div>
            )}
          </Accordion.Item>
        </>
      </Accordion>

      <DeleteModal
        title="Instance"
        showModal={showDeleteModal}
        closeModal={() => setShowDeleteModal(false)}
        handleDelete={() => {
          if (selectedRowForDeletion !== undefined) {
            deleteOtherInfrastructure(selectedRowForDeletion);
            setShowDeleteModal(false);
          }
        }}
        loading={deleteLoading}
      />
    </div>
  );
};

export default AdditionalInfrastructure;
