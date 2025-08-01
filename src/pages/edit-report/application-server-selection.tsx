import { faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ApplicationServerSize, CloudVendor, UsageType, OperatingSystem, OsLicenseModel, GcpOperatingSystem } from 'entities/enums';
import { CloudOptionsModel, InstanceModel } from 'entities/models';
import React, { ChangeEvent, useEffect } from 'react';
import { Option } from "entities/models";
import { Region } from 'entities/models/report';
import { Button, Card, Col, Form, OverlayTrigger, Popover, Row } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { allowOnlyNumbers, convertFileSize } from 'utils';
import InstanceSelect from './instance-select';
import { CustomSelect, SizingStats } from 'components';
import { Spinner } from "react-bootstrap";
import { IDBServerChange } from "entities/models/edit-report.model";

type FormErrors = {
   applicationServerCount?: string;
   backupApplicationServerCount?: string;
};

interface IApplicationServerProps {
   id: number,
   getAppServerValue: any,
   getGcpServerValue: any,
   server?: any,
   gcpserver?: any,
   appServerInstanceData?: any,
   gcpappserverInstance?: any,
   appserverInstance?: any,
   applicationLoader?: any,
   applicationInstanceData?: any,
   backupAppServerInstance?: any,
   primaryRegion: Region | null,
   backupRegion: Region | null,
   options: CloudOptionsModel,
   cloudVendor: CloudVendor | null,
   applicationServerSize: ApplicationServerSize | undefined,
   backupApplicationServerCount: number | string,
   setApplicationServerSize: React.Dispatch<React.SetStateAction<ApplicationServerSize | undefined>>,
   primaryAppServerInstance: InstanceModel | null | undefined,
   setPrimaryAppServerInstance: React.Dispatch<React.SetStateAction<InstanceModel | null | undefined>>,
   applicationServerCount: number | string,
   setApplicationServerCount: React.Dispatch<React.SetStateAction<number | string>>,
   setBackupApplicationServerCount: React.Dispatch<React.SetStateAction<number | string>>,
   sizingReportId: string | undefined,
   // setBackupAppServerInstance: React.Dispatch<React.SetStateAction<InstanceModel | null>>
   setBackupAppServerInstance: React.Dispatch<React.SetStateAction<any>>
   errors: FormErrors,
   setResetApplicationServer: React.Dispatch<React.SetStateAction<boolean>>
   setAppServerInstance: React.Dispatch<React.SetStateAction<any>>
   setgcpAppServerInstance: React.Dispatch<React.SetStateAction<any>>
   setPrimaryAppDRServerInstance: React.Dispatch<React.SetStateAction<any>>
   setReportDetails: React.Dispatch<React.SetStateAction<any>>
   handleChangeAppServer: (data: IDBServerChange) => void;
   setSelectedCardId: React.Dispatch<React.SetStateAction<any>>
   cardLoadingStates: any;
   setCardLoadingStates: React.Dispatch<React.SetStateAction<any>>
}

const ApplicationServerSelection = ({
   getAppServerValue, getGcpServerValue,
   appServerInstanceData, gcpappserverInstance, setgcpAppServerInstance,
   applicationInstanceData, setReportDetails, setSelectedCardId,
   appserverInstance, setAppServerInstance,
   options, id, server, cardLoadingStates, setCardLoadingStates,
   primaryRegion, backupAppServerInstance, setBackupAppServerInstance,
   cloudVendor, gcpserver,
   applicationServerSize,
   backupApplicationServerCount,
   setApplicationServerSize,
   primaryAppServerInstance,
   setPrimaryAppServerInstance,
   applicationServerCount,
   setApplicationServerCount,
   setBackupApplicationServerCount,
   errors, sizingReportId,
   setResetApplicationServer,
   applicationLoader, setPrimaryAppDRServerInstance, handleChangeAppServer
}: IApplicationServerProps) => {

   const { t } = useTranslation();

   const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
      const selectedValue = e?.target?.value;
      if (cloudVendor === 'GCP') {
         setgcpAppServerInstance((prev: any) => ({
            ...prev,
            osLicenseModel: (
               // gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2008
               // || gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2012
               // || gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2016
               // || gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2019
               // || gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2022

               // || gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL
               //  || gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL_SAP_WITH_HA_UPDATE_SERVICES 
               gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES || gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES_12_SAP || gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES_15_SAP) ? OsLicenseModel.BRING_YOUR_OWN_LICENSE : prev.osLicenseModel,
            [e?.target?.name]: selectedValue,

         }));
      }
      else {
         setAppServerInstance((prev: any) => ({
            ...prev,
            [e?.target?.name]: selectedValue
         }));
         // if (selectedValue === OperatingSystem.WINDOWS) {
         //    setAppServerInstance((prev: any) => ({
         //       ...prev,
         //       osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
         //       [e?.target?.name]: selectedValue
         //    }));
         // }
      }
   }
   const osLicenseModelOptions: Option[] = [{
      label: 'Bring Your Own License',
      value: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
   }, {
      label: 'No License Required',
      value: OsLicenseModel.NO_LICENSE_REQUIRED,
   }];


   const applicationCountValidation = server?.backupApplicationServerCount > server?.applicationServerCount;

   getAppServerValue(applicationCountValidation)

   const gcpServerValidation = gcpserver?.backupApplicationServerCount > gcpserver?.applicationServerCount;

   getGcpServerValue(gcpServerValidation)

   useEffect(() => {

   }, [server?.applicationServerCount, server?.backupApplicationServerCount]);

   useEffect(() => {

   }, [gcpserver?.applicationServerCount, gcpserver?.backupApplicationServerCount]);


   return (
      <Row>
         <Col className="mb-3">

            {/* <SizingStats sizingReportId={cloudVendor === 'GCP' ? gcpserver?.sizingReport : server?.sizingReport} editStepper={true} setReportDetails={setReportDetails} /> */}
            <Card>
               <Card.Header>
                  <div className='cloud-title'>
                     {t('pages.reports.applicationServerSelection.applicationServerSelection')}
                     {cloudVendor === 'GCP' ?
                        <Form.Select
                           name='operatingSystem'
                           value={gcpserver?.gcpappserverInstance?.operatingSystem}
                           // onChange={(e) => onSelect(e)}
                           onChange={(e) => {
                              handleChangeAppServer({
                                 id: id,
                                 key: "operatingSystem",
                                 value: e?.target.value,
                              })
                           }
                           }
                           style={{ width: '200px' }}
                        >
                           {Object.entries(GcpOperatingSystem).map(([key, val]) => (
                              <option key={val} value={val}>
                                 {val}
                              </option>
                           ))}
                        </Form.Select> :
                        <Form.Select
                           name='operatingSystem'
                           value={server?.appserverInstance?.operatingSystem}
                           // onChange={(e) => onSelect(e)}
                           onChange={(e) => {
                              handleChangeAppServer({
                                 id: id,
                                 key: "operatingSystem",
                                 value: e?.target.value,
                              })
                           }
                           }
                           style={{ width: '200px' }}
                        >
                           {Object.entries(OperatingSystem).map(([key, val]) => (
                              <option key={val} value={val}>
                                 {val}
                              </option>
                           ))}
                        </Form.Select>
                     }
                  </div>
               </Card.Header>
               <Card.Body>
                  <Row>
                     <Col>
                        <Form.Group className="mb-3">
                           <div className='options-container'>
                              <Form.Label as="strong">{t('pages.reports.applicationServerSelection.applicationServerCapacity')}</Form.Label>
                              <OverlayTrigger
                                 trigger={['hover', 'focus']}
                                 overlay={<Popover>
                                    <Popover.Header as='h3'></Popover.Header>
                                    <Popover.Body>
                                       Cloud Pricing
                                       {/* {hoverText} */}
                                    </Popover.Body>
                                 </Popover>}
                              >
                                 <span>
                                    <FontAwesomeIcon
                                       icon={faInfoCircle}
                                       style={{
                                          cursor: "pointer",
                                          marginLeft: "4px",
                                          color: "#236ee8"
                                       }} />
                                 </span>
                              </OverlayTrigger></div>
                           <Form.Select
                              value={cloudVendor === 'GCP' ? gcpserver?.applicationServerSize : server?.applicationServerSize}
                              // onChange={(e) => { setApplicationServerSize(e.target.value as ApplicationServerSize); setResetApplicationServer(true); }}
                              onChange={(data) => {
                                 setSelectedCardId(id);
                                 handleChangeAppServer({
                                    id: id,
                                    key: "applicationServerSize",
                                    value: data?.target?.value as ApplicationServerSize,
                                 });
                                 setResetApplicationServer(true);
                              }

                              }
                           >
                              <option value="">Select an option</option> Empty option
                              {Object.entries(ApplicationServerSize).map(([key, val]) => (
                                 <option key={val} value={val}>
                                    {key}
                                 </option>
                              ))}
                           </Form.Select>

                        </Form.Group>
                     </Col>

                     <Col>
                        <Form.Group className="mb-3">

                           <InstanceSelect
                           context="dbInstance"
                              id="applicationInstanceSelect"
                              label={t('pages.reports.applicationServerSelection.applicationServerInstanceType')}
                              toolTipText='Tooltip Info'
                              usage={UsageType.ANY}
                              vendor={cloudVendor}
                              region={primaryRegion}
                              disabled={!cloudVendor || !primaryRegion || server?.showLoading || gcpserver?.showLoading}
                              value={cloudVendor === 'GCP' ? gcpserver?.primaryAppServerInstance : server?.primaryAppServerInstance}
                              // onChange={setPrimaryAppServerInstance}
                              onChange={(data) => {
                                 handleChangeAppServer({
                                    id: id,
                                    key: "primaryAppServerInstance",
                                    value: data,
                                 })
                              }
                              }
                              options={appServerInstanceData}
                           />
                           {
                              // applicationLoader[server.id] &&
                              (server?.showLoading || gcpserver?.showLoading) &&
                              <div className={`d-flex justify-content-center align-items-center`}>
                                 <div>
                                    <>
                                       <Spinner
                                          as="span"
                                          animation="grow"
                                          size="sm"
                                          role="status"
                                          aria-hidden="true"
                                          variant="primary"
                                       />
                                        {t("loadTemplate.loading")}
                                    </>
                                 </div>
                              </div>
                           }
                           {applicationInstanceData?.appServerRecommendation?.primary && (
                              <div className='instance-type'>
                                 <Form.Text>
                                    {t('pages.reports.dbServerSelection.minimumInstanceTypeIs')}
                                    <Button
                                       variant="link"
                                       size="sm"
                                       onClick={() => setPrimaryAppServerInstance(applicationInstanceData?.appServerRecommendation?.primary)}
                                    >
                                       {applicationInstanceData?.appServerRecommendation?.primary?.code}
                                    </Button>
                                 </Form.Text>
                                 {
                                    (cloudVendor === 'GCP' ? gcpserver?.primaryAppServerInstance : server?.primaryAppServerInstance) && <div className='cpu-count'>
                                       <Form.Text>
                                          <>
                                             {t('pages.reports.dbServerSelection.cpuCount')}&nbsp;
                                             <strong>
                                                {cloudVendor === 'GCP' ? gcpserver?.primaryAppServerInstance?.vcpu : server?.primaryAppServerInstance?.vcpu}&nbsp;
                                             </strong>
                                             &&nbsp;
                                          </>
                                       </Form.Text>

                                       <Form.Text>
                                          <>
                                             {t('pages.reports.dbServerSelection.memorySize')}&nbsp;
                                             <strong>
                                                {`${convertFileSize(cloudVendor === 'GCP' ? gcpserver?.primaryAppServerInstance?.memory : server?.primaryAppServerInstance?.memory)}`}
                                             </strong>
                                          </>
                                       </Form.Text>
                                    </div>
                                 }
                              </div>
                           )}
                        </Form.Group>
                     </Col>
                  </Row>
                  <Row>
                     <Col>
                        <Form.Group className="mb-3">
                           <div className='options-container'>
                              <Form.Label as="strong">{t('pages.reports.applicationServerSelection.numberOfApplicationServers')}</Form.Label>
                              <OverlayTrigger
                                 trigger={['hover', 'focus']}
                                 overlay={<Popover>
                                    <Popover.Header as='h3'></Popover.Header>
                                    <Popover.Body>
                                       Cloud Pricing
                                       {/* {hoverText} */}
                                    </Popover.Body>
                                 </Popover>}
                              >
                                 <span>
                                    <FontAwesomeIcon
                                       icon={faInfoCircle}
                                       style={{
                                          cursor: "pointer",
                                          marginLeft: "4px",
                                          color: "#236ee8"
                                       }} />
                                 </span>
                              </OverlayTrigger>
                           </div>
                           <Form.Control
                              type="number"
                              value={cloudVendor === 'GCP' ? gcpserver?.applicationServerCount : server?.applicationServerCount}
                              // onChange={(e) => setApplicationServerCount(e.target.value)}
                              onChange={(data) => {
                                 handleChangeAppServer({
                                    id: id,
                                    key: "applicationServerCount",
                                    value: data?.target?.value,
                                 })
                              }
                              }
                              onKeyDown={(e) => allowOnlyNumbers(e)}
                              inputMode="numeric"
                           />
                           {errors.applicationServerCount && (
                              <div className="error-message">{errors.applicationServerCount}</div>
                           )}
                        </Form.Group>
                     </Col>
                     <Col>
                        {
                           options.includeDR ?

                              <Form.Group className="mb-3">

                                 <InstanceSelect
                                 context="dbInstance"
                                    id="applicationInstanceSelect"
                                    label={t('pages.reports.applicationServerSelection.applicationServerdrInstanceType')}
                                    toolTipText='Tooltip Info'
                                    usage={UsageType.ANY}
                                    vendor={cloudVendor}
                                    region={primaryRegion}
                                    disabled={!cloudVendor || !primaryRegion || server?.showLoading || gcpserver?.showLoading}
                                    value={cloudVendor === 'GCP' ? gcpserver?.backupAppServerInstance : server?.backupAppServerInstance}
                                    // onChange={setBackupAppServerInstance}
                                    onChange={(data) => {
                                       handleChangeAppServer({
                                          id: id,
                                          key: "backupAppServerInstance",
                                          value: data,
                                       })
                                    }
                                    }
                                    options={appServerInstanceData}
                                    showsort={false}
                                 />
                                 {(server?.showLoading || gcpserver?.showLoading) &&
                                    <div className={`d-flex justify-content-center align-items-center`}>
                                       <div>
                                          <>
                                             <Spinner
                                                as="span"
                                                animation="grow"
                                                size="sm"
                                                role="status"
                                                aria-hidden="true"
                                                variant="primary"
                                             />
                                             {t("loadTemplate.loading")}
                                          </>
                                       </div>
                                    </div>
                                 }
                                 {applicationInstanceData?.appServerRecommendation?.backup && (
                                    <div className='instance-type'>
                                       <Form.Text>
                                          {t('pages.reports.dbServerSelection.minimumInstanceTypeIs')}
                                          <Button
                                             variant="link"
                                             size="sm"
                                             onClick={() => setPrimaryAppServerInstance(applicationInstanceData?.appServerRecommendation?.backup)}
                                          >
                                             {applicationInstanceData?.appServerRecommendation?.backup?.code}
                                          </Button>
                                       </Form.Text>
                                       {
                                          server?.backupAppServerInstance && <div className='cpu-count'>
                                             <Form.Text>
                                                <>
                                                   {t('pages.reports.dbServerSelection.cpuCount')}&nbsp;
                                                   <strong>
                                                      {server?.backupAppServerInstance?.vcpu}&nbsp;
                                                   </strong>
                                                   &&nbsp;
                                                </>
                                             </Form.Text>

                                             <Form.Text>
                                                <>
                                                   {t('pages.reports.dbServerSelection.memorySize')}&nbsp;
                                                   <strong>
                                                      {`${convertFileSize(server?.backupAppServerInstance?.memory)}`}
                                                   </strong>
                                                </>
                                             </Form.Text>
                                          </div>
                                       }
                                    </div>
                                 )}
                              </Form.Group>
                              :
                              cloudVendor !== 'GCP' && cloudVendor !== 'AZURE' ?
                                // server?.appserverInstance?.operatingSystem === OperatingSystem.WINDOWS &&
                                 <>
                                    <Col>
                                       <Form.Group className="mb-3">
                                          <CustomSelect name='osLicenseModel'
                                             value={server?.appserverInstance.osLicenseModel}
                                             toolTipText='Tooltip Info'
                                             applystyle={true}
                                             label={t('pages.reports.instanceSelection.osLicenseModel')}
                                             // onChange={(e) => onSelect(e)} 
                                             onChange={(e) => {
                                                handleChangeAppServer({
                                                   id: id,
                                                   key: "osLicenseModel",
                                                   value: e?.target.value,
                                                })
                                             }
                                             }
                                             options={osLicenseModelOptions} />
                                       </Form.Group>
                                    </Col>
                                    <Col>
                                    </Col>
                                 </>
                                 :
                                 (
                                   // gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2008
                                  //  || gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2012
                                    //|| gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2016
                                  //  || gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2019
                                  //  || gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.WINDOWS_SERVER_2022

                                    //|| gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL
                                    // || gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL_SAP_WITH_HA_UPDATE_SERVICES 
                                     gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES
                                    || gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES_12_SAP
                                    || gcpserver?.gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES_15_SAP

                                 ) && !options.includeDR &&
                                 <>
                                    <Col>
                                       <Form.Group className="mb-3">
                                          <CustomSelect name='osLicenseModel'
                                             value={gcpserver?.gcpappserverInstance?.osLicenseModel}
                                             toolTipText='Tooltip Info'
                                             applystyle={true}
                                             label={t('pages.reports.instanceSelection.osLicenseModel')}
                                             // onChange={(e) => onSelect(e)}
                                             onChange={(e) => {
                                                handleChangeAppServer({
                                                   id: id,
                                                   key: "osLicenseModel",
                                                   value: e?.target.value,
                                                })
                                             }
                                             }
                                             options={osLicenseModelOptions} />
                                       </Form.Group>
                                    </Col>
                                    <Col>
                                    </Col>
                                 </>
                        }
                     </Col>
                  </Row>
                  <Row>
                     <Col>
                        {
                           options.includeDR ?
                              <Form.Group className="mb-3">
                                 <div className='options-container'>
                                    <Form.Label as="strong">{t('pages.reports.applicationServerSelection.numberOfApplicationServersInDR')}</Form.Label>
                                    <OverlayTrigger
                                       trigger={['hover', 'focus']}
                                       overlay={<Popover>
                                          <Popover.Header as='h3'></Popover.Header>
                                          <Popover.Body>
                                             Cloud Pricing
                                          </Popover.Body>
                                       </Popover>}
                                    >
                                       <span>
                                          <FontAwesomeIcon
                                             icon={faInfoCircle}
                                             style={{
                                                cursor: "pointer",
                                                marginLeft: "4px",
                                                color: "#236ee8"
                                             }} />
                                       </span>
                                    </OverlayTrigger>
                                 </div>
                                 <Form.Control
                                    type="number"
                                    value={cloudVendor === 'GCP' ? gcpserver?.backupApplicationServerCount : server?.backupApplicationServerCount}
                                    onChange={(data) => {
                                       handleChangeAppServer({
                                          id: id,
                                          key: "backupApplicationServerCount",
                                          value: data?.target?.value,
                                       })
                                    }
                                    }
                                    onKeyDown={(e) => allowOnlyNumbers(e)}
                                    inputMode="numeric"
                                 />

                                 {applicationCountValidation && (
                                    <div className="text-danger text-center">
                                       DR. number should must be less than or equal to application count.</div>
                                 )}

                                 {gcpServerValidation && (
                                    <div className="text-danger text-center">
                                       DR. number should must be less than or equal to application count.</div>
                                 )}

                                 {errors.backupApplicationServerCount && (
                                    <div className="error-message">{errors.backupApplicationServerCount}</div>
                                 )}
                              </Form.Group>
                              :
                              null
                           // cloudVendor !== 'GCP' ?
                           //    appserverInstance.operatingSystem === OperatingSystem.WINDOWS && options.includeDR &&
                           //    <>
                           //       <Col>
                           //          <Form.Group className="mb-3">
                           //             <CustomSelect name='osLicenseModel'
                           //                value={appserverInstance.osLicenseModel}
                           //                toolTipText='Tooltip Info'
                           //                applystyle={true}
                           //                label={t('pages.reports.instanceSelection.osLicenseModel')}
                           //                onChange={(e) => onSelect(e)} options={osLicenseModelOptions} />
                           //          </Form.Group>
                           //       </Col>
                           //       <Col>
                           //       </Col>
                           //    </>
                           //    :
                           //    (gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL
                           //       //  || gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL_SAP_WITH_HA_UPDATE_SERVICES 
                           //       || gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES || gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES_12_SAP || gcpappserverInstance.operatingSystem === GcpOperatingSystem.SLES_15_SAP) && options.includeDR &&
                           //    <>
                           //       <Col>
                           //          <Form.Group className="mb-3">
                           //             <CustomSelect name='osLicenseModel'
                           //                value={gcpappserverInstance.osLicenseModel}
                           //                toolTipText='Tooltip Info'
                           //                applystyle={true}
                           //                label={t('pages.reports.instanceSelection.osLicenseModel')}
                           //                onChange={(e) => onSelect(e)} options={osLicenseModelOptions} />
                           //          </Form.Group>
                           //       </Col>
                           //       <Col>
                           //       </Col>
                           //    </>
                        }
                     </Col>
                     <Col>

                        {
                           options.includeDR ?
                              cloudVendor !== 'GCP' && cloudVendor !== 'AZURE' ?
                               //  server?.appserverInstance.operatingSystem === OperatingSystem.WINDOWS && options.includeDR &&
                                 <>
                                    <Col>
                                       <Form.Group className="mb-3">
                                          <CustomSelect name='osLicenseModel'
                                             value={server?.appserverInstance.osLicenseModel}
                                             toolTipText='Tooltip Info'
                                             applystyle={true}
                                             label={t('pages.reports.instanceSelection.osLicenseModel')}
                                             // onChange={(e) => onSelect(e)} 
                                             onChange={(e) => {
                                                handleChangeAppServer({
                                                   id: id,
                                                   key: "osLicenseModel",
                                                   value: e?.target.value,
                                                })
                                             }
                                             }
                                             options={osLicenseModelOptions} />
                                       </Form.Group>
                                    </Col>
                                    <Col>
                                    </Col>
                                 </>

                                 : (
                                    // gcpserver?.gcpappserverInstance.operatingSystem ===
                                    // GcpOperatingSystem.WINDOWS_SERVER_2008 ||
                                    // gcpserver?.gcpappserverInstance.operatingSystem ===
                                    // GcpOperatingSystem.WINDOWS_SERVER_2012 ||
                                    // gcpserver?.gcpappserverInstance.operatingSystem ===
                                    // GcpOperatingSystem.WINDOWS_SERVER_2016 ||
                                    // gcpserver?.gcpappserverInstance.operatingSystem ===
                                    // GcpOperatingSystem.WINDOWS_SERVER_2019 ||
                                    // gcpserver?.gcpappserverInstance.operatingSystem ===
                                    // GcpOperatingSystem.WINDOWS_SERVER_2022 ||
                                    // gcpserver?.gcpappserverInstance.operatingSystem ===
                                    // GcpOperatingSystem.RHEL ||
                                    //  || gcpappserverInstance.operatingSystem === GcpOperatingSystem.RHEL_SAP_WITH_HA_UPDATE_SERVICES
                                    gcpserver?.gcpappserverInstance.operatingSystem ===
                                    GcpOperatingSystem.SLES ||
                                    gcpserver?.gcpappserverInstance.operatingSystem ===
                                    GcpOperatingSystem.SLES_12_SAP ||
                                    gcpserver?.gcpappserverInstance.operatingSystem ===
                                    GcpOperatingSystem.SLES_15_SAP) &&
                                 options.includeDR && (
                                    <>
                                       <Col>
                                          <Form.Group className="mb-3">
                                             <CustomSelect name='osLicenseModel'
                                                value={gcpserver?.gcpappserverInstance?.osLicenseModel}
                                                toolTipText='Tooltip Info'
                                                applystyle={true}
                                                label={t('pages.reports.instanceSelection.osLicenseModel')}
                                                // onChange={(e) => onSelect(e)} 
                                                onChange={(e) => {
                                                   handleChangeAppServer({
                                                      id: id,
                                                      key: "osLicenseModel",
                                                      value: e?.target.value,
                                                   })
                                                }
                                                }
                                                options={osLicenseModelOptions} />
                                          </Form.Group>
                                       </Col>
                                       <Col>
                                       </Col>
                                    </>)
                              : null
                        }
                     </Col>
                  </Row>
               </Card.Body>
            </Card>
         </Col>
      </Row>
   );
};

export default ApplicationServerSelection;
