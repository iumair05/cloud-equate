// // import { CloudVendor, UsageType } from 'entities/enums';
// import { CloudVendor, UsageType, OperatingSystem, PaymentOptionAzure, PurchaseOptionAzure, TierOptionsAzure, OsLicenseModel, GcpOperatingSystem } from 'entities/enums';
// import { CloudOptionsModel, InstanceModel } from 'entities/models';
// import { CustomButton, Loader, ManualInputModal, SizingStats } from 'components';
// import { Region } from 'entities/models/report';
// import { Option } from "entities/models";
// import React, { ChangeEvent, useState } from 'react';
// import { Button, Card, Col, Form, OverlayTrigger, Popover, Row, Tab, Tabs } from 'react-bootstrap';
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
// import { IDBServerChange, IDBServerDelete, IDBServerChang,IDBCopy,IDBDeleteCopy} from './edit-report-page1';
// import DbServerSelection from './db-server-selection';
// import ManualAddSID from 'components/modal/manual-Input/manual-add-sid';

// interface IDbServerProps {
//    instanceData?: any,
//    // id: number;
//    appServerInstanceData?: any,
//    handleChangeDBServer: (data: IDBServerChang) => void;
//    handleDelete: (data: IDBServerDelete) => void;
//    onDBServerCopy: () => void;
//    server?: any,
//    // gcpserver?: any,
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
//    showManualInputModal:any,
//    setShowManualInputModal: React.Dispatch<React.SetStateAction<any>>
//    setPrimaryDBServerInstance: React.Dispatch<React.SetStateAction<any>>,
//    setBackupDBServerInstance: React.Dispatch<React.SetStateAction<any>>,
//    setDBServerInstance: React.Dispatch<React.SetStateAction<any>>
//    setgcpServerInstance: React.Dispatch<React.SetStateAction<any>>
//    setReportDetails: React.Dispatch<React.SetStateAction<any>>,
//    dbServer: any;
//    dbHaCount: any;
//    setdbHaCount: React.Dispatch<React.SetStateAction<any>>
//    detailConfigs: any,
//    ContainerId:any,
//    setShowReportNamemodal:any;
//    handleCopySID: (data: IDBCopy)=>void;
//    handleAddSID:(data: IDBCopy)=>void;
//    handleDeleteSID:(data: IDBDeleteCopy)=>void;
//    detailConfig:any,
// }

// const DetailConfig = ({
//    // id,
//     handleDelete, dbServer, detailConfigs,handleCopySID,handleAddSID,handleDeleteSID,
//    appServerInstanceData,ContainerId,showManualInputModal, setShowManualInputModal,
//    handleChangeDBServer,
//    onDBServerCopy, dbHaCount, setdbHaCount,
//    server,setShowReportNamemodal,
//    // gcpserver,
//    instanceData, gcpserverInstance, setgcpServerInstance, setBackupDBServerInstance,
//    dbinstance,
//    dbserverInstance,
//    dbinstanceData,
//    cloudVendor,
//    primaryRegion,
//    detailConfig,
//    backupRegion,
//    primaryDBServerInstance,
//    setPrimaryDBServerInstance,
//    setDBServerInstance, sizingReportId, setReportDetails, options

// }: IDbServerProps) => {

//    // DB Server selection states
//    const { t } = useTranslation();
//    // const [showManualInputModal, setShowManualInputModal] = useState(false);

//    const handleCloseModal = () => {
//       setShowManualInputModal(false);
//       // handleUploadServerCopy();
//     };

//     const handleCreateNew = (Id: string) => {
//       setShowManualInputModal(false);
//       // handleUploadServerCopy(Id);
//     };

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
//       //    if (selectedValue === OperatingSystem.WINDOWS) {
//       //       setDBServerInstance((prev: any) => ({
//       //          ...prev,
//       //          osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
//       //          [e?.target?.name]: selectedValue
//       //       }));
//       //    }
//       // }
//    }
//    const osLicenseModelOptions: Option[] = [{
//       label: 'Bring Your Own License',
//       value: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
//    }, {
//       label: 'No License Required',
//       value: OsLicenseModel.NO_LICENSE_REQUIRED,
//    }];
//    return (
//       <Row style={{ marginTop: '20px' }}>
//          {/* <Card>
//             <Card.Header>
//                <div className="cloud-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                   <div>
//                      {gcpserver?.tierName}
//                   </div>
//                </div>
//             </Card.Header>
//             {gcpserver?.SizingReports?.map((server: any) =>

//                <DbServerSelection
//                   id={server}
//                   detailConfigs={detailConfigs}
//                   gcpserver={server}
//                   appServerInstanceData={appServerInstanceData}
//                   handleChangeDBServer={handleChangeDBServer}
//                   onDBServerCopy={onDBServerCopy}
//                   handleDelete={handleDelete}
//                   instanceData={instanceData}
//                   dbinstanceData={dbinstanceData}
//                   dbHaCount={dbHaCount}
//                   setdbHaCount={setdbHaCount}
//                   sizingReportId={sizingReportId}
//                   cloudVendor={cloudVendor}
//                   landscapeId={gcpserver?.tierName}
//                   options={options}
//                   primaryRegion={primaryRegion}
//                   backupRegion={backupRegion}
//                   primaryDBServerInstance={primaryDBServerInstance}
//                   setPrimaryDBServerInstance={setPrimaryDBServerInstance}
//                   dbServer={dbServer}
//                   setBackupDBServerInstance={setBackupDBServerInstance}
//                   dbinstance={dbinstance}
//                   gcpserverInstance={gcpserverInstance}
//                   setgcpServerInstance={setgcpServerInstance}
//                   dbserverInstance={dbserverInstance}
//                   setDBServerInstance={setDBServerInstance}
//                   setReportDetails={setReportDetails}
//                   showManualInputModal={showManualInputModal}
//                   setShowManualInputModal={setShowManualInputModal}
//                   setShowReportNamemodal={setShowReportNamemodal}
//                   handleCopySID={handleCopySID}
//                   handleAddSID={handleAddSID}
//                   handleDeleteSID={handleDeleteSID}
//                />
//             )}
//          </Card> */}
//          {/* <ManualAddSID
//         title={""}
//         handleDelete={() => {
//           // Implement your delete logic here
//         }}
//         showModal={showManualInputModal}
//         closeModal={handleCloseModal}
//         loading={false}
//       //   savemodal={(id) => handleCreateNew(id)}
//         ContainerId={ContainerId}
//       /> */}
//       </Row>
//    );
// };

// export default DetailConfig;
export default function DetailConfig() {
  return <div>detail-config</div>;
}
