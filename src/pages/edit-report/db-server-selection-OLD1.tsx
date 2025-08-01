// // import { CloudVendor, UsageType } from 'entities/enums';
// import { CloudVendor, UsageType, OperatingSystem, PaymentOptionAzure, PurchaseOptionAzure, TierOptionsAzure, OsLicenseModel, GcpOperatingSystem } from 'entities/enums';
// import { CloudOptionsModel, InstanceModel } from 'entities/models';
// import { CustomButton, Loader, SizingStats } from 'components';
// import { Region } from 'entities/models/report';
// import { Option } from "entities/models";
// import React, { ChangeEvent, useState } from 'react';
// import { Button, Card, Col, Form, OverlayTrigger, Popover, Row } from 'react-bootstrap';
// import { useTranslation } from 'react-i18next';
// import { convertFileSize } from 'utils';
// import InstanceSelect from './instance-select';
// import RecommendationAlert from './reccomendation-alert';
// import { faInfoCircle } from '@fortawesome/free-solid-svg-icons';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { Spinner } from "react-bootstrap";
// import { LinuxTypeModel, WindowsTypeModel } from 'entities/enums/gcp-os-license-model.enum';
// import CustomSelect from 'components/ui-elements/custom-select';
// import { faPlus } from '@fortawesome/free-solid-svg-icons';
// import { SizingReportUpload } from 'components';
// import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";
// import MultipleReportUpload from 'components/ui-elements/sizing-report-upload/multiple-report-upload';
// import { IDBServerChange, IDBServerDelete } from './edit-report-page1';

// interface IDbServerProps {
//    instanceData?: any,
//    id: number;
//    handleChangeDBServer: (data: IDBServerChange) => void;
//    handleDelete: (data: IDBServerDelete) => void;
//    onDBServerCopy: () => void;
//    server?: any,
//    gcpserver?: any,
//    gcpserverInstance?: any,
//    dbserverInstance?: any,
//    dbinstance?: any,
//    dbinstanceData?: any,
//    sizingReportId: string | undefined,
//    primaryRegion: Region | null,
//    backupRegion: Region | null,
//    options: CloudOptionsModel | null,
//    cloudVendor: CloudVendor | null,
//    primaryDBServerInstance: InstanceModel | null,
//    setPrimaryDBServerInstance: React.Dispatch<React.SetStateAction<any>>,
//    setBackupDBServerInstance: React.Dispatch<React.SetStateAction<any>>,
//    setDBServerInstance: React.Dispatch<React.SetStateAction<any>>
//    setgcpServerInstance: React.Dispatch<React.SetStateAction<any>>
//    setReportDetails: React.Dispatch<React.SetStateAction<any>>
// }

// const DbServerSelection = ({
//    id, handleDelete,
//    handleChangeDBServer,
//    onDBServerCopy,
//    server,
//    gcpserver,
//    instanceData, gcpserverInstance, setgcpServerInstance,
//    dbinstance,
//    dbserverInstance,
//    dbinstanceData,
//    cloudVendor,
//    primaryRegion,
//    backupRegion,
//    primaryDBServerInstance,
//    setPrimaryDBServerInstance,
//    setDBServerInstance, sizingReportId, setReportDetails

// }: IDbServerProps) => {

//    // DB Server selection states
//    const { t } = useTranslation();

//    const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {

//       const selectedValue = e?.target?.value;
//       if (cloudVendor === 'GCP') {
//          setgcpServerInstance((prev: any) => ({
//             ...prev,
//             osLicenseModel: (gcpserverInstance.operatingSystem === GcpOperatingSystem.RHEL
//                //  || gcpserverInstance.operatingSystem === GcpOperatingSystem.RHEL_SAP_WITH_HA_UPDATE_SERVICES
//                || gcpserverInstance.operatingSystem === GcpOperatingSystem.SLES || gcpserverInstance.operatingSystem === GcpOperatingSystem.SLES_12_SAP || gcpserverInstance.operatingSystem === GcpOperatingSystem.SLES_15_SAP) ? OsLicenseModel.BRING_YOUR_OWN_LICENSE : prev.osLicenseModel,
//             [e?.target?.name]: selectedValue,

//          }));
//       }
//       else {

//          setDBServerInstance((prev: any) => ({
//             ...prev,
//             [e?.target?.name]: selectedValue
//          }));
//          // if (selectedValue === OperatingSystem.WINDOWS) {
//          //    setDBServerInstance((prev: any) => ({
//          //       ...prev,
//          //       osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
//          //       [e?.target?.name]: selectedValue
//          //    }));
//          // }
//       }
//    }
//    const osLicenseModelOptions: Option[] = [{
//       label: 'Bring Your Own License',
//       value: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
//    }, {
//       label: 'No License Required',
//       value: OsLicenseModel.NO_LICENSE_REQUIRED,
//    }];

//    return (
//       <Row>
//          <Col className="mb-3">
//             {/* <SizingStats sizingReportId={cloudVendor === 'GCP' ? gcpserver?.sizingReport : server?.sizingReport} editStepper={true} setReportDetails={setReportDetails} /> */}
//             <Card>
//                <Card.Header>
//                   <div className="cloud-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                      <div>
//                         {t("pages.reports.editReport.dbServerSelection")}
//                      </div>
//                      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
//                         <Form.Select
//                            name="operatingSystem"
//                            value={cloudVendor === "GCP" ? gcpserver?.gcpserverInstance?.operatingSystem : server?.dbserverInstance?.operatingSystem}
//                            onChange={(e) => {
//                               handleChangeDBServer({
//                                  id: id,
//                                  key: "operatingSystem",
//                                  value: e?.target.value,
//                               });
//                            }}
//                            style={{ width: "200px" }}
//                         >
//                            {cloudVendor === "GCP" ? (
//                               Object.entries(GcpOperatingSystem).map(([key, val]) => (
//                                  <option key={val} value={val}>
//                                     {val}
//                                  </option>
//                               ))
//                            ) : (
//                               Object.entries(OperatingSystem).map(([key, val]) => (
//                                  <option key={val} value={val}>
//                                     {val}
//                                  </option>
//                               ))
//                            )}
//                         </Form.Select>

//                         <div style={{ display: "flex", justifyContent: "flex-end", marginLeft: "10px" }}>
//                            <span>
//                               {id !== 1 && (
//                                  <FontAwesomeIcon
//                                     icon={faCircleXmark}
//                                     size="lg"
//                                     className="fa-light"
//                                     style={{ color: "#0d6efd", cursor: "pointer" }}
//                                     onClick={() => {
//                                        handleDelete({
//                                           id: id,
//                                           sizingReportId: cloudVendor === "GCP" ? gcpserver?.sizingReport : server?.sizingReport,
//                                        });
//                                     }}
//                                  />
//                               )}
//                            </span>
//                         </div>
//                      </div>
//                   </div>
//                </Card.Header>
//                <Card.Body>
//                   <Form.Group className="mb-3">
//                      {dbinstance &&
//                         <div className={`d-flex justify-content-center align-items-center`}>
//                            <div className='instance-type'>
//                               <>
//                                  <Spinner
//                                     as="span"
//                                     animation="grow"
//                                     size="sm"
//                                     role="status"
//                                     aria-hidden="true"
//                                     variant="primary"
//                                  />
//                                  Loading...
//                               </>
//                            </div>
//                         </div>
//                      }
//                      <InstanceSelect
//                      context="dbInstance"
//                         id="databaseInstanceSelect"
//                         label={t('pages.reports.dbServerSelection.databaseInstanceType')}
//                         toolTipText='Tooltip Info'
//                         usage={UsageType.HANA_INSTANCE}
//                         region={primaryRegion}
//                         disabled={!cloudVendor || !primaryRegion || dbinstance}
//                         value={cloudVendor === 'GCP' ? gcpserver?.primaryDBServerInstance : server?.primaryDBServerInstance}
//                         onChange={(data) => {
//                            handleChangeDBServer({
//                               id: id,
//                               key: "primaryDBServerInstance",
//                               value: data,
//                            })
//                         }
//                         }
//                         options={instanceData}
//                      />
//                      {dbinstanceData?.dbServerRecommendation?.primary && (
//                         <div className='instance-type'>
//                            <Form.Text>
//                               <>
//                                  {t('pages.reports.dbServerSelection.minimumInstanceTypeIs')}&nbsp;
//                                  <Button variant="link" size="sm" onClick={() => setPrimaryDBServerInstance(dbinstanceData?.dbServerRecommendation?.primary)}>
//                                     {dbinstanceData?.dbServerRecommendation?.primary?.code}
//                                  </Button>
//                               </>
//                            </Form.Text>
//                            {
//                               server?.primaryDBServerInstance && <div className='cpu-count'>
//                                  <Form.Text>
//                                     <>
//                                        {t('pages.reports.dbServerSelection.cpuCount')}&nbsp;
//                                        <strong>
//                                           {server?.primaryDBServerInstance?.vcpu}&nbsp;
//                                        </strong>
//                                        &&nbsp;
//                                     </>
//                                  </Form.Text>
//                                  <Form.Text>
//                                     <>
//                                        {t('pages.reports.dbServerSelection.memorySize')}&nbsp;
//                                        <strong>
//                                           {`${convertFileSize(server?.primaryDBServerInstance?.memory)}`}
//                                        </strong>
//                                     </>
//                                  </Form.Text>
//                               </div>
//                            }

//                         </div>
//                      )}
//                      <RecommendationAlert
//                         primaryRegion={primaryRegion}
//                         backupRegion={backupRegion}
//                         recommendation={dbinstanceData?.dbServerRecommendation}
//                      />
//                      {cloudVendor !== 'GCP' && cloudVendor !== 'AZURE' ?
//                         //server?.dbserverInstance?.operatingSystem === OperatingSystem.WINDOWS &&
//                         <Row>
//                            <Col>
//                               <Form.Group className="mb-3">
//                                  <CustomSelect name='osLicenseModel'
//                                     value={server?.dbserverInstance?.osLicenseModel}
//                                     toolTipText='Tooltip Info'
//                                     applystyle={true}
//                                     label={t('pages.reports.instanceSelection.osLicenseModel')}
//                                     // onChange={(e) => onSelect(e)}
//                                     onChange={(e) => {
//                                        handleChangeDBServer({
//                                           id: id,
//                                           key: "osLicenseModel",
//                                           value: e?.target.value,
//                                        })
//                                     }
//                                     }
//                                     options={osLicenseModelOptions} />
//                               </Form.Group>

//                            </Col>
//                            <Col>
//                            </Col>
//                         </Row>
//                         :
//                         <Row>
//                            {(
//                               gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2008
//                               || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2012
//                               || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2016
//                               || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2019
//                               || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2022

//                               || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.RHEL
//                               //  gcpserverInstance.operatingSystem === GcpOperatingSystem.RHEL_SAP_WITH_HA_UPDATE_SERVICES ||
//                               || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.SLES || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.SLES_12_SAP || gcpserver?.gcpserverInstance.operatingSystem === GcpOperatingSystem.SLES_15_SAP

//                            ) &&
//                               <>
//                                  <Col>
//                                     <Form.Group className="mb-3">
//                                        <CustomSelect name='osLicenseModel'
//                                           value={gcpserver?.gcpserverInstance?.osLicenseModel}
//                                           toolTipText='Tooltip Info'
//                                           label={t('pages.reports.instanceSelection.osLicenseModel')}
//                                           applystyle={true}
//                                           onChange={(e) => {
//                                              handleChangeDBServer({
//                                                 id: id,
//                                                 key: "osLicenseModel",
//                                                 value: e?.target.value,
//                                              })
//                                           }
//                                           }
//                                           options={osLicenseModelOptions} />
//                                     </Form.Group>

//                                  </Col>
//                                  <Col>
//                                  </Col>
//                               </>}
//                         </Row>
//                      }
//                   </Form.Group>
//                </Card.Body>
//             </Card>
//          </Col>

//       </Row>
//    );
// };

// export default DbServerSelection;

export const DbServerSelection= () => {
  return (
    <div>db-server-selection-OLD1</div>
  )
}